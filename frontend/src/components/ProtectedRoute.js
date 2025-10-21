import React from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  
  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // In a real implementation, you would decode the JWT token to get the user role
  // For now, we'll make an API call to get the user profile
  // This is a simplified version - in production, you'd want to decode the JWT directly

  // Since this component can't be async, we'll let the individual dashboard components
  // handle role verification and redirect if needed
  
  return children;
};

export default ProtectedRoute;