// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import pages
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import QuizSelection from './pages/QuizSelection';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import LearningPathResult from './pages/LearningPathResult';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import LearningProgress from './pages/LearningProgress';

// Import Admin pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminCourses from './pages/Admin/Courses';
import CourseDetails from './pages/Admin/CourseDetails';
import AdminUsers from './pages/Admin/Users';
import AdminAnalytics from './pages/Admin/Analytics';
import QuizManager from './pages/Admin/QuizManager';

// Import Auth Context
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Protected Route component (for regular users)
const ProtectedRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // If user is admin, they shouldn't access regular user routes
  if (isAdmin && isAdmin()) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  
  return children;
};

// Admin Route component (for admin only)
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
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
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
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

// Layout component
const AppLayout = ({ children }) => {
  return (
    <>
      <main className="main-content" style={{ 
        minHeight: '100vh',
        backgroundColor: '#000000'
      }}>
        {children}
      </main>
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
        
        {/* FIXED: /quiz now goes directly to Quiz component, not QuizSelection */}
        <Route path="/quiz" element={
          <ProtectedRoute>
            <Quiz />
          </ProtectedRoute>
        } />
        
        {/* Keep /quiz/select for manually selecting quizzes if needed */}
        <Route path="/quiz/select" element={
          <ProtectedRoute>
            <QuizSelection />
          </ProtectedRoute>
        } />
        
        {/* Keep /quiz/take for backward compatibility */}
        <Route path="/quiz/take" element={
          <ProtectedRoute>
            <Quiz />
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

        <Route path="/learning-progress" element={
          <ProtectedRoute>
            <LearningProgress />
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

        <Route path="/admin/courses/:courseId" element={
          <AdminRoute>
            <CourseDetails />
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