const express = require('express');
const Document = require('../models/Document');
const { protect, authorize } = require('../middleware/auth');
const { uploadToIPFS } = require('../utils/ipfs');

const router = express.Router();

// Add multer for file upload handling
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// All routes are protected
router.use(protect);

// @desc    Upload a document to IPFS only (for blockchain transaction)
// @route   POST /api/documents/upload-for-blockchain
// @access  Private
router.post('/upload-for-blockchain', upload.single('document'), async (req, res) => {
  try {
    const { title, description, fileType } = req.body;
    
    // Check if file was uploaded
    if (!req.file) {
      console.log('No file uploaded in request');
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('File received:', req.file.originalname);
    console.log('File size:', req.file.size);
    console.log('File buffer length:', req.file.buffer.length);

    // Upload file to IPFS
    console.log('Uploading file to IPFS...');
    const ipfsResult = await uploadToIPFS(req.file.buffer, req.file.originalname, {
      title: title || 'Untitled Document',
      description: description || 'No description provided',
      fileType: fileType || 'unknown',
      uploadedBy: req.user.id.toString() // Ensure this is a string
    });
    
    const ipfsHash = ipfsResult.ipfsHash;
    console.log('IPFS Hash received:', ipfsHash);

    // Return the IPFS hash so the frontend can use it for the blockchain transaction
    res.status(201).json({
      ipfsHash: ipfsHash
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ message: error.message || 'Server error during document upload' });
  }
});

// @desc    Create a document record with blockchain transaction hash
// @route   POST /api/documents
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { title, description, fileType, ipfsHash, txHash } = req.body;
    
    // Validate required fields
    if (!title || !ipfsHash || !txHash) {
      return res.status(400).json({ message: 'Title, IPFS hash, and transaction hash are required' });
    }

    // Validate transaction hash format
    if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
      return res.status(400).json({ message: 'Invalid transaction hash format' });
    }

    const documentData = {
      user: req.user.id,
      title: title,
      description: description || 'No description provided',
      ipfsHash: ipfsHash,
      blockchainHash: txHash, // Use the real transaction hash from MetaMask
      fileType: fileType || 'unknown'
    };
    
    console.log('Creating document in database with data:', documentData);
    const document = await Document.create(documentData);

    console.log('Document created successfully:', document._id);
    res.status(201).json(document);
  } catch (error) {
    console.error('Document creation error:', error);
    res.status(500).json({ message: error.message || 'Server error during document creation' });
  }
});

// @desc    Get user's documents
// @route   GET /api/documents
// @access  Private
router.get('/', async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user.id }).sort('-createdAt');
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all documents (Authority/Verifier only)
// @route   GET /api/documents/all
// @access  Private/Authority-Verifier
router.get('/all', authorize('authority', 'verifier'), async (req, res) => {
  try {
    const documents = await Document.find({}).sort('-createdAt').populate('user', 'name email role');
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Verify a document (Authority only)
// @route   PUT /api/documents/:id/verify
// @access  Private/Authority
router.put('/:id/verify', authorize('authority'), async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (document) {
      document.isVerified = true;
      document.verifiedBy = req.user.id;
      const updatedDocument = await document.save();
      res.json(updatedDocument);
    } else {
      res.status(404).json({ message: 'Document not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Verify document authenticity (Verifier only)
// @route   POST /api/documents/verify-authenticity
// @access  Private/Verifier
router.post('/verify-authenticity', authorize('verifier'), async (req, res) => {
  try {
    const { documentHash } = req.body;
    
    // Find document by blockchain hash
    const document = await Document.findOne({ blockchainHash: documentHash }).populate('user', 'name');
    
    if (document) {
      res.json({
        status: 'Verified',
        document: {
          id: document._id,
          title: document.title,
          fileType: document.fileType,
          isVerified: document.isVerified,
          user: document.user.name,
          createdAt: document.createdAt
        },
        message: 'Document is authentic and verified'
      });
    } else {
      res.status(404).json({
        status: 'Invalid',
        message: 'Document not found or invalid hash'
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (document) {
      // Check if the document belongs to the user
      if (document.user.toString() !== req.user.id) {
        return res.status(403).json({ message: 'User not authorized' });
      }

      // In a full implementation, you might also want to:
      // 1. Remove the document from IPFS (if possible)
      // 2. Mark the document as deleted on the blockchain (if your contract supports this)
      
      await document.remove();
      res.json({ message: 'Document removed' });
    } else {
      res.status(404).json({ message: 'Document not found' });
    }
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;