import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name.charAt(0).toUpperCase();
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/home" className="navbar-logo">
          PATH<span className="ai-text">AI</span>
        </Link>

        {/* Navigation Links */}
        <div className="nav-menu">
          <Link to="/home" className="nav-link">HOME</Link>
          <Link to="/learning-path" className="nav-link">LEARNING PATHS</Link>
          <Link to="/quiz" className="nav-link">QUIZ</Link>
          <Link to="/dashboard" className="nav-link">DASHBOARD</Link>
        </div>

        {/* User Section */}
        <div className="nav-user">
          {/* Profile Link */}
          <Link to="/profile" className="profile-btn">
            <span className="profile-initials">{getInitials()}</span>
            <span className="profile-text">MY PROFILE</span>
          </Link>

          {/* Logout Button */}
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