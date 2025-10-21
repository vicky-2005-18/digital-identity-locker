import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const handleConnectWallet = () => {
    // In a real app, this would connect to MetaMask
    alert('In a real application, this would connect to MetaMask wallet');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/2 p-8 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
            <h1 className="text-4xl font-bold mb-4">Digital Identity Locker</h1>
            <p className="text-xl mb-6">Securely store and manage your important documents</p>
            <div className="flex space-x-4 mb-8">
              <div className="bg-white bg-opacity-20 p-4 rounded-lg">
                <div className="text-3xl mb-2">🔒</div>
                <h3 className="font-semibold">Blockchain Security</h3>
                <p className="text-sm opacity-90">Immutable document verification</p>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-lg">
                <div className="text-3xl mb-2">🌐</div>
                <h3 className="font-semibold">Decentralized Storage</h3>
                <p className="text-sm opacity-90">IPFS for secure document storage</p>
              </div>
            </div>
          </div>
          <div className="md:w-1/2 p-8 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Get Started</h2>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="w-full bg-white border border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-bold py-3 px-4 rounded-lg transition duration-300"
              >
                Sign Up
              </button>
              <button
                onClick={handleConnectWallet}
                className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-bold py-3 px-4 rounded-lg transition duration-300 flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
                Connect Wallet
              </button>
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-bold text-gray-800 mb-2">How it works</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Register and select your role (User, Authority, or Verifier)</li>
                <li>• Complete KYC verification</li>
                <li>• Upload documents securely to IPFS</li>
                <li>• Document hashes stored on Ethereum blockchain (simulated in this demo)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 text-center text-gray-600 max-w-2xl">
        <p className="mb-4">Powered by Ethereum blockchain and IPFS for maximum security and decentralization</p>
        <div className="flex justify-center space-x-6">
          <div className="flex items-center">
            <div className="w-8 h-8 mr-2 bg-gray-800 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs">Ξ</span>
            </div>
            <span>Ethereum</span>
          </div>
          <div className="flex items-center">
            <div className="w-8 h-8 mr-2 bg-indigo-600 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <span>IPFS</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;