import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout, getToken, getUserEmail } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    name: '',
    email: ''
  });
  
  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Avatar state
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Load user data when component mounts
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || ''
      });
      
      // Set avatar preview from user data if exists - FIXED!
      if (user.avatar) {
        console.log('Loading avatar from user:', user.avatar);
        setAvatarPreview(user.avatar);
      } else {
        setAvatarPreview(null);
      }
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordInputChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        setMessage({ type: 'error', text: 'Please select a valid image file (JPEG, PNG, GIF)' });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 5MB' });
        return;
      }

      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
      
      // Clear any previous messages
      setMessage({ type: '', text: '' });
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('name', profileData.name);
      formData.append('email', profileData.email);
      
      // Append avatar if a new one was selected
      if (avatar) {
        formData.append('avatar', avatar);
      }

      const userEmail = getUserEmail();
      
      console.log('Updating profile for:', userEmail);
      console.log('Avatar file:', avatar);

      const response = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PUT',
        headers: {
          'user-email': userEmail
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        // Update user data in context and localStorage
        updateUser(data.user);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setAvatar(null); // Clear avatar state after successful upload
        
        // Update avatar preview with the new URL from server
        if (data.user.avatar) {
          console.log('New avatar URL:', data.user.avatar);
          setAvatarPreview(data.user.avatar);
        }
        
        console.log('Profile updated successfully:', data.user);
      } else {
        setMessage({ type: 'error', text: data.message || 'Update failed' });
      }
    } catch (error) {
      console.error('Profile update error:', error);
      setMessage({ type: 'error', text: 'Error connecting to server. Please try again.' });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    // Validate passwords
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      setLoading(false);
      return;
    }

    try {
      const userEmail = getUserEmail();
      
      const response = await fetch('http://localhost:5000/api/user/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'user-email': userEmail
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        setMessage({ type: 'error', text: data.message || 'Password change failed' });
      }
    } catch (error) {
      console.error('Password change error:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    setLoading(true);
    try {
      const userEmail = getUserEmail();
      
      const response = await fetch('http://localhost:5000/api/user/account', {
        method: 'DELETE',
        headers: {
          'user-email': userEmail
        }
      });

      const data = await response.json();

      if (data.success) {
        logout();
        navigate('/register');
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to delete account' });
      }
    } catch (error) {
      console.error('Account deletion error:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setLoading(false);
    }
  };

  // Helper to get full avatar URL
  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    // If it's already a full URL, return it
    if (avatarPath.startsWith('http')) return avatarPath;
    // Otherwise, prepend the base URL
    return `http://localhost:5000${avatarPath}`;
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1 className="profile-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
          <span className="profile-subtitle"> - Profile Settings</span>
        </h1>
      </div>

      <div className="profile-content">
        {/* Sidebar */}
        <div className="profile-sidebar">
          <div className="avatar-section">
            <div className="avatar-container">
              {avatarPreview ? (
                <img 
                  src={getAvatarUrl(avatarPreview)} 
                  alt="Profile" 
                  className="avatar-image"
                  onError={(e) => {
                    console.error('Error loading image:', avatarPreview);
                    setAvatarPreview(null);
                  }}
                />
              ) : user?.avatar ? (
                <img 
                  src={getAvatarUrl(user.avatar)} 
                  alt="Profile" 
                  className="avatar-image"
                  onError={(e) => {
                    console.error('Error loading image from user:', user.avatar);
                    // If fails, show placeholder
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `<div class="avatar-placeholder">${user.name?.charAt(0).toUpperCase()}</div>`;
                  }}
                />
              ) : (
                <div className="avatar-placeholder">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <h3>{user?.name}</h3>
            <p>{user?.email}</p>
            <p className="member-since">Member since {user?.memberSince}</p>
          </div>

          <div className="sidebar-menu">
            <button
              className={`menu-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              👤 EDIT PROFILE
            </button>
            <button
              className={`menu-item ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              🔒 CHANGE PASSWORD
            </button>
            <button
              className={`menu-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ ACCOUNT SETTINGS
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="profile-main">
          {message.text && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
              </div>
              <p>Uploading: {uploadProgress}%</p>
            </div>
          )}

          {/* Edit Profile Tab */}
          {activeTab === 'profile' && (
            <div className="tab-content">
              <h2>Edit Profile</h2>
              <form onSubmit={handleProfileUpdate} className="profile-form">
                <div className="form-group">
                  <label>PROFILE PICTURE</label>
                  <div className="file-input-wrapper">
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif"
                      onChange={handleAvatarChange}
                      className="file-input"
                      id="avatar-upload"
                    />
                    <label htmlFor="avatar-upload" className="file-input-label">
                      CHOOSE FILE
                    </label>
                    <span className="file-name">
                      {avatar ? avatar.name : 'No file chosen'}
                    </span>
                  </div>
                  <small>Leave empty to keep current picture. Max size: 5MB</small>
                </div>

                <div className="form-group">
                  <label>FULL NAME</label>
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <button type="submit" className="save-btn" disabled={loading}>
                  {loading ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </form>
            </div>
          )}

          {/* Change Password Tab */}
          {activeTab === 'password' && (
            <div className="tab-content">
              <h2>Change Password</h2>
              <form onSubmit={handlePasswordSubmit} className="profile-form">
                <div className="form-group">
                  <label>CURRENT PASSWORD</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>NEW PASSWORD</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                  <small>Minimum 6 characters</small>
                </div>

                <div className="form-group">
                  <label>CONFIRM NEW PASSWORD</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordInputChange}
                    required
                  />
                </div>

                <button type="submit" className="save-btn" disabled={loading}>
                  {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
                </button>
              </form>
            </div>
          )}

          {/* Account Settings Tab */}
          {activeTab === 'settings' && (
            <div className="tab-content">
              <h2>Account Settings</h2>
              
              <div className="danger-zone">
                <h3>⚠️ DANGER ZONE</h3>
                <p>Once you delete your account, there is no going back. All your data will be permanently removed.</p>
                <button
                  onClick={handleDeleteAccount}
                  className="delete-btn"
                  disabled={loading}
                >
                  DELETE MY ACCOUNT
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;