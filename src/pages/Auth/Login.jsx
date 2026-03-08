// src/pages/Auth/Login.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
    isAdmin: false // New admin toggle
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password too short';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setIsLoading(true);
    
    // If admin toggle is checked, use admin login endpoint
    const loginEndpoint = formData.isAdmin ? 'admin-login' : 'login';
    
    const result = await login(formData.email, formData.password, formData.rememberMe, formData.isAdmin);
    
    if (result.success) {
      if (formData.isAdmin) {
        navigate('/admin/dashboard');
      } else {
        navigate('/home');
      }
    } else {
      setErrors({ general: result.error || (formData.isAdmin ? 'Invalid admin credentials' : 'Invalid email or password') });
    }
    setIsLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>PATH<span className="ai-text">AI</span></h1>
          <p>{formData.isAdmin ? 'Admin Sign In' : 'Sign in to your account'}</p>
        </div>
        
        {/* Admin Toggle */}
        <div className="admin-toggle-container">
          <label className="admin-toggle-label">
            <input
              type="checkbox"
              name="isAdmin"
              checked={formData.isAdmin}
              onChange={handleChange}
              className="admin-toggle-checkbox"
            />
            <span className="admin-toggle-text">Login as Admin</span>
          </label>
        </div>

        {errors.general && <div className="error-message">{errors.general}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={formData.isAdmin ? "Admin Email" : "Email"}
              className={errors.email ? 'error' : ''}
              disabled={isLoading}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={formData.isAdmin ? "Admin Password" : "Password"}
              className={errors.password ? 'error' : ''}
              disabled={isLoading}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>
          
          <div className="form-options">
            <label className="checkbox-label">
              <input type="checkbox" name="rememberMe" checked={formData.rememberMe} onChange={handleChange} />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-link">Forgot?</Link>
          </div>
          
          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? 'Signing in...' : (formData.isAdmin ? 'Admin Sign In' : 'Sign In')}
          </button>
          
          {!formData.isAdmin && (
            <div className="auth-footer">
              <p>New user? <Link to="/register">Create account</Link></p>
            </div>
          )}
        </form>

        {/* Admin Demo Credentials */}
        {formData.isAdmin && (
          <div className="demo-credentials">
            <p>Admin Demo Credentials:</p>
            <p>Email: admin@pathai.com</p>
            <p>Password: admin123</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;