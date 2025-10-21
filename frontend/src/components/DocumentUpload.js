import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BrowserProvider, Contract } from "ethers";
import contractABI from "../contracts/DigitalIdentity.json";

const DocumentUpload = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    document: null,
    fileType: 'pdf'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [metaMaskLoading, setMetaMaskLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [txStatus, setTxStatus] = useState('');
  
  const navigate = useNavigate();

  const { title, description, fileType } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, document: e.target.files[0] });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    setTxHash('');
    setTxStatus('');
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Create FormData object to send file
      const formDataToSend = new FormData();
      formDataToSend.append('title', title);
      formDataToSend.append('description', description);
      formDataToSend.append('fileType', fileType);
      formDataToSend.append('document', formData.document);

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // First, upload the document to IPFS and get the IPFS hash
      const response = await axios.post('/api/documents/upload-for-blockchain', formDataToSend, config);
      
      // Now handle the MetaMask transaction with the real IPFS hash
      await handleMetaMaskTransaction(response.data.ipfsHash);
    } catch (err) {
      setError(err.response?.data?.message || 'Document upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleMetaMaskTransaction = async (ipfsHash) => {
    try {
      setMetaMaskLoading(true);
      setError('');
      setTxStatus('Processing...');
      
      // Check if MetaMask is installed
      if (!window.ethereum) {
        throw new Error('MetaMask not detected. Please install MetaMask to continue.');
      }
      
      // Check if user is on the correct network (Sepolia testnet)
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const sepoliaChainId = '0xaa36a7'; // Sepolia testnet chain ID in hex
      
      if (chainId !== sepoliaChainId) {
        // Try to switch to Sepolia network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: sepoliaChainId }],
          });
        } catch (switchError) {
          // This error code indicates that the chain has not been added to MetaMask
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [
                  {
                    chainId: sepoliaChainId,
                    chainName: 'Sepolia Test Network',
                    nativeCurrency: {
                      name: 'Sepolia ETH',
                      symbol: 'ETH',
                      decimals: 18,
                    },
                    rpcUrls: ['https://sepolia.infura.io/v3/'],
                    blockExplorerUrls: ['https://sepolia.etherscan.io'],
                  },
                ],
              });
            } catch (addError) {
              throw new Error('Failed to add Sepolia network to MetaMask. Please manually switch to Sepolia testnet in MetaMask.');
            }
          } else {
            throw new Error('Please switch to Sepolia testnet in MetaMask to continue.');
          }
        }
      }
      
      // Request account access with better error handling
      let accounts;
      try {
        accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
      } catch (requestError) {
        console.error('Error requesting accounts:', requestError);
        throw new Error('Failed to connect to MetaMask. Please make sure MetaMask is unlocked and try again.');
      }
      
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found in MetaMask. Please make sure MetaMask is unlocked and you have an account.');
      }
      
      // Create ethers.js provider and signer
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Contract address (replace with actual deployed address)
      const contractAddress = "0xa0cdd0a6e9fdae64181b5b53ced1bf251685f04f";
      
      // Create contract instance
      const contract = new Contract(contractAddress, contractABI.abi, signer);
      
      // Send transaction
      const tx = await contract.storeDocument(ipfsHash);
      console.log('Transaction sent with hash:', tx.hash);
      setTxHash(tx.hash);
      
      // Wait for transaction confirmation
      setTxStatus('Waiting for confirmation...');
      const receipt = await tx.wait();
      console.log('Transaction confirmed in block:', receipt.blockNumber);
      setTxStatus('✅ Confirmed on Blockchain');
      
      // Save the document with the real transaction hash
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };
      
      await axios.post(`/api/documents`, {
        title: formData.title,
        description: formData.description,
        fileType: formData.fileType,
        ipfsHash: ipfsHash,
        txHash: tx.hash
      }, config);
      
      // Show success with transaction hash
      setSuccess(true);
      alert(`Document uploaded successfully!\nTransaction Hash: ${tx.hash}`);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        document: null,
        fileType: 'pdf'
      });
      
      // Show success message for 2 seconds then redirect
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error('MetaMask transaction error:', err);
      setError(err.message || 'Failed to complete MetaMask transaction');
      setTxStatus('❌ Transaction Failed');
    } finally {
      setMetaMaskLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Transaction hash copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-8 sm:px-10">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Upload Document</h1>
              <p className="mt-2 text-gray-600">Securely store your document on IPFS and blockchain</p>
            </div>
            
            {success ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <h3 className="text-xl font-medium text-green-800 mb-2">Document Uploaded Successfully!</h3>
                {txHash && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Transaction Hash</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="font-mono text-sm break-words">{txHash}</p>
                      <button 
                        onClick={() => copyToClipboard(txHash)}
                        className="ml-2 text-indigo-600 hover:text-indigo-800"
                        title="Copy to clipboard"
                      >
                        📋 Copy
                      </button>
                    </div>
                    {txStatus && (
                      <p className="mt-2 text-sm text-gray-600">{txStatus}</p>
                    )}
                  </div>
                )}
                <p className="text-green-700">Your document has been securely stored on IPFS and its hash recorded on the blockchain.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-lg">
                    {error}
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={title}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., Passport, Driver's License, etc."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={description}
                    onChange={onChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Brief description of the document"
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    File Type
                  </label>
                  <select
                    name="fileType"
                    value={fileType}
                    onChange={onChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="image">Image (JPG, PNG)</option>
                    <option value="document">Document (DOC, DOCX)</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Document
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            name="document"
                            onChange={handleFileChange}
                            className="sr-only"
                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                            required
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG up to 10MB</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-800 mb-2">Security Information</h3>
                  <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
                    <li>Your document will be encrypted and stored on IPFS using Pinata</li>
                    <li>A hash of your document will be recorded on the Ethereum blockchain</li>
                    <li>Only you and authorized parties can access your documents</li>
                  </ul>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-4 rounded-lg transition duration-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || metaMaskLoading}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-lg transition duration-300 disabled:opacity-50"
                  >
                    {loading || metaMaskLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {metaMaskLoading ? 'Confirm in MetaMask...' : 'Uploading...'}
                      </div>
                    ) : (
                      'Upload and Store Securely'
                    )}
                  </button>
                </div>
                
                {txHash && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">Transaction Hash</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="font-mono text-sm break-words">{txHash}</p>
                      <button 
                        onClick={() => copyToClipboard(txHash)}
                        className="ml-2 text-indigo-600 hover:text-indigo-800"
                        title="Copy to clipboard"
                      >
                        📋 Copy
                      </button>
                    </div>
                    {txStatus && (
                      <p className="mt-2 text-sm text-gray-600">{txStatus}</p>
                    )}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
        
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Powered by Ethereum blockchain and IPFS for maximum security and decentralization</p>
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload;