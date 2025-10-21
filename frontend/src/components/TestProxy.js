import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TestProxy = () => {
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testProxy = async () => {
      setLoading(true);
      try {
        console.log('Testing proxy with POST request to /api/auth/register');
        // This should use the proxy to reach the backend
        const res = await axios.post('/api/auth/register', {
          name: 'Frontend Test User',
          email: 'frontend-test@example.com',
          password: 'password123',
          role: 'user'
        });
        setResponse(res.data);
        setError(null);
        console.log('Proxy test response:', res.data);
      } catch (err) {
        setError(err.message);
        setResponse(null);
        console.error('Proxy test error:', err);
      } finally {
        setLoading(false);
      }
    };

    testProxy();
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Proxy Test</h2>
      {loading && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
          Testing proxy connection...
        </div>
      )}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}
      {response && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          <strong>Success:</strong> User created with email {response.email}
        </div>
      )}
    </div>
  );
};

export default TestProxy;