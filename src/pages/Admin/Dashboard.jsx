import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Admin.css';

const AdminDashboard = () => {
  const { user, getToken } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    activeUsers: 0,
    newUsersThisMonth: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [popularCourses, setPopularCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const userEmail = user?.email;
      
      // Fetch user stats
      const statsResponse = await fetch('http://localhost:5000/api/admin/users/stats', {
        headers: {
          'user-email': userEmail
        }
      });
      const statsData = await statsResponse.json();
      if (statsData.success) {
        setStats(statsData.data);
      }

      // Fetch recent users
      const usersResponse = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'user-email': userEmail
        }
      });
      const usersData = await usersResponse.json();
      if (usersData.success) {
        setRecentUsers(usersData.data.slice(0, 5));
      }

      // Fetch popular courses
      const coursesResponse = await fetch('http://localhost:5000/api/courses/analytics/popular');
      const coursesData = await coursesResponse.json();
      if (coursesData.success) {
        setPopularCourses(coursesData.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1 className="admin-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
          <span className="admin-subtitle"> - Admin Dashboard</span>
        </h1>
        <div className="admin-welcome">
          Welcome, <span className="gold-text">{user?.name}</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalCourses || 6}</div>
            <div className="stat-label">Total Courses</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🆕</div>
          <div className="stat-content">
            <div className="stat-value">{stats.newUsersThisMonth}</div>
            <div className="stat-label">New Users (Month)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👑</div>
          <div className="stat-content">
            <div className="stat-value">{stats.adminCount || 1}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
      </div>

      <div className="admin-actions">
        <Link to="/admin/courses" className="action-card">
          <div className="action-icon">📝</div>
          <h3>Manage Courses</h3>
          <p>Add, edit, or delete courses</p>
        </Link>
        <Link to="/admin/users" className="action-card">
          <div className="action-icon">👥</div>
          <h3>Manage Users</h3>
          <p>View and manage users</p>
        </Link>
        <Link to="/admin/analytics" className="action-card">
          <div className="action-icon">📊</div>
          <h3>Analytics</h3>
          <p>View platform statistics</p>
        </Link>
        <Link to="/admin/settings" className="action-card">
          <div className="action-icon">⚙️</div>
          <h3>Settings</h3>
          <p>Configure platform settings</p>
        </Link>
      </div>

      <div className="admin-sections">
        <div className="section">
          <h2>Recent Users</h2>
          <div className="user-list">
            {recentUsers.map(user => (
              <div key={user._id} className="user-item">
                <div className="user-avatar">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    <div className="avatar-placeholder-small">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="user-info">
                  <h4>{user.name}</h4>
                  <p>{user.email}</p>
                </div>
                <span className={`user-role ${user.role}`}>{user.role}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h2>Popular Courses</h2>
          <div className="course-list">
            {popularCourses.map(course => (
              <div key={course._id} className="course-item">
                <div className="course-icon">{course.icon || '📚'}</div>
                <div className="course-info">
                  <h4>{course.title}</h4>
                  <p>{course.category}</p>
                </div>
                <div className="course-stats">
                  <span>👥 {course.enrolledCount}</span>
                  <span>⭐ {course.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;