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
import Profile from './pages/Profile';

// Import Admin pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminCourses from './pages/Admin/Courses';
import AdminUsers from './pages/Admin/Users';
import AdminAnalytics from './pages/Admin/Analytics';
import QuizManager from './pages/Admin/QuizManager';

// Import components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Import Auth Context
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Protected Route component (for regular users)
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

// Admin Route component (for admin only)
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  
  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin()) {
    return <Navigate to="/home" replace />;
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
    // If user is admin, redirect to admin dashboard, else redirect to home
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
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
  const isAdminPage = location.startsWith('/admin');
  
  // Show navbar for authenticated users except on auth pages
  const shouldShowNavbar = isAuthenticated && !isAuthPage;
  
  return (
    <>
      {shouldShowNavbar && <Navbar />}
      <main className="main-content" style={{ 
        minHeight: shouldShowNavbar ? 'calc(100vh - 80px)' : '100vh',
        backgroundColor: '#000000'
      }}>
        {children}
      </main>
      {shouldShowNavbar && <Footer />}
    </>
  );
};

function AppContent() {
  return (
    <AppLayout>
      <Routes>
        {/* ==================== PUBLIC ROUTES ==================== */}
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

        {/* ==================== PROTECTED USER ROUTES ==================== */}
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

        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        {/* ==================== ADMIN ROUTES ==================== */}
        <Route path="/admin/dashboard" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />

        <Route path="/admin/courses" element={
          <AdminRoute>
            <AdminCourses />
          </AdminRoute>
        } />

        <Route path="/admin/users" element={
          <AdminRoute>
            <AdminUsers />
          </AdminRoute>
        } />

        <Route path="/admin/analytics" element={
          <AdminRoute>
            <AdminAnalytics />
          </AdminRoute>
        } />

        <Route path="/admin/quiz" element={
          <AdminRoute>
            <QuizManager />
          </AdminRoute>
        } />

        {/* ==================== CATCH ALL ==================== */}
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