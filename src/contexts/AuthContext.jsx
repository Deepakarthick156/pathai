import React, { createContext, useState, useContext, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on app start
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
        
        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          console.log('✅ User restored from storage:', parsedUser.name);
        }
      } catch (error) {
        console.error('❌ Error restoring user:', error);
        // Clear corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login function
  const login = async (email, password, rememberMe) => {
    try {
      setError(null);
      
      console.log('📡 Attempting login for:', email);
      console.log('📡 API URL:', `${API_URL}/auth/login`);
      
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      if (data.success) {
        // Store user data based on remember me preference
        if (rememberMe) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
        } else {
          sessionStorage.setItem('token', data.token);
          sessionStorage.setItem('user', JSON.stringify(data.user));
        }
        
        setUser(data.user);
        console.log('✅ Login successful for:', data.user.name);
        
        return { 
          success: true, 
          user: data.user 
        };
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      setError(error.message);
      return { 
        success: false, 
        error: error.message 
      };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setError(null);
      
      console.log('📡 Attempting registration for:', userData.email);
      console.log('📡 API URL:', `${API_URL}/auth/register`);
      
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          password: userData.password
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      
      if (data.success) {
        // Auto login after registration
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        setUser(data.user);
        console.log('✅ Registration & auto-login successful for:', data.user.name);
        
        return { 
          success: true, 
          user: data.user 
        };
      } else {
        throw new Error(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      setError(error.message);
      return { 
        success: false, 
        error: error.message 
      };
    }
  };

  // Update user data (for profile updates)
  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
    
    // Update in storage
    if (localStorage.getItem('user')) {
      localStorage.setItem('user', JSON.stringify(updatedUserData));
    }
    if (sessionStorage.getItem('user')) {
      sessionStorage.setItem('user', JSON.stringify(updatedUserData));
    }
    
    console.log('✅ User data updated in storage');
  };

  // Logout function
  const logout = () => {
    // Clear all storage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    
    setUser(null);
    console.log('✅ Logout successful');
  };

  // Update user stats
  const updateUserStats = (newStats) => {
    if (user) {
      const updatedUser = {
        ...user,
        stats: {
          ...user.stats,
          ...newStats
        }
      };
      
      // Update in storage
      if (localStorage.getItem('user')) {
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      if (sessionStorage.getItem('user')) {
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      setUser(updatedUser);
      console.log('✅ User stats updated');
    }
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user;
  };

  // Get auth token
  const getToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  };

  // Get user email (useful for API calls)
  const getUserEmail = () => {
    return user?.email || null;
  };

  // Refresh user data from backend
  const refreshUserData = async () => {
    try {
      const token = getToken();
      const email = getUserEmail();
      
      if (!token || !email) {
        throw new Error('No token or email found');
      }

      const response = await fetch(`${API_URL}/user/profile`, {
        headers: {
          'user-email': email
        }
      });

      const data = await response.json();
      
      if (data.success) {
        updateUser(data.user);
        return { success: true, user: data.user };
      } else {
        throw new Error(data.message || 'Failed to refresh user data');
      }
    } catch (error) {
      console.error('❌ Error refreshing user data:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateUser,
    updateUserStats,
    refreshUserData,
    loading,
    error,
    isAuthenticated,
    getToken,
    getUserEmail
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;