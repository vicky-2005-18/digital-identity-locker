import Web3 from 'web3';

// Network configuration mapping chain IDs to explorer URLs
const NETWORK_CONFIG = {
  1: { name: 'Ethereum Mainnet', explorer: 'https://etherscan.io/tx/' },
  11155111: { name: 'Sepolia Testnet', explorer: 'https://sepolia.etherscan.io/tx/' },
  17000: { name: 'Holesky Testnet', explorer: 'https://holesky.etherscan.io/tx/' },
  137: { name: 'Polygon Mainnet', explorer: 'https://polygonscan.com/tx/' },
  80001: { name: 'Polygon Mumbai Testnet', explorer: 'https://mumbai.polygonscan.com/tx/' }
};

/**
 * Get the Etherscan/Polygonscan link for a transaction hash based on the network
 * @param {string} txHash - The transaction hash
 * @param {number|string} chainId - The chain ID (optional, will try to detect if not provided)
 * @returns {Promise<string>} The explorer URL or a placeholder for simulated transactions
 */
export const getExplorerLink = async (txHash, chainId = null) => {
  // Handle simulated transactions
  if (!txHash || txHash === 'N/A') {
    return null;
  }

  // Check if this is a simulated transaction
  // Simulated transactions have a distinctive pattern
  if (txHash.startsWith('0x') && txHash.length === 66) {
    // Check for simulated transaction patterns
    if (txHash.includes('SIMULATED') || txHash === '0x' + '0'.repeat(64) || txHash.includes('METAMASK_REQUIRED')) {
      // This is definitely a simulated transaction
      return 'simulated';
    }
  }

  // If chainId is not provided, try to detect it
  if (!chainId && typeof window !== 'undefined' && window.ethereum) {
    try {
      // Get the current network chain ID
      chainId = await window.ethereum.request({ method: 'eth_chainId' });
      // Convert hex to decimal if needed
      if (typeof chainId === 'string' && chainId.startsWith('0x')) {
        chainId = parseInt(chainId, 16);
      }
    } catch (error) {
      console.warn('Could not detect network, defaulting to Ethereum Mainnet');
      chainId = 1;
    }
  }

  // If we still don't have a chainId, check if we're using backend private key transactions
  // In our application, backend private key transactions are performed on Sepolia testnet
  if (!chainId) {
    // Check if the transaction hash looks like a real transaction
    // If it's a real transaction hash (not simulated), assume it's on Sepolia testnet
    if (/^0x[a-fA-F0-9]{64}$/.test(txHash) && !txHash.includes('SIMULATED')) {
      console.log('Assuming transaction is on Sepolia testnet (backend private key transaction)');
      chainId = 11155111; // Sepolia testnet chain ID
    } else {
      console.log('Defaulting to Ethereum Mainnet');
      chainId = 1; // Default to Ethereum Mainnet
    }
  }

  // Convert chainId to number if it's a string
  if (typeof chainId === 'string') {
    chainId = parseInt(chainId, 10);
  }

  // Get the explorer URL for the network
  const network = NETWORK_CONFIG[chainId] || NETWORK_CONFIG[1]; // Default to Ethereum Mainnet
  return `${network.explorer}${txHash}`;
};

/**
 * Get the network name for display purposes
 * @param {number|string} chainId - The chain ID
 * @returns {string} The network name
 */
export const getNetworkName = (chainId) => {
  if (typeof chainId === 'string') {
    chainId = parseInt(chainId, 10);
  }
  
  const network = NETWORK_CONFIG[chainId];
  return network ? network.name : 'Unknown Network';
};

/**
 * Check if a transaction hash is valid
 * @param {string} txHash - The transaction hash
 * @returns {boolean} Whether the transaction hash is valid
 */
export const isValidTxHash = (txHash) => {
  if (!txHash || txHash === 'N/A') {
    return false;
  }
  
  // Valid transaction hashes start with 0x and are 66 characters long
  // Allow hashes that look like real transaction hashes, even if they might be simulated
  if (/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
    // If it looks like a real transaction hash, consider it valid
    // This includes both real and simulated hashes that follow the correct format
    return true;
  }
  
  // Explicitly reject known simulated transaction markers
  if (txHash.includes('SIMULATED') || txHash === 'METAMASK_REQUIRED') {
    return false;
  }
  
  return false;
};

/**
 * Get the current network chain ID
 * @returns {Promise<number>} The chain ID
 */
export const getCurrentChainId = async () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    try {
      let chainId = await window.ethereum.request({ method: 'eth_chainId' });
      // Convert hex to decimal if needed
      if (typeof chainId === 'string' && chainId.startsWith('0x')) {
        chainId = parseInt(chainId, 16);
      }
      return chainId;
    } catch (error) {
      console.warn('Could not detect network, defaulting to Ethereum Mainnet');
      return 1;
    }
  }
  return 1; // Default to Ethereum Mainnet
};

export default {
  getExplorerLink,
  getNetworkName,
  isValidTxHash,
  getCurrentChainId
};