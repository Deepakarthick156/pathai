import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import pages
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import LearningPath from './pages/LearningPath';
import LearningPathResult from './pages/LearningPathResult';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile'; // Add this import

// Import components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Import Auth Context
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Public Route component (redirects to home if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }
  
  if (user) {
    return <Navigate to="/home" replace />;
  }
  
  return children;
};

// Layout component to conditionally show navbar and footer
const AppLayout = ({ children }) => {
  const { user } = useAuth();
  const isAuthenticated = !!user;
  const location = window.location.pathname;
  const isAuthPage = location === '/login' || location === '/register';
  
  return (
    <>
      {isAuthenticated && !isAuthPage && <Navbar />}
      <main className="main-content" style={{ 
        minHeight: isAuthenticated && !isAuthPage ? 'calc(100vh - 80px)' : '100vh',
        backgroundColor: '#000000'
      }}>
        {children}
      </main>
      {isAuthenticated && !isAuthPage && <Footer />}
    </>
  );
};

function AppContent() {
  return (
    <AppLayout>
      <Routes>
        {/* Public routes - accessible only when NOT logged in */}
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        
        <Route path="/register" element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } />

        {/* Protected routes - accessible only when logged in */}
        <Route path="/" element={
          <ProtectedRoute>
            <Navigate to="/home" replace />
          </ProtectedRoute>
        } />
        
        <Route path="/home" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        
        <Route path="/quiz" element={
          <ProtectedRoute>
            <Quiz />
          </ProtectedRoute>
        } />
        
        <Route path="/learning-path" element={
          <ProtectedRoute>
            <LearningPath />
          </ProtectedRoute>
        } />
        
        <Route path="/learning-path-result" element={
          <ProtectedRoute>
            <LearningPathResult />
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        {/* New Profile Route */}
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        {/* Catch all route - redirect to login */}
        <Route path="*" element={
          <Navigate to="/login" replace />
        } />
      </Routes>
    </AppLayout>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;