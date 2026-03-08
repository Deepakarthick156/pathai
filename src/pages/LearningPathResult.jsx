import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { generateLearningPath } from '../services/aiServices';
import VideoSuggestions from '../components/learning/VideoSuggestions';
import './LearningPathResult.css';

const LearningPathResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { courseName, score, totalQuestions, quizResults } = location.state || {};
  
  const [learningPath, setLearningPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!courseName) {
      console.error('No course name provided');
      navigate('/home');
      return;
    }

    const generatePath = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🎯 Generating learning path for:', { 
          courseName, 
          score, 
          totalQuestions,
          percentage: Math.round((score / totalQuestions) * 100) + '%'
        });
        
        const path = await generateLearningPath(courseName, score, totalQuestions);
        
        if (!path) {
          throw new Error('No learning path generated');
        }
        
        console.log('✅ Learning path generated:', path.title);
        setLearningPath(path);
      } catch (err) {
        console.error('❌ Error in learning path generation:', err);
        setError(err.message || 'Failed to generate learning path. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    generatePath();
  }, [courseName, score, totalQuestions, navigate]);

  const getLevelFromScore = () => {
    const percentage = (score / totalQuestions) * 100;
    if (percentage >= 80) return 'advanced';
    if (percentage >= 50) return 'intermediate';
    return 'beginner';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">AI is crafting your personalized learning path...</p>
        <p className="loading-subtext">This may take a few seconds</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Oops! Something went wrong</h2>
        <p>{error}</p>
        <div className="error-details">
          <p>Don't worry! Here's a recommended path to get started:</p>
        </div>
        <button onClick={() => navigate('/home')} className="primary-btn">
          Back to Home
        </button>
      </div>
    );
  }

  const level = getLevelFromScore();
  const percentage = Math.round((score / totalQuestions) * 100);

  return (
    <div className="learning-path-container">
      {/* Header */}
      <div className="path-header">
        <h1 className="path-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
        </h1>
        <p className="path-subtitle">Your Personalized Learning Journey</p>
      </div>

      {/* Score Summary Card */}
      <div className="score-summary-card">
        <div className="score-left">
          <h2>Quiz Performance</h2>
          <div className="score-display">
            <span className="score-number">{score}</span>
            <span className="score-total">/{totalQuestions}</span>
          </div>
          <p className="score-percentage">{percentage}% Correct</p>
        </div>
        <div className="score-right">
          <div className="level-badge">
            <span className="level-icon">
              {level === 'beginner' && '🌱'}
              {level === 'intermediate' && '🚀'}
              {level === 'advanced' && '⚡'}
            </span>
            <span className="level-text">
              {level.charAt(0).toUpperCase() + level.slice(1)} Level
            </span>
          </div>
          <p className="level-description">
            {level === 'beginner' && 'Starting your journey! These fundamentals will build a strong foundation.'}
            {level === 'intermediate' && 'Good progress! Time to level up with advanced concepts.'}
            {level === 'advanced' && 'Excellent! Master these expert-level topics.'}
          </p>
        </div>
      </div>

      {/* Learning Path */}
      {learningPath && (
        <>
          <div className="path-section">
            <h2 className="section-title">{learningPath.title}</h2>
            <p className="section-description">{learningPath.description}</p>
            
            <div className="path-meta">
              <span className="meta-item">⏱️ {learningPath.estimatedTime || 'Flexible'}</span>
              <span className="meta-item">📚 {learningPath.modules?.length || 0} Modules</span>
              <span className="meta-item">🎯 {learningPath.projects?.length || 0} Projects</span>
            </div>

            {/* Skills */}
            {learningPath.skills && learningPath.skills.length > 0 && (
              <div className="skills-section">
                <h3>Skills You'll Learn</h3>
                <div className="skills-grid">
                  {learningPath.skills.map((skill, index) => (
                    <span key={index} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Modules */}
            <div className="modules-section">
              <h3>Learning Modules</h3>
              <div className="modules-list">
                {learningPath.modules?.map((module, index) => (
                  <div key={index} className="module-item">
                    <div 
                      className="module-header"
                      onClick={() => setExpandedModule(expandedModule === index ? null : index)}
                    >
                      <div className="module-title">
                        <span className="module-number">{(index + 1).toString().padStart(2, '0')}</span>
                        <h4>{module.name}</h4>
                      </div>
                      <div className="module-meta">
                        <span className="module-duration">{module.duration}</span>
                        <span className="expand-icon">
                          {expandedModule === index ? '−' : '+'}
                        </span>
                      </div>
                    </div>
                    
                    {expandedModule === index && (
                      <div className="module-content">
                        <div className="topics-list">
                          <h5>Topics Covered:</h5>
                          <ul>
                            {module.topics?.map((topic, i) => (
                              <li key={i}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                        
                        {module.resources && module.resources.length > 0 && (
                          <div className="resources-list">
                            <h5>Resources:</h5>
                            <ul>
                              {module.resources.map((resource, i) => (
                                <li key={i}>{resource}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Projects */}
            {learningPath.projects && learningPath.projects.length > 0 && (
              <div className="projects-section">
                <h3>Hands-on Projects</h3>
                <div className="projects-grid">
                  {learningPath.projects.map((project, index) => (
                    <div key={index} className="project-card">
                      <div className="project-icon">⚡</div>
                      <h4>{project.name}</h4>
                      <p>{project.description}</p>
                      <span className="project-difficulty">{project.difficulty}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Next Level */}
            {learningPath.nextLevel && (
              <div className="next-level-section">
                <h3>What's Next?</h3>
                <p>After completing this path, you'll be ready for:</p>
                <div className="next-level-card">
                  <span className="next-level-arrow">→</span>
                  <span className="next-level-name">{learningPath.nextLevel}</span>
                </div>
              </div>
            )}
          </div>

          {/* YouTube Video Suggestions */}
          <VideoSuggestions 
            courseName={courseName}
            level={level}
            topic={learningPath.modules?.[0]?.name || ''}
          />
        </>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        <button onClick={() => navigate('/quiz', { state: { selectedCourse: { title: courseName } } })} className="secondary-btn">
          ← Retake Quiz
        </button>
        <button onClick={() => navigate('/home')} className="primary-btn">
          Browse More Courses →
        </button>
      </div>
    </div>
  );
};

export default LearningPathResult;