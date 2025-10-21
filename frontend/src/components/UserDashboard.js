import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { connectWallet, signMessage } from '../utils/web3';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [kycData, setKycData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [walletLoading, setWalletLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        // Fetch user profile
        const userProfileRes = await axios.get('/api/users/profile', config);
        setUser(userProfileRes.data);

        // Fetch user documents
        const documentsRes = await axios.get('/api/documents', config);
        setDocuments(documentsRes.data);

        // Fetch KYC data if KYC data exists
        if (userProfileRes.data.kycData) {
          try {
            const kycRes = await axios.get('/api/kyc', config);
            setKycData(kycRes.data);
          } catch (kycError) {
            // KYC data might not be available
            console.log('KYC data not available');
          }
        }

        setLoading(false);
      } catch (err) {
        setError('Failed to load dashboard data');
        setLoading(false);
        localStorage.removeItem('token');
        navigate('/login');
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleConnectWallet = async () => {
    try {
      // Show wallet loading state
      setWalletLoading(true);
      setError('');
      
      // Connect to wallet - using direct import instead of dynamic import
      // const { connectWallet, signMessage } = await import('../utils/web3');
      // Import at the top of the file instead
      const walletResponse = await connectWallet();
      
      if (!walletResponse.success) {
        setError(walletResponse.error);
        setWalletLoading(false);
        return;
      }
      
      const walletAddress = walletResponse.address;
      
      // Create message to sign
      const message = `Connect wallet ${walletAddress} to Digital Identity Locker`;
      
      // Sign message
      const signatureResponse = await signMessage(message, walletAddress);
      
      if (!signatureResponse.success) {
        setError(signatureResponse.error);
        setWalletLoading(false);
        return;
      }
      
      // Send to backend to update user
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const body = JSON.stringify({
        walletAddress,
        signature: signatureResponse.signature,
        message
      });
      
      const res = await axios.put('/api/auth/wallet', body, config);
      
      // Update user state
      setUser({
        ...user,
        walletAddress: res.data.walletAddress
      });
      
      setWalletLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to connect wallet');
      setWalletLoading(false);
    }
  };

  const viewDocument = (document) => {
    setSelectedDocument(document);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedDocument(null);
  };

  const deleteDocument = async (documentId, documentTitle) => {
    // Confirm deletion
    const confirmDelete = window.confirm(`Are you sure you want to delete the document "${documentTitle}"? This action cannot be undone.`);
    
    if (!confirmDelete) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      // Send delete request to backend
      await axios.delete(`/api/documents/${documentId}`, config);
      
      // Update the documents state to remove the deleted document
      setDocuments(documents.filter(doc => doc._id !== documentId));
      
      // Show success message
      alert('Document deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      alert(err.response?.data?.message || 'Failed to delete document');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !walletLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Digital Identity Locker</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Welcome, {user?.name}</span>
            {user?.walletAddress ? (
              <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">
                {user.walletAddress.substring(0, 6)}...{user.walletAddress.substring(user.walletAddress.length - 4)}
              </span>
            ) : (
              <button
                onClick={handleConnectWallet}
                disabled={walletLoading}
                className={`px-4 py-2 rounded-lg transition duration-300 ${
                  walletLoading 
                    ? 'bg-yellow-400 text-gray-700 cursor-not-allowed' 
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
              >
                {walletLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Connecting...
                  </div>
                ) : (
                  'Connect Wallet'
                )}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-300"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Profile Completion Progress */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-medium text-gray-800">Profile Completion</h2>
            <span className="text-sm font-medium text-gray-600">
              {user?.isKYCVerified && user?.walletAddress ? '100%' : user?.isKYCVerified || user?.walletAddress ? '60%' : '20%'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div 
              className="bg-indigo-600 h-2.5 rounded-full" 
              style={{ width: user?.isKYCVerified && user?.walletAddress ? '100%' : user?.isKYCVerified || user?.walletAddress ? '60%' : '20%' }}
            ></div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center">
              <div className={`w-5 h-5 rounded-full mr-2 ${user?.isKYCVerified ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span className="text-sm text-gray-600">KYC Completed</span>
            </div>
            <div className="flex items-center">
              <div className={`w-5 h-5 rounded-full mr-2 ${user?.walletAddress ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span className="text-sm text-gray-600">Wallet Connected</span>
            </div>
            <div className="flex items-center">
              <div className={`w-5 h-5 rounded-full mr-2 ${documents.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span className="text-sm text-gray-600">Documents Uploaded</span>
            </div>
          </div>
        </div>

        {/* KYC Status Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">KYC Status</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {user?.isKYCVerified ? (
                <>
                  <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
                  <span className="text-green-600 font-medium">Verified</span>
                </>
              ) : kycData ? (
                <>
                  <div className="w-4 h-4 rounded-full bg-yellow-500 mr-2"></div>
                  <span className="text-yellow-600 font-medium">Pending Verification</span>
                </>
              ) : (
                <>
                  <div className="w-4 h-4 rounded-full bg-red-500 mr-2"></div>
                  <span className="text-red-600 font-medium">Not Submitted</span>
                </>
              )}
            </div>
            {user?.isKYCVerified ? (
              <button
                onClick={() => navigate('/kyc')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition duration-300"
              >
                View KYC Details
              </button>
            ) : kycData ? (
              <button
                onClick={() => navigate('/kyc')}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition duration-300"
              >
                View Submission
              </button>
            ) : (
              <button
                onClick={() => navigate('/kyc')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition duration-300"
              >
                Complete KYC
              </button>
            )}
          </div>
        </div>

        {/* My Documents */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">My Documents</h2>
            {user?.isKYCVerified && user?.walletAddress && (
              <button
                onClick={() => navigate('/upload')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition duration-300 flex items-center"
              >
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Upload New Document
              </button>
            )}
          </div>

          {documents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {documents.map((doc) => (
                    <tr key={doc._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.fileType}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {doc.isVerified ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Verified
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          className="text-indigo-600 hover:text-indigo-900 mr-3"
                          onClick={() => viewDocument(doc)}
                        >
                          View
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-900"
                          onClick={() => deleteDocument(doc._id, doc.title)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No documents yet</h3>
              <p className="mt-1 text-gray-500">Get started by uploading your first document</p>
              {user?.isKYCVerified && user?.walletAddress ? (
                <button
                  onClick={() => navigate('/upload')}
                  className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition duration-300"
                >
                  Upload Document
                </button>
              ) : (
                <p className="mt-4 text-yellow-600">Complete KYC and connect wallet to upload documents</p>
              )}
            </div>
          )}
        </div>

        {/* Blockchain Status */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Blockchain Status</h2>
          {documents.length > 0 ? (
            <div>
              <p className="text-gray-600 mb-4">Latest document stored on blockchain:</p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500">Document Title</p>
                <p className="font-medium mb-2">{documents[0]?.title || 'N/A'}</p>
                <p className="text-sm text-gray-500">Transaction Hash</p>
                <p className="font-mono text-sm break-words">{documents[0]?.blockchainHash || 'N/A'}</p>
                <a 
                  href={`https://sepolia.etherscan.io/tx/${documents[0]?.blockchainHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-indigo-600 hover:text-indigo-800 text-sm flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                  View on Blockchain Explorer
                </a>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No documents stored on blockchain yet</p>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Notifications</h2>
          <div className="space-y-4">
            {user?.isKYCVerified ? (
              <div className="flex items-start p-4 bg-green-50 rounded-lg">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">
                    <strong>Your KYC has been verified by Authority</strong>
                  </p>
                </div>
              </div>
            ) : kycData ? (
              <div className="flex items-start p-4 bg-yellow-50 rounded-lg">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                    <strong>Your KYC submission is pending verification</strong>
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start p-4 bg-red-50 rounded-lg">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">
                    <strong>Your KYC is not submitted</strong>
                  </p>
                </div>
              </div>
            )}
            
            {documents.length > 0 && (
              <div className="flex items-start p-4 bg-blue-50 rounded-lg">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-700">
                    <strong>You have {documents.length} document(s) in your locker</strong>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Document View Modal */}
      {isModalOpen && selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-900">Document Details</h3>
                <button 
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <p className="mt-1 text-lg font-medium text-gray-900">{selectedDocument.title}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="mt-1 text-gray-600">{selectedDocument.description || 'No description provided'}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">File Type</label>
                    <p className="mt-1 text-gray-900">{selectedDocument.fileType}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <p className={`mt-1 font-medium ${selectedDocument.isVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                      {selectedDocument.isVerified ? 'Verified' : 'Pending'}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Upload Date</label>
                  <p className="mt-1 text-gray-900">
                    {new Date(selectedDocument.createdAt).toLocaleDateString()} at{' '}
                    {new Date(selectedDocument.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">IPFS Hash</label>
                  <p className="mt-1 font-mono text-sm text-gray-900 break-words bg-gray-50 p-2 rounded">
                    {selectedDocument.ipfsHash}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Blockchain Hash</label>
                  <p className="mt-1 font-mono text-sm text-gray-900 break-words bg-gray-50 p-2 rounded">
                    {selectedDocument.blockchainHash}
                  </p>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${selectedDocument.blockchainHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-indigo-600 hover:text-indigo-800 text-sm flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                    View on Blockchain Explorer
                  </a>
                </div>
                
                <div className="pt-4">
                  <button
                    onClick={() => {
                      // Create the IPFS gateway URL
                      const ipfsUrl = `https://gateway.pinata.cloud/ipfs/${selectedDocument.ipfsHash}`;
                      // Open the document in a new tab
                      window.open(ipfsUrl, '_blank');
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300"
                  >
                    View Document
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;