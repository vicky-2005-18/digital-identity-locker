import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const { name, email, password, role } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Try a different approach for the request
      const response = await axios({
        method: 'post',
        url: '/api/auth/register',
        data: {
          name,
          email,
          password,
          role
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Received response:', response.data);
      
      // Save token to localStorage
      localStorage.setItem('token', response.data.token);
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
            <p className="text-gray-600 mt-2">Join our secure digital identity platform</p>
          </div>
          
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={onSubmit}>
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={name}
                onChange={onChange}
                className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="John Doe"
                required
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={email}
                onChange={onChange}
                className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="john@example.com"
                required
              />
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={password}
                onChange={onChange}
                className="shadow appearance-none border rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••"
                minLength="6"
                required
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="role">
                Select Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'user'})}
                  className={`py-3 px-4 rounded-lg border ${
                    role === 'user' 
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-700' 
                      : 'bg-white border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="font-medium">User</div>
                  <div className="text-xs mt-1">Document Holder</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'authority'})}
                  className={`py-3 px-4 rounded-lg border ${
                    role === 'authority' 
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-700' 
                      : 'bg-white border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="font-medium">Authority</div>
                  <div className="text-xs mt-1">Verify Documents</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, role: 'verifier'})}
                  className={`py-3 px-4 rounded-lg border ${
                    role === 'verifier' 
                      ? 'bg-indigo-100 border-indigo-500 text-indigo-700' 
                      : 'bg-white border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="font-medium">Verifier</div>
                  <div className="text-xs mt-1">Validate Authenticity</div>
                </button>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/login')}
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Already have an account? Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;