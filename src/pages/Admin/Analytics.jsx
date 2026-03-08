import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './Admin.css';

const AdminAnalytics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalQuizzes: 0,
    averageScore: 0,
    popularCategories: [],
    userGrowth: []
  });
  const [popularCourses, setPopularCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const userEmail = user?.email;
      
      // Fetch user stats
      const statsResponse = await fetch('http://localhost:5000/api/admin/users/stats', {
        headers: {
          'user-email': userEmail
        }
      });
      const statsData = await statsResponse.json();
      
      // Fetch popular courses
      const coursesResponse = await fetch('http://localhost:5000/api/courses/analytics/popular');
      const coursesData = await coursesResponse.json();

      if (statsData.success) {
        setStats(prev => ({
          ...prev,
          totalUsers: statsData.data.totalUsers || 0,
          adminCount: statsData.data.adminCount || 0,
          userCount: statsData.data.userCount || 0,
          newUsersThisMonth: statsData.data.newUsersThisMonth || 0
        }));
      }

      if (coursesData.success) {
        setPopularCourses(coursesData.data);
        setStats(prev => ({
          ...prev,
          totalCourses: coursesData.data.length || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1 className="admin-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
          <span className="admin-subtitle"> - Analytics</span>
        </h1>
      </div>

      {/* Stats Grid */}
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
            <div className="stat-value">{stats.totalCourses}</div>
            <div className="stat-label">Total Courses</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalQuizzes || 0}</div>
            <div className="stat-label">Quizzes Taken</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{stats.averageScore || 0}%</div>
            <div className="stat-label">Avg. Score</div>
          </div>
        </div>
      </div>

      {/* Popular Courses */}
      <div className="analytics-section">
        <h2>Popular Courses</h2>
        <div className="popular-courses-list">
          {popularCourses.map((course, index) => (
            <div key={course._id} className="popular-course-item">
              <div className="rank">#{index + 1}</div>
              <div className="course-icon">{course.icon || '📚'}</div>
              <div className="course-details">
                <h3>{course.title}</h3>
                <p>{course.category}</p>
              </div>
              <div className="course-metrics">
                <div className="metric">
                  <span className="metric-label">Enrollments</span>
                  <span className="metric-value">{course.enrolledCount}</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Popularity</span>
                  <span className="metric-value">{course.popularity}</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Rating</span>
                  <span className="metric-value">⭐ {course.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User Growth Chart (Placeholder) */}
      <div className="analytics-section">
        <h2>User Growth</h2>
        <div className="chart-placeholder">
          <p>User growth chart will be displayed here</p>
          <p className="chart-note">New users this month: <strong>{stats.newUsersThisMonth || 0}</strong></p>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="analytics-section">
        <h2>Course Categories</h2>
        <div className="categories-grid">
          {['Web Development', 'Data Science', 'Mobile Development', 'Cybersecurity', 'Cloud Computing', 'Artificial Intelligence'].map(category => (
            <div key={category} className="category-card">
              <h3>{category}</h3>
              <p>Courses: {popularCourses.filter(c => c.category === category).length}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;