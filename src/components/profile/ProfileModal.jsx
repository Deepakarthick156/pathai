import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './ProfileModal.css';

const ProfileModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  if (!isOpen) return null;

  // Get user details from auth context
  const userDetails = {
    name: user?.name || 'User Name',
    email: user?.email || 'user@example.com',
    memberSince: user?.memberSince || 'March 2024',
    totalQuizzes: user?.stats?.quizzesTaken || 0,
    completedCourses: user?.stats?.coursesCompleted || 0,
    learningStreak: user?.stats?.currentStreak || 0
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>×</button>
        
        <div className="profile-header">
          <div className="profile-avatar">
            {userDetails.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="profile-name">{userDetails.name}</h2>
          <p className="profile-email">{userDetails.email}</p>
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">{userDetails.memberSince}</span>
            <span className="stat-label">Member Since</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userDetails.totalQuizzes}</span>
            <span className="stat-label">Quizzes Taken</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userDetails.completedCourses}</span>
            <span className="stat-label">Courses Completed</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userDetails.learningStreak}</span>
            <span className="stat-label">Day Streak</span>
          </div>
        </div>

        <div className="profile-actions">
          <button className="profile-action-btn view-dashboard" onClick={() => {
            onClose();
            window.location.href = '/dashboard';
          }}>
            Go to Dashboard
          </button>
          <button className="profile-action-btn settings-btn">
            Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;