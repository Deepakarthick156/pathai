// src/pages/Auth/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Attempting login with:', formData.email);
      
      const result = await login(formData.email, formData.password, formData.rememberMe, isAdmin);
      
      if (result.success) {
        console.log('Login successful, redirecting...');
        if (isAdmin) {
          navigate('/admin/dashboard');
        } else {
          navigate('/home');
        }
      } else {
        setError(result.error || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Failed to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="auth-logo">PATH<span className="ai-text">AI</span></div>
        <div className="auth-quote">
          "Your personalized AI-powered learning journey begins here."
        </div>
      </div>
      
      <div className="auth-right">
        <div className="auth-form-container">
          <h2>SIGN IN TO YOUR ACCOUNT</h2>
          
          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <div className="admin-toggle">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
              />
              <span className="toggle-text">LOGIN AS ADMIN</span>
            </label>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="EMAIL ADDRESS"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="password"
                placeholder="PASSWORD"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={loading}
                />
                <span className="remember-text">REMEMBER ME</span>
              </label>
              <Link to="/forgot-password" className="forgot-link">
                FORGOT?
              </Link>
            </div>

            <button 
              type="submit" 
              className="auth-btn"
              disabled={loading}
            >
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          <div className="auth-footer">
            NEW USER? <Link to="/register">CREATE ACCOUNT</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;