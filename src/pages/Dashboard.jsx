// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ActivityCalendar from '../components/ActivityCalendar';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, getToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [stats, setStats] = useState({
    quizzesTaken: 0,
    quizzesPassed: 0,
    topicsCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalHours: 0,
    averageScore: 0,
    passRate: 0,
    rank: 'Beginner Learner',
    completedCourses: 0,
    inProgressCourses: 0,
    totalDaysOnPlatform: 0
  });
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [currentPath, setCurrentPath] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    fetchEnrolledCourses();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = getToken();
      
      if (!user?.id) {
        setLoading(false);
        return;
      }

      const response = await fetch(`http://localhost:5000/api/progress/dashboard-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        console.log('Dashboard stats:', data.data.stats);
        setStats(data.data.stats);
        setRecentQuizzes(data.data.recentQuizzes || []);
        setCurrentPath(data.data.currentPath);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:5000/api/enrollment/my-courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setEnrolledCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueCourse = (course) => {
    navigate('/learning-path-result', { 
      state: { 
        course: {
          id: course.courseId,
          title: course.courseName
        },
        fromDashboard: true,
        refresh: Date.now()
      } 
    });
  };

  const handleDeleteCourse = async (courseId, courseName) => {
    if (!window.confirm(`Are you sure you want to remove "${courseName}" from your dashboard? Your progress will be lost.`)) {
      return;
    }

    try {
      const token = getToken();
      const response = await fetch(`http://localhost:5000/api/enrollment/unenroll/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        fetchEnrolledCourses();
        fetchDashboardData();
        alert(`✅ "${courseName}" removed from dashboard`);
      } else {
        alert(`❌ Failed to remove course: ${data.message}`);
      }
    } catch (error) {
      console.error('Error removing course:', error);
      alert('Error removing course. Please try again.');
    }
  };

  const getMembershipDuration = () => {
    return `${stats.totalDaysOnPlatform} day${stats.totalDaysOnPlatform !== 1 ? 's' : ''}`;
  };

  const getCourseCompletionStatus = (course) => {
    if (!course.quizScores || course.quizScores.length === 0) {
      return { 
        status: 'not-started', 
        progress: 0, 
        completedCount: 0
      };
    }

    const completedQuizzes = course.quizScores.map(q => {
      if (q.quizTitle?.includes('Quiz 1')) return 1;
      if (q.quizTitle?.includes('Quiz 2')) return 2;
      if (q.quizTitle?.includes('Quiz 3')) return 3;
      if (q.quizTitle?.includes('Quiz 4')) return 4;
      if (q.quizTitle?.includes('Quiz 5')) return 5;
      if (q.quizTitle?.includes('Quiz 6')) return 6;
      if (q.quizTitle?.includes('Quiz 7')) return 7;
      if (q.quizTitle?.includes('Quiz 8')) return 8;
      return null;
    }).filter(q => q !== null);

    const uniqueCompleted = [...new Set(completedQuizzes)];
    const progress = (uniqueCompleted.length / 8) * 100;
    
    let status = 'in-progress';
    if (uniqueCompleted.length === 0) {
      status = 'not-started';
    } else if (uniqueCompleted.includes(8)) {
      status = 'completed';
    }

    return {
      status,
      progress,
      completedCount: uniqueCompleted.length
    };
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        {/* Welcome Header */}
        <div className="welcome-header">
          <div className="welcome-content">
            <div>
              <h1 className="welcome-title">
                Welcome back, <span className="username">{user?.name?.toUpperCase() || 'LEARNER'}</span>
              </h1>
              <p className="welcome-subtitle">
                Member since <span className="highlight">{user?.memberSince || 'Mar 2026'}</span> • 
                <span className="highlight"> {stats.rank}</span>
                <span className="membership-duration"> ({getMembershipDuration()} on PATHAI)</span>
              </p>
            </div>
            <button className="primary-btn" onClick={() => navigate('/quiz')}>
              TAKE NEW QUIZ
            </button>
          </div>
        </div>

        {/* Stats Grid - Topics Completed now shows real data */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>QUIZZES TAKEN</h3>
              <span className="stat-number">{stats.quizzesTaken}</span>
              <span className="stat-footer">
                <span className="passed-count">+{stats.quizzesPassed} passed</span>
                {stats.quizzesTaken > 0 && (
                  <span className="pass-rate">{Math.round(stats.passRate)}% pass rate</span>
                )}
              </span>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-content">
              <h3>TOPICS COMPLETED</h3>
              <span className="stat-number">{stats.topicsCompleted}</span>
              <span className="stat-footer">
                {stats.topicsCompleted > 0 ? 'Keep going!' : 'Start learning!'}
              </span>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-content">
              <h3>DAY STREAK</h3>
              <span className="stat-number">{stats.currentStreak}</span>
              <span className="stat-footer">
                Best: {stats.longestStreak} | Avg: {Math.round(stats.averageScore)}%
              </span>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-content">
              <h3>HOURS LEARNED</h3>
              <span className="stat-number">{stats.totalHours}</span>
              <span className="stat-footer">
                {stats.inProgressCourses} courses in progress
              </span>
            </div>
          </div>
        </div>

        {/* Activity Calendar */}
        <div className="activity-calendar-section">
          <h3>Activity Calendar</h3>
          <ActivityCalendar />
        </div>

        {/* Current Learning Path */}
        {currentPath && (
          <div className="current-path-section">
            <h3>Current Learning Path</h3>
            <div className="current-path-card">
              <h4>{currentPath.name}</h4>
              <div className="path-progress">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${currentPath.progress}%` }}></div>
                </div>
                <span className="progress-text">{Math.round(currentPath.progress)}% Complete</span>
              </div>
              <button 
                className="continue-btn large"
                onClick={() => navigate('/learning-path-result', { 
                  state: { 
                    course: { id: currentPath.id, title: currentPath.name },
                    fromDashboard: true,
                    refresh: Date.now()
                  } 
                })}
              >
                Continue Learning →
              </button>
            </div>
          </div>
        )}

        {/* My Courses Section */}
        <div className="my-courses-section">
          <h3>My Courses ({enrolledCourses.length})</h3>
          {enrolledCourses.length > 0 ? (
            <div className="courses-grid">
              {enrolledCourses.map(progress => {
                const completion = getCourseCompletionStatus(progress);
                
                return (
                  <div key={progress._id} className="course-card">
                    <div className="course-header">
                      <h4>{progress.courseName}</h4>
                      <span className={`status-badge ${completion.status}`}>
                        {completion.status === 'completed' ? '✓ COMPLETED' : 
                         completion.status === 'not-started' ? 'NOT STARTED' : 
                         `${completion.completedCount}/8`}
                      </span>
                    </div>
                    
                    <div className="course-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${completion.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">{Math.round(completion.progress)}%</span>
                    </div>

                    <div className="course-stats">
                      <span>📚 {progress.completedTopicsCount || 0}/{progress.totalTopicsCount || 0} Topics</span>
                      <span>📊 {progress.quizScores?.length || 0} Quizzes</span>
                    </div>

                    <div className="course-footer">
                      <span className="level-badge">{progress.level || 'Beginner'}</span>
                      <div className="course-actions">
                        <button 
                          className="continue-btn"
                          onClick={() => handleContinueCourse(progress)}
                        >
                          {completion.status === 'completed' ? 'REVIEW' : 'CONTINUE'}
                        </button>
                        <button 
                          className="delete-course-btn"
                          onClick={() => handleDeleteCourse(progress.courseId, progress.courseName)}
                          title="Remove course"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-courses">
              <p>You haven't enrolled in any courses yet</p>
              <button className="primary-btn" onClick={() => navigate('/home')}>
                BROWSE COURSES
              </button>
            </div>
          )}
        </div>

        {/* Recent Quizzes */}
        {recentQuizzes.length > 0 && (
          <div className="recent-quizzes-section">
            <h3>Recent Quizzes</h3>
            <div className="quizzes-list">
              {recentQuizzes.map((quiz, i) => (
                <div key={i} className="quiz-item">
                  <span className="quiz-name">{quiz.courseName} - {quiz.quizTitle}</span>
                  <span className={quiz.passed ? 'passed' : 'failed'}>
                    {Math.round(quiz.percentage)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <button className="action-btn" onClick={() => navigate('/quiz')}>
              <span className="action-icon">📝</span>
              TAKE QUIZ
            </button>
            <button className="action-btn" onClick={() => navigate('/home')}>
              <span className="action-icon">📚</span>
              COURSES
            </button>
            <button className="action-btn" onClick={() => navigate('/profile')}>
              <span className="action-icon">⚙️</span>
              PROFILE
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Dashboard;