import Web3 from 'web3';

let web3;

export const connectWallet = async () => {
  if (window.ethereum) {
    try {
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      // Create Web3 instance
      web3 = new Web3(window.ethereum);
      
      return {
        success: true,
        address: accounts[0],
        web3: web3
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  } else {
    return {
      success: false,
      error: 'MetaMask not detected. Please install MetaMask to use this feature.'
    };
  }
};

export const signMessage = async (message, account) => {
  if (window.ethereum) {
    try {
      const signature = await window.ethereum.request({
        method: 'personal_sign',
        params: [message, account]
      });
      
      return {
        success: true,
        signature: signature
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  } else {
    return {
      success: false,
      error: 'MetaMask not detected'
    };
  }
};

export const getWeb3 = () => {
  return web3;
};