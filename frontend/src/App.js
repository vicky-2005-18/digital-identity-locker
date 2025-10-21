import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import UserDashboard from './components/UserDashboard';
import AuthorityDashboard from './components/AuthorityDashboard';
import VerifierDashboard from './components/VerifierDashboard';
import KYCForm from './components/KYCForm';
import DocumentUpload from './components/DocumentUpload';
import TestProxy from './components/TestProxy';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/user-dashboard" element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          } />
          <Route path="/authority-dashboard" element={
            <ProtectedRoute>
              <AuthorityDashboard />
            </ProtectedRoute>
          } />
          <Route path="/verifier-dashboard" element={
            <ProtectedRoute>
              <VerifierDashboard />
            </ProtectedRoute>
          } />
          <Route path="/kyc" element={
            <ProtectedRoute>
              <KYCForm />
            </ProtectedRoute>
          } />
          <Route path="/upload" element={
            <ProtectedRoute>
              <DocumentUpload />
            </ProtectedRoute>
          } />
          <Route path="/test-proxy" element={<TestProxy />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;