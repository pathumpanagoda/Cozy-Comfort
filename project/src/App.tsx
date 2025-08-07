import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { theme } from './theme';
import { Layout } from './components/Layout';
import { HomePage } from './components/HomePage';
import ManufacturerDashboard from './features/manufacturer/ManufacturerDashboard';
import DistributorDashboard from './features/distributor/DistributorDashboard';
import SellerDashboard from './features/seller/SellerDashboard';

const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  requiredRole: 'manufacturer' | 'distributor' | 'seller';
}> = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated || !user || user.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route 
            path="/manufacturer-dashboard" 
            element={
              <ProtectedRoute requiredRole="manufacturer">
                <ManufacturerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/distributor-dashboard" 
            element={
              <ProtectedRoute requiredRole="distributor">
                <DistributorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/seller-dashboard" 
            element={
              <ProtectedRoute requiredRole="seller">
                <SellerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;