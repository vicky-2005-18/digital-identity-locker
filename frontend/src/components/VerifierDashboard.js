import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getExplorerLink } from '../utils/blockchain';
import { connectWallet } from '../utils/web3';

const VerifierDashboard = () => {
  const [user, setUser] = useState(null);
  const [documentHash, setDocumentHash] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [verificationHistory, setVerificationHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [walletLoading, setWalletLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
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

        // In a real implementation, you might fetch verification history from an API
        // For now, we'll use mock data
        setVerificationHistory([
          {
            id: '1',
            documentId: 'DOC#001',
            user: 'Rajesh Kumar',
            status: 'Verified',
            date: '2023-05-15'
          },
          {
            id: '2',
            documentId: 'DOC#002',
            user: 'Priya Sharma',
            status: 'Verified',
            date: '2023-05-14'
          },
          {
            id: '3',
            documentId: 'DOC#003',
            user: 'Amit Patel',
            status: 'Invalid',
            date: '2023-05-12'
          }
        ]);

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

  const handleVerifyDocument = async (e) => {
    e.preventDefault();
    if (!documentHash.trim()) {
      setError('Please enter a document hash');
      return;
    }

    try {
      setVerifying(true);
      setError('');

      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      const body = JSON.stringify({ documentHash });

      // Call the new API endpoint for document verification
      const res = await axios.post('/api/documents/verify-authenticity', body, config);

      const result = {
        documentId: res.data.document?.id || 'Unknown',
        status: res.data.status,
        issuer: res.data.document?.user || 'Unknown',
        timestamp: res.data.document?.createdAt || new Date().toISOString(),
        blockchainHash: documentHash,
        message: res.data.message
      };

      setVerificationResult(result);

      // Add to verification history
      setVerificationHistory(prev => [
        {
          id: Date.now().toString(),
          documentId: result.documentId,
          user: result.issuer,
          status: result.status,
          date: new Date().toISOString().split('T')[0]
        },
        ...prev
      ]);

      setDocumentHash('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify document');
      setVerificationResult({
        status: 'Invalid',
        message: 'Document not found or invalid hash'
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleConnectWallet = async () => {
    try {
      // Show wallet loading state
      setWalletLoading(true);
      setError('');
      
      // Connect to wallet - using direct import instead of dynamic import
      const walletResponse = await connectWallet();
      
      if (!walletResponse.success) {
        setError(walletResponse.error);
        setWalletLoading(false);
        return;
      }
      
      const walletAddress = walletResponse.address;
      
      // In a real implementation, you would update the user's wallet address
      alert(`Wallet ${walletAddress} connected successfully! This feature is simulated in the current implementation.`);
      
      setWalletLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to connect wallet');
      setWalletLoading(false);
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

  if (error && !verificationResult) {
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
          <h1 className="text-2xl font-bold text-gray-900">Verifier Dashboard</h1>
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
        {/* Document Verification Tool */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Document Verification Tool</h2>
          
          <form onSubmit={handleVerifyDocument} className="mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-grow">
                <label htmlFor="documentHash" className="block text-sm font-medium text-gray-700 mb-1">
                  Document Hash / ID
                </label>
                <input
                  type="text"
                  id="documentHash"
                  value={documentHash}
                  onChange={(e) => setDocumentHash(e.target.value)}
                  placeholder="Enter document hash or ID to verify"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="self-end">
                <button
                  type="submit"
                  disabled={verifying}
                  className={`w-full sm:w-auto px-6 py-2 rounded-lg text-white font-medium transition duration-300 ${
                    verifying 
                      ? 'bg-indigo-400 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {verifying ? 'Verifying...' : 'Verify'}
                </button>
              </div>
            </div>
            {error && !verificationResult && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </form>

          {verificationResult && (
            <div className={`p-4 rounded-lg mb-6 ${
              verificationResult.status === 'Verified' 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start">
                <div className={`flex-shrink-0 h-6 w-6 rounded-full flex items-center justify-center ${
                  verificationResult.status === 'Verified' 
                    ? 'bg-green-500' 
                    : 'bg-red-500'
                }`}>
                  {verificationResult.status === 'Verified' ? (
                    <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
                <div className="ml-3">
                  <h3 className={`text-sm font-medium ${
                    verificationResult.status === 'Verified' 
                      ? 'text-green-800' 
                      : 'text-red-800'
                  }`}>
                    Document {verificationResult.status === 'Verified' ? 'Verified' : 'Invalid'}
                  </h3>
                  <div className={`mt-2 text-sm ${
                    verificationResult.status === 'Verified' 
                      ? 'text-green-700' 
                      : 'text-red-700'
                  }`}>
                    {verificationResult.message && (
                      <p>{verificationResult.message}</p>
                    )}
                    {verificationResult.status === 'Verified' && (
                      <>
                        <p>Document ID: {verificationResult.documentId}</p>
                        <p>Issuer: {verificationResult.issuer}</p>
                        <p>Timestamp: {new Date(verificationResult.timestamp).toLocaleString()}</p>
                      </>
                    )}
                    <p className="font-mono text-xs mt-1 break-all">Hash: {verificationResult.blockchainHash}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-800 mb-2">Blockchain Information</h3>
            <p className="text-sm text-gray-600 mb-2">
              Smart Contract Address: <span className="font-mono">0x742d35Cc6634C0532925a3b844Bc454e4438f44e</span>
            </p>
            <button 
              className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              onClick={async () => {
                // Get the correct explorer link for the contract address
                // We'll assume Ethereum mainnet for the contract, but in a real app you'd detect this
                try {
                  const explorerLink = await getExplorerLink('0x742d35Cc6634C0532925a3b844Bc454e4438f44e', 1);
                  if (explorerLink && explorerLink !== 'simulated') {
                    // Remove the transaction hash part and replace with address
                    const addressLink = explorerLink.replace('/tx/', '/address/');
                    window.open(addressLink, '_blank');
                  } else {
                    // Fallback to Ethereum mainnet
                    window.open('https://etherscan.io/address/0x742d35Cc6634C0532925a3b844Bc454e4438f44e', '_blank');
                  }
                } catch (error) {
                  // Fallback to Ethereum mainnet in case of any error
                  window.open('https://etherscan.io/address/0x742d35Cc6634C0532925a3b844Bc454e4438f44e', '_blank');
                }
              }}
            >
              View Contract on Blockchain Explorer
            </button>
          </div>
        </div>

        {/* Verification History */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Verification History</h2>
          
          {verificationHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {verificationHistory.map((record) => (
                    <tr key={record.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.documentId}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.user}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          record.status === 'Verified' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No verification history</h3>
              <p className="mt-1 text-gray-500">Verify documents to see history</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VerifierDashboard;