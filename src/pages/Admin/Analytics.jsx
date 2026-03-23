// src/pages/Admin/Analytics.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/layout/Navbar';
import './Admin.css';

const AdminAnalytics = () => {
  const { getToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0
  });
  const [popularCourses, setPopularCourses] = useState([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const token = getToken();
      
      // Fetch user stats
      const statsResponse = await fetch('http://localhost:5000/api/admin/users/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const statsData = await statsResponse.json();
      if (statsData.success) {
        setStats({
          totalUsers: statsData.data.totalUsers,
          totalCourses: statsData.data.totalCourses || 0
        });
      }

      // Fetch popular courses with REAL enrollment data
      const coursesResponse = await fetch('http://localhost:5000/api/courses/analytics/popular');
      const coursesData = await coursesResponse.json();
      if (coursesData.success) {
        console.log('Popular courses with real enrollments:', coursesData.data);
        setPopularCourses(coursesData.data);
      }

    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="admin-loading">
          <div className="loading-spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="admin-container">
        <div className="admin-header">
          <h1 className="admin-title">
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
            <span className="admin-subtitle"> - Analytics</span>
          </h1>
        </div>

        {/* Stats Cards */}
        <div className="analytics-stats">
          <div className="stat-card large">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">TOTAL USERS</div>
            </div>
          </div>

          <div className="stat-card large">
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalCourses}</div>
              <div className="stat-label">TOTAL COURSES</div>
            </div>
          </div>
        </div>

        {/* Popular Courses Section - Now with REAL data */}
        <div className="analytics-section">
          <h2>POPULAR COURSES</h2>
          <div className="popular-courses-list">
            {popularCourses.map((course, index) => (
              <div key={course._id} className="popular-course-card">
                <div className="course-rank">#{index + 1}</div>
                <div className="course-icon-large">{course.icon || '📚'}</div>
                <div className="course-details">
                  <h3>{course.title}</h3>
                  <p className="course-category">{course.category}</p>
                  
                  <div className="course-metrics">
                    <div className="metric">
                      <span className="metric-label">ENROLLMENTS</span>
                      <span className="metric-value">{course.enrolledCount}</span>
                    </div>
                    
                    <div className="metric">
                      <span className="metric-label">POPULARITY</span>
                      <span className="metric-value">{course.popularity}</span>
                    </div>
                    
                    <div className="metric">
                      <span className="metric-label">RATING</span>
                      <span className="metric-value">★ {course.rating}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {popularCourses.length === 0 && (
              <div className="no-data-message">
                <p>No course data available yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminAnalytics;