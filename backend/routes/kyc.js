const express = require('express');
const KYC = require('../models/KYC');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Submit KYC information
// @route   POST /api/kyc
// @access  Private
router.post('/', async (req, res) => {
  const { fullName, dateOfBirth, address, phoneNumber, idType, idNumber, documentFront, documentBack } = req.body;

  try {
    // Check if user already has KYC
    const existingKYC = await KYC.findOne({ user: req.user.id });
    if (existingKYC) {
      return res.status(400).json({ message: 'KYC already submitted' });
    }

    // Create KYC record
    const kyc = await KYC.create({
      user: req.user.id,
      fullName,
      dateOfBirth,
      address,
      phoneNumber,
      idType,
      idNumber,
      documentFront,
      documentBack
    });

    // Update user as KYC submitted (not verified yet)
    const user = await User.findById(req.user.id);
    if (user) {
      user.isKYCVerified = false; // Changed to false initially
      user.kycData = kyc._id;
      await user.save();
    }

    res.status(201).json(kyc);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user's KYC information
// @route   GET /api/kyc
// @access  Private
router.get('/', async (req, res) => {
  try {
    const kyc = await KYC.findOne({ user: req.user.id }).populate('user', 'name email');
    if (kyc) {
      res.json(kyc);
    } else {
      res.status(404).json({ message: 'KYC not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get all KYC requests (Authority only)
// @route   GET /api/kyc/all
// @access  Private/Authority
router.get('/all', authorize('authority'), async (req, res) => {
  try {
    const kycRequests = await KYC.find({}).populate('user', 'name email role');
    res.json(kycRequests);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Approve KYC request (Authority only)
// @route   PUT /api/kyc/:id/approve
// @access  Private/Authority
router.put('/:id/approve', authorize('authority'), async (req, res) => {
  try {
    const kyc = await KYC.findById(req.params.id).populate('user');
    
    if (!kyc) {
      return res.status(404).json({ message: 'KYC request not found' });
    }
    
    // Update user as KYC verified
    const user = await User.findById(kyc.user._id);
    if (user) {
      user.isKYCVerified = true;
      await user.save();
    }
    
    // Update KYC status
    kyc.status = 'approved';
    await kyc.save();
    
    res.json({ message: 'KYC request approved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Reject KYC request (Authority only)
// @route   PUT /api/kyc/:id/reject
// @access  Private/Authority
router.put('/:id/reject', authorize('authority'), async (req, res) => {
  try {
    const kyc = await KYC.findById(req.params.id).populate('user');
    
    if (!kyc) {
      return res.status(404).json({ message: 'KYC request not found' });
    }
    
    // Update user as KYC not verified
    const user = await User.findById(kyc.user._id);
    if (user) {
      user.isKYCVerified = false;
      await user.save();
    }
    
    // Update KYC status
    kyc.status = 'rejected';
    await kyc.save();
    
    res.json({ message: 'KYC request rejected successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;