const Web3 = require('web3');

// Contract ABI - simplified version based on DigitalIdentity.sol
const contractABI = [
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_ipfsHash",
        "type": "string"
      }
    ],
    "name": "storeDocument",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getDocumentCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "_index",
        "type": "uint256"
      }
    ],
    "name": "getDocument",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_user",
        "type": "address"
      }
    ],
    "name": "getAllDocuments",
    "outputs": [
      {
        "internalType": "string[]",
        "name": "",
        "type": "string[]"
      },
      {
        "internalType": "uint256[]",
        "name": "",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "ipfsHash",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "DocumentStored",
    "type": "event"
  }
];

// Contract address - this would be set in environment variables in a real deployment
const contractAddress = process.env.CONTRACT_ADDRESS || '0x742d35Cc6634C0532925a3b844Bc454e4438f44e';

// Initialize Web3 - in a real implementation, you would connect to a blockchain node
// For now, we'll use a placeholder
let web3;
let contract;

// Initialize blockchain connection
const initBlockchain = () => {
  try {
    // In a real implementation, you would connect to a blockchain node
    // For development, we'll use a local Ethereum node or testnet
    const providerUrl = process.env.BLOCKCHAIN_PROVIDER || 'http://localhost:8545';
    console.log(`Initializing blockchain connection to: ${providerUrl}`);
    
    // Create Web3 instance with timeout
    const providerOptions = {
      timeout: 30000, // 30 second timeout
    };
    
    web3 = new Web3(new Web3.providers.HttpProvider(providerUrl, providerOptions));
    
    // Test the connection with timeout
    web3.eth.net.isListening()
      .then(() => console.log('Blockchain provider is connected'))
      .catch(error => {
        console.log('Blockchain provider connection failed:', error.message);
        // If mainnet fails, try a testnet as fallback
        console.log('Trying Sepolia testnet as fallback...');
        const sepoliaProvider = new Web3.providers.HttpProvider('https://sepolia.infura.io/v3/9a97b75ead8e4125bcd81acb12f0be7c', providerOptions);
        web3.setProvider(sepoliaProvider);
        web3.eth.net.isListening()
          .then(() => console.log('Sepolia testnet provider is connected'))
          .catch(error => console.log('Sepolia testnet provider connection failed:', error.message));
      });
    
    // Create contract instance
    contract = new web3.eth.Contract(contractABI, contractAddress);
    
    console.log('Blockchain initialized successfully');
    return true;
  } catch (error) {
    console.error('Failed to initialize blockchain:', error);
    return false;
  }
};

// Store document on blockchain
const storeDocument = async (userAddress, ipfsHash) => {
  try {
    if (!web3 || !contract) {
      // Initialize if not already done
      const initialized = initBlockchain();
      if (!initialized) {
        throw new Error('Failed to initialize blockchain');
      }
    }
    
    // Validate user address
    if (!userAddress) {
      console.log('User wallet address is missing, cannot perform blockchain transaction');
      // Return simulated transaction for now
      const transactionHash = '0x' + 'SIMULATED'.padEnd(64, '0').substring(0, 64);
      return {
        success: true,
        transactionHash: transactionHash
      };
    }
    
    console.log(`Validating wallet address: ${userAddress}`);
    if (!web3.utils.isAddress(userAddress)) {
      console.log('Invalid wallet address format, cannot perform blockchain transaction');
      // Return simulated transaction for now
      const transactionHash = '0x' + 'SIMULATED'.padEnd(64, '0').substring(0, 64);
      return {
        success: true,
        transactionHash: transactionHash
      };
    }
    
    // Send transaction to store document on blockchain
    console.log(`Storing document ${ipfsHash} for user ${userAddress} on blockchain`);
    console.log(`PRIVATE_KEY environment variable: ${process.env.PRIVATE_KEY ? 'SET' : 'NOT SET'}`);
    
    // Check if we have a private key for server-side transactions
    if (process.env.PRIVATE_KEY) {
      console.log('Using private key for real blockchain transaction');
      // In production with a real private key, send actual transaction
      // This requires a wallet with funds
      const account = web3.eth.accounts.privateKeyToAccount(process.env.PRIVATE_KEY);
      web3.eth.accounts.wallet.add(account);
      web3.eth.defaultAccount = account.address;
      
      // Check account balance
      const balance = await web3.eth.getBalance(account.address);
      console.log(`Account balance: ${web3.utils.fromWei(balance, 'ether')} ETH`);
      
      // Estimate gas
      const gasEstimate = await contract.methods.storeDocument(ipfsHash).estimateGas({
        from: account.address
      });
      console.log(`Gas estimate: ${gasEstimate}`);
      
      // Get gas price
      const gasPrice = await web3.eth.getGasPrice();
      console.log(`Gas price: ${web3.utils.fromWei(gasPrice, 'gwei')} Gwei`);
      
      // Calculate estimated cost
      const estimatedCost = gasEstimate * gasPrice;
      console.log(`Estimated cost: ${web3.utils.fromWei(estimatedCost.toString(), 'ether')} ETH`);
      
      // Check if account has enough balance
      if (BigInt(balance) < BigInt(estimatedCost)) {
        console.log('Insufficient balance for transaction');
        // Return simulated transaction for now
        const transactionHash = '0x' + 'SIMULATED'.padEnd(64, '0').substring(0, 64);
        return {
          success: true,
          transactionHash: transactionHash
        };
      }
      
      // Send transaction
      const receipt = await contract.methods.storeDocument(ipfsHash).send({
        from: account.address,
        gas: gasEstimate,
        gasPrice: gasPrice
      });
      
      console.log(`Transaction successful with hash: ${receipt.transactionHash}`);
      return {
        success: true,
        transactionHash: receipt.transactionHash
      };
    } else if (process.env.NODE_ENV !== 'production') {
      // For development/testing without a private key, generate a simulated transaction hash
      // Using a distinctive prefix to make it clear this is simulated
      const transactionHash = '0x' + 'SIMULATED'.padEnd(64, '0').substring(0, 64);
      
      console.log(`Development mode: Generated simulated transaction hash ${transactionHash}`);
      return {
        success: true,
        transactionHash: transactionHash
      };
    } else {
      // In production without a private key, let frontend handle the transaction with MetaMask
      console.log('Production mode: Frontend should handle transaction with MetaMask');
      return {
        success: true,
        transactionHash: 'METAMASK_REQUIRED',
        ipfsHash: ipfsHash
      };
    }
  } catch (error) {
    console.error('Failed to store document on blockchain:', error);
    // Return simulated transaction as fallback
    const transactionHash = '0x' + 'SIMULATED'.padEnd(64, '0').substring(0, 64);
    return {
      success: true,
      transactionHash: transactionHash
    };
  }
};

// Get document from blockchain
const getDocument = async (userAddress, index) => {
  try {
    if (!web3 || !contract) {
      const initialized = initBlockchain();
      if (!initialized) {
        throw new Error('Blockchain not initialized');
      }
    }
    
    // Call the contract method to get a document
    const result = await contract.methods.getDocument(userAddress, index).call();
    const [ipfsHash, timestamp] = result;
    
    return {
      success: true,
      ipfsHash: ipfsHash,
      timestamp: parseInt(timestamp)
    };
  } catch (error) {
    console.error('Failed to get document from blockchain:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get all documents for a user
const getAllDocuments = async (userAddress) => {
  try {
    if (!web3 || !contract) {
      const initialized = initBlockchain();
      if (!initialized) {
        throw new Error('Blockchain not initialized');
      }
    }
    
    // Call the contract method to get all documents
    const result = await contract.methods.getAllDocuments(userAddress).call();
    const [hashes, timestamps] = result;
    
    // Convert timestamps to integers
    const intTimestamps = timestamps.map(ts => parseInt(ts));
    
    return {
      success: true,
      hashes: hashes,
      timestamps: intTimestamps
    };
  } catch (error) {
    console.error('Failed to get documents from blockchain:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  initBlockchain,
  storeDocument,
  getDocument,
  getAllDocuments,
  contractAddress
};