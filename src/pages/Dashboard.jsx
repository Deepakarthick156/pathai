import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { formatMemberSince, getMembershipDuration, isNewUser } from '../utils/dateHelpers';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, updateUserStats } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - In real app, this would come from an API
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setUserData({
        name: user?.name || 'John Doe',
        email: user?.email || 'john@example.com',
        memberSince: user?.memberSince || 'January 2024',
        registeredAt: user?.registeredAt || new Date().toISOString(),
        stats: user?.stats || {
          quizzesTaken: 8,
          quizzesPassed: 6,
          topicsCompleted: 12,
          currentStreak: 15,
          longestStreak: 21,
          totalHours: 48,
          completionRate: 75,
          rank: 'Intermediate Learner'
        },
        currentPath: {
          name: 'Frontend Development',
          level: 'Beginner to Intermediate',
          progress: 45,
          startedDate: '2024-01-15',
          estimatedCompletion: '2024-04-15',
          nextMilestone: 'JavaScript Fundamentals',
          topics: [
            { name: 'HTML Basics', completed: true, score: 95, date: '2024-03-01' },
            { name: 'CSS Fundamentals', completed: true, score: 88, date: '2024-02-28' },
            { name: 'JavaScript Intro', completed: true, score: 82, date: '2024-02-25' },
            { name: 'JavaScript Advanced', completed: false, progress: 60 },
            { name: 'React Fundamentals', completed: false, progress: 30 },
            { name: 'State Management', completed: false, progress: 0 }
          ]
        },
        recentQuizzes: [
          { id: 1, name: 'HTML Basics', score: 95, date: '2024-03-01', passed: true },
          { id: 2, name: 'CSS Fundamentals', score: 88, date: '4-02-28', passed: true },
          { id: 3, name: 'JavaScript Intro', score: 82, date: '2024-02-25', passed: true },
          { id: 4, name: 'JavaScript Advanced', score: 65, date: '2024-02-20', passed: false }
        ],
        achievements: [
          { id: 1, name: 'Quick Starter', description: 'Completed first 5 topics', icon: '🚀', achieved: true },
          { id: 2, name: 'Quiz Master', description: 'Passed 5 quizzes with 90%+', icon: '🎯', achieved: true },
          { id: 3, name: 'Consistency King', description: '14 day learning streak', icon: '👑', achieved: true },
          { id: 4, name: 'JavaScript Ninja', description: 'Complete all JS topics', icon: '🥷', achieved: false }
        ],
        recommendedTopics: [
          { name: 'React Hooks', difficulty: 'Intermediate', estimatedTime: '4 hours' },
          { name: 'Async JavaScript', difficulty: 'Intermediate', estimatedTime: '3 hours' },
          { name: 'CSS Flexbox', difficulty: 'Beginner', estimatedTime: '2 hours' }
        ]
      });
      setLoading(false);
    }, 1500);
  }, [user]);

  if (loading) {
    return (
      <div className="dashboard-loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading your dashboard...</p>
      </div>
    );
  }

  const isNew = isNewUser(userData.registeredAt);

  return (
    <div className="dashboard-container">
      {/* Welcome Header */}
      <div className="welcome-header">
        <div className="welcome-content">
          <div>
            <h1 className="welcome-title">
              Welcome back, <span className="gold-text">{userData.name}</span>!
              {isNew && <span className="new-badge">NEW</span>}
            </h1>
            <p className="welcome-subtitle">
              Member since <span className="gold-text">{formatMemberSince(userData.registeredAt)}</span> • 
              <span className="gold-text"> {userData.stats.rank}</span>
              <span className="membership-duration"> ({getMembershipDuration(userData.registeredAt)} on PATHAI)</span>
            </p>
          </div>
          <Link to="/quiz" className="primary-btn">
            TAKE NEW QUIZ
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{userData.stats.quizzesTaken}</div>
          <div className="stat-label">QUIZZES TAKEN</div>
          <div className="stat-footer gold-text">+{userData.stats.quizzesPassed} passed</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{userData.stats.topicsCompleted}</div>
          <div className="stat-label">TOPICS COMPLETED</div>
          <div className="stat-footer">Keep going!</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{userData.stats.currentStreak}</div>
          <div className="stat-label">DAY STREAK</div>
          <div className="stat-footer gold-text">Best: {userData.stats.longestStreak}</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{userData.stats.totalHours}</div>
          <div className="stat-label">HOURS LEARNED</div>
          <div className="stat-footer">This month</div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="tabs-container">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          OVERVIEW
        </button>
        <button 
          className={`tab-btn ${activeTab === 'learning' ? 'active' : ''}`}
          onClick={() => setActiveTab('learning')}
        >
          LEARNING PATH
        </button>
        <button 
          className={`tab-btn ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setActiveTab('achievements')}
        >
          ACHIEVEMENTS
        </button>
        <button 
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          ANALYTICS
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="overview-grid">
            {/* Current Learning Path */}
            <div className="card">
              <div className="card-header">
                <h2>Current Learning Path</h2>
                <span className="level-badge">{userData.currentPath.level}</span>
              </div>
              <div className="card-body">
                <h3 className="path-name">{userData.currentPath.name}</h3>
                
                <div className="progress-container">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${userData.currentPath.progress}%` }}
                    ></div>
                  </div>
                  <span className="progress-text">{userData.currentPath.progress}% Complete</span>
                </div>

                <div className="path-dates">
                  <span>Started: {userData.currentPath.startedDate}</span>
                  <span>Est. completion: {userData.currentPath.estimatedCompletion}</span>
                </div>

                <div className="next-milestone">
                  <h4>Next Milestone:</h4>
                  <p className="gold-text">{userData.currentPath.nextMilestone}</p>
                </div>

                <Link to="/learning-path" className="secondary-btn">
                  VIEW FULL PATH →
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <div className="card-header">
                <h2>Recent Quizzes</h2>
              </div>
              <div className="card-body">
                <div className="activity-list">
                  {userData.recentQuizzes.map(quiz => (
                    <div key={quiz.id} className="activity-item">
                      <div className="activity-info">
                        <h4>{quiz.name}</h4>
                        <span className="activity-date">{quiz.date}</span>
                      </div>
                      <div className="activity-score">
                        <span className={`score-badge ${quiz.passed ? 'passed' : 'failed'}`}>
                          {quiz.score}%
                        </span>
                        <span className="activity-status">
                          {quiz.passed ? '✅' : '❌'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="secondary-btn view-all-btn">
                  VIEW ALL QUIZZES
                </button>
              </div>
            </div>

            {/* Recommended Topics */}
            <div className="card full-width">
              <div className="card-header">
                <h2>Recommended for You</h2>
              </div>
              <div className="card-body">
                <div className="recommended-grid">
                  {userData.recommendedTopics.map((topic, index) => (
                    <div key={index} className="recommended-card">
                      <h4>{topic.name}</h4>
                      <div className="topic-meta">
                        <span>📊 {topic.difficulty}</span>
                        <span>⏱️ {topic.estimatedTime}</span>
                      </div>
                      <button className="small-btn">START</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Learning Path Tab */}
        {activeTab === 'learning' && (
          <div className="learning-path-detailed">
            <div className="card">
              <div className="card-header">
                <h2>Detailed Learning Path</h2>
                <span className="level-badge">{userData.currentPath.level}</span>
              </div>
              <div className="card-body">
                <div className="timeline">
                  {userData.currentPath.topics.map((topic, index) => (
                    <div key={index} className="timeline-item">
                      <div className="timeline-icon">
                        {topic.completed ? (
                          <span className="completed">✅</span>
                        ) : topic.progress > 0 ? (
                          <span className="in-progress">🔄</span>
                        ) : (
                          <span className="pending">⏳</span>
                        )}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <h4>{topic.name}</h4>
                          {topic.completed && (
                            <span className="score gold-text">Score: {topic.score}%</span>
                          )}
                          {!topic.completed && topic.progress > 0 && (
                            <span className="progress">{topic.progress}% complete</span>
                          )}
                        </div>
                        {!topic.completed && topic.progress > 0 && (
                          <div className="timeline-progress">
                            <div 
                              className="timeline-progress-fill" 
                              style={{ width: `${topic.progress}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <div className="achievements-grid">
            {userData.achievements.map(achievement => (
              <div 
                key={achievement.id} 
                className={`achievement-card ${achievement.achieved ? 'achieved' : 'locked'}`}
              >
                <div className="achievement-icon">{achievement.icon}</div>
                <h3>{achievement.name}</h3>
                <p>{achievement.description}</p>
                <span className="achievement-status">
                  {achievement.achieved ? 'UNLOCKED' : 'LOCKED'}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-grid">
            <div className="card">
              <div className="card-header">
                <h2>Learning Progress</h2>
              </div>
              <div className="card-body text-center">
                <div className="large-number">{userData.stats.completionRate}%</div>
                <p className="stat-description">Overall Completion Rate</p>
                <div className="progress-bar large">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${userData.stats.completionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2>Skill Distribution</h2>
              </div>
              <div className="card-body">
                <div className="skill-item">
                  <div className="skill-header">
                    <span>HTML/CSS</span>
                    <span className="gold-text">Advanced</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '85%' }}></div>
                  </div>
                </div>
                <div className="skill-item">
                  <div className="skill-header">
                    <span>JavaScript</span>
                    <span className="gold-text">Intermediate</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '65%' }}></div>
                  </div>
                </div>
                <div className="skill-item">
                  <div className="skill-header">
                    <span>React</span>
                    <span className="gold-text">Beginner</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '30%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/quiz" className="action-btn">
            📝 TAKE A QUIZ
          </Link>
          <Link to="/learning-path" className="action-btn">
            🎯 VIEW LEARNING PATH
          </Link>
          <button className="action-btn">
            📊 PROGRESS REPORT
          </button>
          <button className="action-btn">
            ⚙️ SETTINGS
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;