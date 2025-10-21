const pinataSDK = require('@pinata/sdk');
const { Readable } = require('stream');

// Initialize Pinata SDK with your API keys
// Make sure to add these to your .env file
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY
});

/**
 * Uploads a file to IPFS via Pinata
 * @param {Buffer|ReadableStream} fileBuffer - The file buffer or stream to upload
 * @param {string} fileName - The name of the file
 * @param {Object} metadata - Optional metadata for the file (values must be strings or numbers)
 * @returns {Promise<Object>} - Object containing the IPFS hash and other details
 */
const uploadToIPFS = async (fileBuffer, fileName, metadata = {}) => {
  try {
    console.log('Uploading to IPFS:', fileName);
    console.log('File buffer length:', fileBuffer.length);
    
    // Convert buffer to a readable stream
    const stream = Readable.from(fileBuffer);
    console.log('Stream created');
    
    // Prepare the options for Pinata
    // Ensure all metadata values are strings or numbers
    const sanitizedMetadata = {};
    for (const [key, value] of Object.entries(metadata)) {
      if (typeof value === 'string' || typeof value === 'number') {
        sanitizedMetadata[key] = value;
      } else if (typeof value === 'boolean') {
        sanitizedMetadata[key] = value.toString(); // Convert boolean to string
      } else {
        sanitizedMetadata[key] = String(value); // Convert everything else to string
      }
    }
    
    const options = {
      pinataMetadata: {
        name: fileName,
        keyvalues: sanitizedMetadata
      },
      pinataOptions: {
        cidVersion: 0
      }
    };

    console.log('Calling pinata.pinFileToIPFS with options:', options);
    // Upload the file to IPFS via Pinata
    const result = await pinata.pinFileToIPFS(stream, options);
    console.log('Pinata result:', result);
    
    return {
      ipfsHash: result.IpfsHash,
      pinSize: result.PinSize,
      timestamp: result.Timestamp
    };
  } catch (error) {
    console.error('Error uploading file to IPFS:', error);
    throw new Error('Failed to upload file to IPFS: ' + error.message);
  }
};

/**
 * Retrieves a file from IPFS via Pinata
 * @param {string} ipfsHash - The IPFS hash of the file to retrieve
 * @returns {Promise<string>} - The URL to access the file
 */
const getIPFSUrl = (ipfsHash) => {
  return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
};

module.exports = {
  uploadToIPFS,
  getIPFSUrl
};