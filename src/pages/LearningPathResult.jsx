// src/pages/LearningPathResult.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './LearningPathResult.css';

const LearningPathResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { course, fromHome, fromDashboard, review, refresh } = location.state || {};

  const [learningPath, setLearningPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedWeek, setExpandedWeek] = useState(1);
  const [enrolledProgress, setEnrolledProgress] = useState(null);
  const [videos, setVideos] = useState({}); // Store videos for each week

  useEffect(() => {
    if (!course) {
      navigate('/home');
      return;
    }
    fetchEnrolledProgress();
  }, [refresh]);

  useEffect(() => {
    if (learningPath) {
      // Fetch real YouTube videos for each week
      learningPath.weeks.forEach(week => {
        fetchVideosForWeek(week.week, week.focus);
      });
    }
  }, [learningPath]);

  const fetchVideosForWeek = async (week, topic) => {
    try {
      const searchQuery = `${course.title} ${topic} tutorial`;
      const response = await fetch('http://localhost:5000/api/search-youtube', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query: searchQuery, maxResults: 4 })
      });
      
      const data = await response.json();
      
      if (data.success && data.videos) {
        setVideos(prev => ({
          ...prev,
          [week]: data.videos
        }));
      } else if (data.searchUrl) {
        // Fallback to search URL if no videos
        setVideos(prev => ({
          ...prev,
          [week]: [{
            id: 'search',
            title: `Search YouTube for ${topic}`,
            channel: 'YouTube',
            duration: 'Click to search',
            url: data.searchUrl
          }]
        }));
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  };

  const fetchEnrolledProgress = async () => {
    try {
      setLoading(true);
      const token = getToken();
      console.log('Fetching progress for course:', course.id);
      
      const response = await fetch(`http://localhost:5000/api/enrollment/course/${course.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        console.log('Progress data received:', data.data);
        setEnrolledProgress(data.data);
        generateLearningPath(data.data);
      } else {
        console.log('No progress found');
        generateLearningPath(null);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
      generateLearningPath(null);
    }
  };

  const generateLearningPath = (progress) => {
    // Get completed quizzes from progress
    const completedQuizzes = progress?.quizScores?.map(q => {
      const title = q.quizTitle?.toLowerCase() || '';
      if (title.includes('week 1') || title.includes('quiz 5')) return 5;
      if (title.includes('week 2') || title.includes('quiz 6')) return 6;
      if (title.includes('week 3') || title.includes('quiz 7')) return 7;
      if (title.includes('final') || title.includes('quiz 8')) return 8;
      return null;
    }).filter(q => q !== null) || [];

    console.log('Completed weekly quizzes:', completedQuizzes);

    const path = {
      courseName: course.title,
      level: progress?.level || 'Beginner',
      overallScore: progress?.assessmentScore || 0,
      strengths: progress?.strengths || [],
      weaknesses: progress?.weaknesses || [],
      weeks: [
        {
          week: 1,
          title: `Week 1: Building Your ${course.title} Foundation`,
          focus: 'Master the fundamentals',
          description: 'Build a strong foundation with core concepts and hands-on practice',
          modules: [
            {
              name: 'Module 1: Introduction to Core Concepts',
              topics: [
                'Understanding the basics',
                'Key terminology and principles',
                'Setting up your environment'
              ],
              duration: '3 hours'
            },
            {
              name: 'Module 2: Essential Skills',
              topics: [
                'Core syntax and structure',
                'Basic operations',
                'Practice exercises'
              ],
              duration: '4 hours'
            },
            {
              name: 'Module 3: Practical Applications',
              topics: [
                'Real-world examples',
                'Problem-solving techniques',
                'Mini-project'
              ],
              duration: '5 hours'
            }
          ],
          articles: generateArticlesForWeek(1, course.title),
          docs: generateDocsForWeek(1, course.title),
          quizzes: [
            { 
              number: 5, 
              title: 'Week 1 Quiz', 
              completed: completedQuizzes.includes(5),
              type: 'week1'
            }
          ],
          nextQuiz: !completedQuizzes.includes(5) ? 5 : null,
          totalHours: 12
        },
        {
          week: 2,
          title: `Week 2: Intermediate ${course.title} Concepts`,
          focus: 'Build on your strengths and learn intermediate concepts',
          description: 'Dive deeper into advanced topics and real-world applications',
          modules: [
            {
              name: 'Module 4: Advanced Features',
              topics: [
                'Advanced patterns',
                'Performance optimization',
                'Design patterns'
              ],
              duration: '4 hours'
            },
            {
              name: 'Module 5: Project Development',
              topics: [
                'Building applications',
                'Testing strategies',
                'Version control'
              ],
              duration: '5 hours'
            },
            {
              name: 'Module 6: Integration',
              topics: [
                'API integration',
                'Database connectivity',
                'Authentication'
              ],
              duration: '5 hours'
            }
          ],
          articles: generateArticlesForWeek(2, course.title),
          docs: generateDocsForWeek(2, course.title),
          quizzes: [
            { 
              number: 6, 
              title: 'Week 2 Quiz', 
              completed: completedQuizzes.includes(6),
              type: 'week2'
            }
          ],
          nextQuiz: completedQuizzes.includes(5) && !completedQuizzes.includes(6) ? 6 : null,
          totalHours: 14
        },
        {
          week: 3,
          title: `Week 3: Advanced ${course.title} & Final Exam`,
          focus: 'Master advanced concepts',
          description: 'Create a complete project to showcase your skills',
          modules: [
            {
              name: 'Module 7: Advanced Topics',
              topics: [
                'Complex system design',
                'Scalability',
                'Security'
              ],
              duration: '4 hours'
            },
            {
              name: 'Module 8: Portfolio Project',
              topics: [
                'Project planning',
                'Implementation',
                'Deployment'
              ],
              duration: '8 hours'
            },
            {
              name: 'Module 9: Final Polish',
              topics: [
                'Code optimization',
                'Documentation',
                'Presentation'
              ],
              duration: '4 hours'
            }
          ],
          articles: generateArticlesForWeek(3, course.title),
          docs: generateDocsForWeek(3, course.title),
          quizzes: [
            { 
              number: 7, 
              title: 'Week 3 Quiz', 
              completed: completedQuizzes.includes(7),
              type: 'week3'
            },
            { 
              number: 8, 
              title: 'Final Exam', 
              completed: completedQuizzes.includes(8),
              type: 'week3'
            }
          ],
          nextQuiz: completedQuizzes.includes(6) && !completedQuizzes.includes(7) ? 7 : 
                    completedQuizzes.includes(7) && !completedQuizzes.includes(8) ? 8 : null,
          totalHours: 16
        }
      ]
    };

    setLearningPath(path);
    setLoading(false);
  };

  const generateArticlesForWeek = (week, courseTitle) => {
    const sources = ['freeCodeCamp', 'MDN Web Docs', 'Dev.to', 'Medium'];
    
    return sources.map((source, index) => ({
      id: index + 1,
      title: `Complete Guide to Week ${week} - ${courseTitle}`,
      source: source,
      readTime: `${8 + index * 2} min`,
      url: `https://www.google.com/search?q=${encodeURIComponent(courseTitle + ' week ' + week + ' tutorial')}`
    }));
  };

  const generateDocsForWeek = (week, courseTitle) => {
    return [
      {
        id: 1,
        title: `Official Documentation - ${courseTitle}`,
        type: 'Official Docs',
        url: `https://www.google.com/search?q=${encodeURIComponent(courseTitle + ' official documentation')}`
      },
      {
        id: 2,
        title: `Week ${week} Cheat Sheet`,
        type: 'Cheat Sheet',
        url: `https://www.google.com/search?q=${encodeURIComponent(courseTitle + ' week ' + week + ' cheat sheet')}`
      },
      {
        id: 3,
        title: `Practice Exercises - Week ${week}`,
        type: 'Exercises',
        url: `https://www.google.com/search?q=${encodeURIComponent(courseTitle + ' practice exercises week ' + week)}`
      }
    ];
  };

  const handleStartQuiz = (quizNumber, quizType) => {
    console.log(`Starting quiz: ${quizNumber}, type: ${quizType}`);
    
    navigate('/quiz', {
      state: {
        course: { id: course.id, title: course.title },
        quizNumber: quizNumber,
        quizType: quizType,
        fromLearningPath: true
      }
    });
  };

  const toggleWeek = (week) => {
    setExpandedWeek(expandedWeek === week ? null : week);
  };

  const getWeekProgress = (week) => {
    const completedCount = week.quizzes.filter(q => q.completed).length;
    return (completedCount / week.quizzes.length) * 100;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your learning path...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="learning-path-container">
        <div className="path-header">
          <h1>
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
          </h1>
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            ← Dashboard
          </button>
        </div>

        <div className="course-info">
          <h2>{learningPath.courseName}</h2>
          <span className="level-badge">{learningPath.level} Level</span>
        </div>

        {learningPath.overallScore > 0 && (
          <div className="assessment-summary">
            <h3>Your Assessment Results</h3>
            <div className="score-display">
              <div className="score-circle-small">
                {Math.round(learningPath.overallScore)}%
              </div>
              <div className="strength-weakness">
                {learningPath.strengths.length > 0 && (
                  <div className="strengths">
                    <span>✨ Strengths:</span>
                    <p>{learningPath.strengths.join(', ')}</p>
                  </div>
                )}
                {learningPath.weaknesses.length > 0 && (
                  <div className="weaknesses">
                    <span>🎯 Focus areas:</span>
                    <p>{learningPath.weaknesses.join(', ')}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Find first available quiz */}
        {!review && learningPath.weeks.map(week => (
          week.nextQuiz && (
            <div key={week.week} className="next-quiz-indicator">
              <span className="next-label">Continue your journey:</span>
              <button 
                className="next-quiz-btn"
                onClick={() => {
                  const quiz = week.quizzes.find(q => q.number === week.nextQuiz);
                  handleStartQuiz(quiz.number, quiz.type);
                }}
              >
                {week.week === 1 ? 'Start Week 1 Quiz →' :
                 week.week === 2 ? 'Start Week 2 Quiz →' :
                 week.nextQuiz === 8 ? 'Start Final Exam →' :
                 'Start Week 3 Quiz →'}
              </button>
            </div>
          )
        ))}

        <div className="weeks-container">
          {learningPath.weeks.map((week, index) => {
            const progress = getWeekProgress(week);
            const isExpanded = expandedWeek === week.week;
            const allQuizzesCompleted = week.quizzes.every(q => q.completed);
            const weekVideos = videos[week.week] || [];
            
            return (
              <div key={index} className={`week-card ${allQuizzesCompleted ? 'completed' : ''}`}>
                <div 
                  className="week-header clickable" 
                  onClick={() => toggleWeek(week.week)}
                >
                  <div>
                    <h3>{week.title}</h3>
                    <p className="week-focus">{week.focus}</p>
                  </div>
                  <span className="expand-icon">{isExpanded ? '−' : '+'}</span>
                </div>
                
                <div className="week-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                  </div>
                  <span className="progress-text">
                    {Math.round(progress)}% Complete • {week.totalHours} hours
                    {allQuizzesCompleted && ' ✓ Week Complete'}
                  </span>
                </div>

                {isExpanded && (
                  <div className="week-details">
                    <p className="week-description">{week.description}</p>
                    
                    {/* Modules Section */}
                    <div className="modules-section">
                      <h4>📚 Learning Modules</h4>
                      {week.modules.map((module, idx) => (
                        <div key={idx} className="module-card">
                          <h5>{module.name}</h5>
                          <p className="module-duration">⏱️ {module.duration}</p>
                          <ul className="topic-list">
                            {module.topics.map((topic, tidx) => (
                              <li key={tidx}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Resources Grid */}
                    <div className="resources-section">
                      <h4>🔗 Learning Resources</h4>
                      
                      {/* Video Tutorials - Now with REAL YouTube videos */}
                      <div className="resource-group">
                        <h5>📺 Video Tutorials</h5>
                        <div className="resource-grid">
                          {weekVideos.length > 0 ? (
                            weekVideos.map(video => (
                              <a 
                                key={video.id} 
                                href={video.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="resource-card"
                              >
                                {video.thumbnail && (
                                  <img 
                                    src={video.thumbnail} 
                                    alt={video.title}
                                    className="video-thumbnail"
                                  />
                                )}
                                <span className="resource-icon">▶️</span>
                                <span className="resource-title">{video.title}</span>
                                <span className="resource-meta">{video.channel} • {video.duration}</span>
                              </a>
                            ))
                          ) : (
                            // Loading or fallback
                            <div className="loading-videos">
                              <p>Loading videos...</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Articles & Tutorials */}
                      <div className="resource-group">
                        <h5>📄 Articles & Tutorials</h5>
                        <div className="resource-grid">
                          {week.articles.map(article => (
                            <a 
                              key={article.id} 
                              href={article.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="resource-card"
                            >
                              <span className="resource-icon">📝</span>
                              <span className="resource-title">{article.title}</span>
                              <span className="resource-meta">{article.source} • {article.readTime}</span>
                            </a>
                          ))}
                        </div>
                      </div>

                      {/* Documentation & Practice */}
                      <div className="resource-group">
                        <h5>📑 Documentation & Practice</h5>
                        <div className="resource-grid">
                          {week.docs.map(doc => (
                            <a 
                              key={doc.id} 
                              href={doc.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="resource-card"
                            >
                              <span className="resource-icon">📚</span>
                              <span className="resource-title">{doc.title}</span>
                              <span className="resource-meta">{doc.type}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Quiz Section */}
                    <div className="week-quizzes">
                      <h4>📝 Week {week.week} Quizzes</h4>
                      <div className="quiz-list">
                        {week.quizzes.map((quiz, i) => (
                          <div key={i} className={`quiz-item ${quiz.completed ? 'completed' : ''}`}>
                            <span>{quiz.title}</span>
                            {quiz.completed ? (
                              <span className="quiz-completed">✓ Completed</span>
                            ) : (
                              <button 
                                className="quiz-start-btn"
                                onClick={() => handleStartQuiz(quiz.number, quiz.type)}
                                disabled={review}
                              >
                                Start Quiz →
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default LearningPathResult;