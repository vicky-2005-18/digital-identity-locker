import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { connectWallet, signMessage } from '../utils/web3';

const AuthorityDashboard = () => {
  const [user, setUser] = useState(null);
  const [pendingKYCs, setPendingKYCs] = useState([]);
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [verifiedUsers, setVerifiedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [walletLoading, setWalletLoading] = useState(false);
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

        // Fetch pending KYC requests
        const kycRes = await axios.get('/api/kyc/all', config);
        const allKYCs = kycRes.data;
        const pendingKYCRequests = allKYCs.filter(kyc => kyc.status === 'pending');
        setPendingKYCs(pendingKYCRequests);

        // Fetch all users and filter verified ones
        const usersRes = await axios.get('/api/users', config);
        const allUsers = usersRes.data;
        const verifiedUsers = allUsers.filter(user => user.isKYCVerified);
        setVerifiedUsers(verifiedUsers);

        // Fetch pending documents
        const documentsRes = await axios.get('/api/documents/all', config);
        const allDocuments = documentsRes.data;
        const pendingDocs = allDocuments.filter(doc => !doc.isVerified);
        setPendingDocuments(pendingDocs);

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

  const handleApproveKYC = async (kycId) => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      await axios.put(`/api/kyc/${kycId}/approve`, {}, config);
      
      // Refresh the data
      const kycRes = await axios.get('/api/kyc/all', config);
      const allKYCs = kycRes.data;
      const pendingKYCRequests = allKYCs.filter(kyc => kyc.status === 'pending');
      setPendingKYCs(pendingKYCRequests);
      
      // Refresh verified users
      const usersRes = await axios.get('/api/users', config);
      const allUsers = usersRes.data;
      const verifiedUsers = allUsers.filter(user => user.isKYCVerified);
      setVerifiedUsers(verifiedUsers);
      
      alert('KYC request approved successfully');
    } catch (err) {
      setError('Failed to approve KYC');
    }
  };

  const handleRejectKYC = async (kycId) => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      await axios.put(`/api/kyc/${kycId}/reject`, {}, config);
      
      // Refresh the data
      const kycRes = await axios.get('/api/kyc/all', config);
      const allKYCs = kycRes.data;
      const pendingKYCRequests = allKYCs.filter(kyc => kyc.status === 'pending');
      setPendingKYCs(pendingKYCRequests);
      
      alert('KYC request rejected successfully');
    } catch (err) {
      setError('Failed to reject KYC');
    }
  };

  const handleVerifyDocument = async (documentId) => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      const res = await axios.put(`/api/documents/${documentId}/verify`, {}, config);
      
      // Update the pending documents list
      setPendingDocuments(prev => prev.filter(doc => doc._id !== documentId));
      
      // Add to verified documents count
      setVerifiedUsers(prev => [...prev]); // This will trigger a re-render
      
      alert('Document verified successfully');
    } catch (err) {
      setError('Failed to verify document');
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

  if (error) {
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
          <h1 className="text-2xl font-bold text-gray-900">Authority Dashboard</h1>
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
        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg mr-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Verified Users</p>
                <p className="text-2xl font-bold">{verifiedUsers.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg mr-4">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending KYC Requests</p>
                <p className="text-2xl font-bold">{pendingKYCs.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Documents</p>
                <p className="text-2xl font-bold">{pendingDocuments.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pending KYC Requests */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Pending KYC Requests</h2>
          
          {pendingKYCs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pendingKYCs.map((kyc) => (
                    <tr key={kyc._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{kyc.user?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{kyc.user?.email || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleApproveKYC(kyc._id)}
                          className="text-green-600 hover:text-green-900 mr-3"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleRejectKYC(kyc._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Reject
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No pending KYC requests</h3>
              <p className="mt-1 text-gray-500">All KYC requests have been processed</p>
            </div>
          )}
        </div>

        {/* Document Verification */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Document Verification</h2>
          
          {pendingDocuments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pendingDocuments.map((doc) => (
                    <tr key={doc._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.user?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.fileType}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleVerifyDocument(doc._id)}
                          className="text-green-600 hover:text-green-900 mr-3"
                        >
                          Verify
                        </button>
                        <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                        <button className="text-red-600 hover:text-red-900">Reject</button>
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
              <h3 className="mt-4 text-lg font-medium text-gray-900">No pending documents</h3>
              <p className="mt-1 text-gray-500">All documents have been verified</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuthorityDashboard;