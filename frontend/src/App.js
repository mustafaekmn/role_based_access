import './index.css';
import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Admin1Dashboard from './components/admin1_dashboard/admin1_dashboard';
import CeoDashboard from './components/ceo_dashboard/ceo_dashboard';
import StaffDashboard from './components/staff_dashboard/staff_dashboard';
import StaffManagement from './components/staff_management/staff_management';
import { jwtDecode } from 'jwt-decode';

function App() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    userRole: null,
    isLoading: true
  });

  const [error, setError] = useState(null);

  const handleLogin = useCallback((token) => {
    try {
      const decoded = jwtDecode(token);
      
      let role = 'User';
      
      // Check for superuser first
      if (decoded.is_superuser) {
        role = 'Admin1';
      } else if (decoded.is_staff) {
        role = 'Admin1';
      } else if (decoded.groups && decoded.groups.includes('ceo')) {
        role = 'Ceo';
      } else if (decoded.groups && decoded.groups.includes('Staff')) {
        role = 'Staff';
      }
      
      localStorage.setItem('access', token);
      setAuthState({
        isAuthenticated: true,
        userRole: role,
        isLoading: false
      });
    } catch (error) {
      setError('Token decoding error: ' + error.message);
      setAuthState({
        isAuthenticated: false,
        userRole: null,
        isLoading: false
      });
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setAuthState({
      isAuthenticated: false,
      userRole: null,
      isLoading: false
    });
  }, []);

  // Initialize auth state on app load
  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('access');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        
        let role = 'User';
        // Check for superuser first
        if (decoded.is_superuser) {
          role = 'Admin1';
        } else if (decoded.is_staff) {
          role = 'Admin1';
        } else if (decoded.groups && decoded.groups.includes('ceo')) {
          role = 'Ceo';
        } else if (decoded.groups && decoded.groups.includes('Staff')) {
          role = 'Staff';
        }
        
        setAuthState({
          isAuthenticated: true,
          userRole: role,
          isLoading: false
        });
      } catch (error) {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setAuthState({
          isAuthenticated: false,
          userRole: null,
          isLoading: false
        });
      }
    } else {
      setAuthState({
        isAuthenticated: false,
        userRole: null,
        isLoading: false
      });
    }
  }, []); // Empty dependency array ensures this only runs once



  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Hata Oluştu</h1>
          <p className="text-red-500 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Sayfayı Yenile
          </button>
        </div>
      </div>
    );
  }
  
  if (authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }
  
  // Protected Route Component
  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!authState.isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    
    if (allowedRoles && !allowedRoles.includes(authState.userRole)) {
      return <Navigate to="/" replace />;
    }
    
    return children;
  };

  return (
    <Router>
      <Routes>
        {/* Root route - redirect to login if not authenticated, otherwise to dashboard */}
        <Route 
          path="/" 
          element={
            authState.isAuthenticated ? (
              <>
                {authState.userRole === 'Admin1' && <Admin1Dashboard onLogout={handleLogout} />}
                {authState.userRole === 'Ceo' && <CeoDashboard onLogout={handleLogout} />}
                {authState.userRole === 'Staff' && <StaffDashboard onLogout={handleLogout} />}
                {authState.userRole === 'User' && (
                  <div className="min-h-screen flex items-center justify-center bg-yellow-50">
                    <div className="text-center">
                      <h1 className="text-2xl font-bold text-yellow-600 mb-4">Access Denied</h1>
                      <p className="text-gray-600 mb-4">Your account doesn't have the required permissions.</p>
                      <button 
                        onClick={handleLogout} 
                        className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        
        {/* Login route */}
        <Route 
          path="/login" 
          element={
            !authState.isAuthenticated ? (
              <Login onLogin={handleLogin} />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        
        {/* Staff Management - Only for Ceo */}
        <Route 
          path="/staff-management" 
          element={
            <ProtectedRoute allowedRoles={['Ceo']}>
              <StaffManagement onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        
        {/* Default route - redirect to login if not authenticated, otherwise to dashboard */}
        <Route 
          path="*" 
          element={
            authState.isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
