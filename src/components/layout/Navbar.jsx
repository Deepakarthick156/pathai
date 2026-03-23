// src/components/layout/Navbar.jsx
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Helper to get full avatar URL
  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http')) return avatarPath;
    if (avatarPath.startsWith('data:')) return avatarPath;
    return `http://localhost:5000${avatarPath}`;
  };

  // Get initials for fallback
  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name.charAt(0).toUpperCase();
  };

  // Check if link is active
  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  // Determine home page based on role
  const getHomePath = () => {
    return isAdmin() ? '/admin/dashboard' : '/home';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to={getHomePath()} className="navbar-logo">
          PATH<span className="ai-text">AI</span>
        </Link>

        {/* Navigation Links - Different for Admin and Regular Users */}
        <div className="nav-menu">
          {isAdmin() ? (
            // Admin Navigation
            <>
              <Link 
                to="/admin/dashboard" 
                className={`nav-link ${isActiveLink('/admin/dashboard') ? 'active' : ''}`}
              >
                DASHBOARD
              </Link>
              <Link 
                to="/admin/courses" 
                className={`nav-link ${isActiveLink('/admin/courses') ? 'active' : ''}`}
              >
                COURSES
              </Link>
              <Link 
                to="/admin/users" 
                className={`nav-link ${isActiveLink('/admin/users') ? 'active' : ''}`}
              >
                USERS
              </Link>
              <Link 
                to="/admin/analytics" 
                className={`nav-link ${isActiveLink('/admin/analytics') ? 'active' : ''}`}
              >
                ANALYTICS
              </Link>
              <Link 
                to="/admin/quiz" 
                className={`nav-link ${isActiveLink('/admin/quiz') ? 'active' : ''}`}
              >
                QUIZZES
              </Link>
            </>
          ) : (
            // User Navigation - LEARNING PATHS REMOVED
            <>
              <Link 
                to="/home" 
                className={`nav-link ${isActiveLink('/home') ? 'active' : ''}`}
              >
                HOME
              </Link>
              <Link 
                to="/quiz" 
                className={`nav-link ${isActiveLink('/quiz') ? 'active' : ''}`}
              >
                QUIZ
              </Link>
              <Link 
                to="/dashboard" 
                className={`nav-link ${isActiveLink('/dashboard') ? 'active' : ''}`}
              >
                DASHBOARD
              </Link>
            </>
          )}
        </div>

        {/* User Section */}
        <div className="nav-user">
          {/* Profile Link with Avatar or Initials */}
          <Link to={isAdmin() ? "/admin/profile" : "/profile"} className="profile-btn">
            {user?.avatar ? (
              <div className="profile-avatar-container">
                <img 
                  src={getAvatarUrl(user.avatar)} 
                  alt={user.name}
                  className="profile-avatar-image"
                  onError={(e) => {
                    console.error('Avatar failed to load:', e.target.src);
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `<span class="profile-initials">${getInitials()}</span>`;
                  }}
                />
              </div>
            ) : (
              <span className="profile-initials">{getInitials()}</span>
            )}
            <span className="profile-text">
              {isAdmin() ? 'ADMIN' : 'MY PROFILE'}
            </span>
          </Link>

          {/* Logout Button - Available for everyone */}
          <button 
            onClick={handleLogout} 
            className="logout-btn"
            aria-label="Logout"
          >
            LOGOUT
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;