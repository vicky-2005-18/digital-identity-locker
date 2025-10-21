require('dotenv').config(); // Load environment variables

const pinataSDK = require('@pinata/sdk');

// Initialize Pinata SDK with your API keys
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY
});

async function testPinata() {
  try {
    // Test authentication
    const authResult = await pinata.testAuthentication();
    console.log('Pinata authentication result:', authResult);
    
    // Create a simple test file
    const testBuffer = Buffer.from('This is a test document for Pinata integration', 'utf8');
    
    // Upload the test file to IPFS via Pinata
    const options = {
      pinataMetadata: {
        name: 'test-document.txt',
        keyvalues: {
          test: 'true',
          uploadedBy: 'debug-test'
        }
      },
      pinataOptions: {
        cidVersion: 0
      }
    };

    // Convert buffer to a readable stream
    const { Readable } = require('stream');
    const stream = Readable.from(testBuffer);
    
    const result = await pinata.pinFileToIPFS(stream, options);
    console.log('Pinata upload result:', result);
    console.log('IPFS Hash:', result.IpfsHash);
    console.log('URL to view:', `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`);
    
  } catch (error) {
    console.error('Pinata test error:', error);
  }
}

testPinata();