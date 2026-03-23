// src/pages/Admin/CourseDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/layout/Navbar';
import CreateQuiz from './CreateQuiz';
import './CourseDetails.css';

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [viewMode, setViewMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [cacheBuster, setCacheBuster] = useState(Date.now());
  const [viewLoading, setViewLoading] = useState(false);

  useEffect(() => {
    console.log('📋 CourseDetails loaded for course ID:', courseId);
    fetchCourseDetails();
    fetchQuizzes();
  }, [courseId, refresh, cacheBuster]);

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/courses/${courseId}?_=${Date.now()}`);
      const data = await response.json();
      console.log('📥 Course details:', data);
      if (data.success) {
        setCourse(data.data);
      } else {
        setError('Course not found');
      }
    } catch (error) {
      console.error('❌ Error fetching course:', error);
      setError('Failed to fetch course details');
    }
  };

  const fetchQuizzes = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/quiz/course/${courseId}?_=${Date.now()}`);
      const data = await response.json();
      console.log('📥 Quizzes fetched:', data);
      if (data.success) {
        setQuizzes(data.data);
      }
    } catch (error) {
      console.error('❌ Error fetching quizzes:', error);
      setError('Failed to fetch quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;

    try {
      const token = getToken();
      const response = await fetch(`http://localhost:5000/api/admin/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Quiz deleted successfully');
        setRefresh(!refresh);
        setCacheBuster(Date.now());
      } else {
        alert('❌ Failed to delete quiz');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert('Error deleting quiz');
    }
  };

  // ============ FIXED VIEW QUIZ FUNCTION ============
  const handleViewQuiz = async (quiz) => {
    try {
      setViewLoading(true);
      console.log('📋 Viewing quiz:', quiz);
      
      // Check if quiz has valid ID
      if (!quiz?._id) {
        alert('❌ Quiz ID is missing. Please check the quiz data.');
        return;
      }

      const token = getToken();
      
      // FIXED: Use the correct API endpoint with /admin/ prefix
      const response = await fetch(`http://localhost:5000/api/admin/quizzes/${quiz._id}?_=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cache-Control': 'no-cache'
        }
      });

      const data = await response.json();
      console.log('📥 Quiz details fetched:', data);
      
      if (data.success) {
        setSelectedQuiz(data.data);
        setViewMode(true);
      } else {
        alert(`❌ Failed to load quiz: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('❌ Error fetching quiz:', error);
      alert('❌ Error loading quiz. Please check console for details.');
    } finally {
      setViewLoading(false);
    }
  };
  // =================================================

  const handleEditQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setEditMode(true);
  };

  const handleCloseModals = () => {
    setShowCreateModal(false);
    setViewMode(false);
    setEditMode(false);
    setSelectedQuiz(null);
    setCacheBuster(Date.now());
  };

  const handleQuizCreated = () => {
    console.log('✅ Quiz created, refreshing list...');
    setRefresh(!refresh);
    setCacheBuster(Date.now());
    setShowCreateModal(false);
  };

  const handleQuizUpdated = () => {
    console.log('✅ Quiz updated, refreshing list...');
    setRefresh(!refresh);
    setCacheBuster(Date.now());
    setEditMode(false);
    setSelectedQuiz(null);
  };

  const existingQuizNumbers = quizzes.map(q => q.quizNumber);
  const nextQuizNumber = [1, 2, 3, 4, 5, 6, 7, 8].find(num => !existingQuizNumbers.includes(num));

  // Get quiz type icon
  const getQuizTypeIcon = (quiz) => {
    if (quiz.quizNumber === 8) return '🏆';
    switch(quiz.quizType) {
      case 'assessment': return '📊';
      case 'week1': return '📘';
      case 'week2': return '📗';
      case 'week3': return '📕';
      default: return '📝';
    }
  };

  // Get quiz type color
  const getQuizTypeColor = (quiz) => {
    if (quiz.quizNumber === 8) return '#B8860B';
    switch(quiz.quizType) {
      case 'assessment': return '#B8860B';
      case 'week1': return '#4caf50';
      case 'week2': return '#2196f3';
      case 'week3': return '#9c27b0';
      default: return '#888';
    }
  };

  // Get quiz description
  const getQuizDescription = (quizNumber) => {
    if (quizNumber <= 4) return 'Assessment Quiz (5 questions)';
    if (quizNumber === 5) return 'Week 1 Completion Quiz (5 questions)';
    if (quizNumber === 6) return 'Week 2 Completion Quiz (10 questions)';
    if (quizNumber === 7) return 'Week 3 Progress Quiz (15 questions)';
    if (quizNumber === 8) return 'FINAL EXAM (20 questions)';
    return '';
  };

  // Get question count
  const getQuestionCount = (quizNumber) => {
    if (quizNumber <= 4) return 5;
    if (quizNumber === 5) return 5;
    if (quizNumber === 6) return 10;
    if (quizNumber === 7) return 15;
    if (quizNumber === 8) return 20;
    return 5;
  };

  // Get passing score
  const getPassingScore = (quizNumber) => {
    if (quizNumber <= 4) return 60;
    if (quizNumber === 5) return 60;
    if (quizNumber === 6) return 65;
    if (quizNumber === 7) return 65;
    if (quizNumber === 8) return 70;
    return 60;
  };

  // Get time limit in minutes
  const getTimeLimit = (quizNumber) => {
    if (quizNumber <= 4) return 5;
    if (quizNumber === 5) return 5;
    if (quizNumber === 6) return 10;
    if (quizNumber === 7) return 15;
    if (quizNumber === 8) return 20;
    return 5;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="admin-loading">
          <div className="loading-spinner"></div>
          <p>Loading course details...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/admin/courses')} className="back-btn">
            ← Back to Courses
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="course-details-container">
        {/* Header */}
        <div className="details-header">
          <h1>
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
            <span className="details-subtitle"> - Course Details</span>
          </h1>
          <button onClick={() => navigate('/admin/courses')} className="back-btn">
            ← Back to Courses
          </button>
        </div>

        {/* Course Info Card */}
        <div className="course-info-card">
          <div className="course-icon-large">{course?.icon || '📚'}</div>
          <div className="course-info-content">
            <h2>{course?.title}</h2>
            <p className="course-description">{course?.description}</p>
            <div className="course-meta">
              <span className="meta-item">📁 {course?.category}</span>
              <span className="meta-item">📊 {course?.level}</span>
              <span className="meta-item">⏱️ {course?.duration}</span>
            </div>
          </div>
        </div>

        {/* Quiz Structure Guide */}
        <div className="quiz-structure-guide">
          <h3>📋 Quiz Structure</h3>
          <div className="guide-grid">
            <div className="guide-item assessment">
              <span className="guide-badge">📊 Quizzes 1-4</span>
              <span className="guide-desc">Assessment · 5 questions each · 60% to pass</span>
            </div>
            <div className="guide-item week1">
              <span className="guide-badge">📘 Quiz 5</span>
              <span className="guide-desc">Week 1 · 5 questions · 60% to pass</span>
            </div>
            <div className="guide-item week2">
              <span className="guide-badge">📗 Quiz 6</span>
              <span className="guide-desc">Week 2 · 10 questions · 65% to pass</span>
            </div>
            <div className="guide-item week3">
              <span className="guide-badge">📕 Quiz 7</span>
              <span className="guide-desc">Week 3 · 15 questions · 65% to pass</span>
            </div>
            <div className="guide-item final">
              <span className="guide-badge">🏆 Quiz 8</span>
              <span className="guide-desc">FINAL EXAM · 20 questions · 70% to pass</span>
            </div>
          </div>
        </div>

        {/* Quizzes Section */}
        <div className="quizzes-section">
          <div className="section-header">
            <h2>Quizzes ({quizzes.length}/8)</h2>
            {nextQuizNumber && (
              <button 
                onClick={() => {
                  console.log('➕ Add Quiz button clicked for quiz:', nextQuizNumber);
                  setShowCreateModal(true);
                }}
                className="add-quiz-btn"
              >
                + Add Quiz {nextQuizNumber} 
                {nextQuizNumber === 8 ? ' (Final Exam - 20 Q)' : 
                 nextQuizNumber === 7 ? ' (15 Q)' :
                 nextQuizNumber === 6 ? ' (10 Q)' : ' (5 Q)'}
              </button>
            )}
          </div>

          {quizzes.length === 0 ? (
            <div className="no-quizzes">
              <p>No quizzes created yet. Click "Add Quiz 1" to create your first quiz.</p>
              <p className="quiz-guide">
                📝 Quizzes 1-4: Assessment (5 questions each)<br/>
                📝 Quiz 5: Week 1 Completion (5 questions)<br/>
                📝 Quiz 6: Week 2 Completion (10 questions)<br/>
                📝 Quiz 7: Week 3 Progress (15 questions)<br/>
                🏆 Quiz 8: FINAL EXAM (20 questions)
              </p>
            </div>
          ) : (
            <div className="quizzes-grid">
              {quizzes
                .sort((a, b) => a.quizNumber - b.quizNumber)
                .map((quiz) => (
                <div key={quiz._id} className={`quiz-card ${quiz.quizNumber === 8 ? 'final-exam' : ''}`}>
                  <div className="quiz-header">
                    <div className="quiz-title-section">
                      <h3>Quiz {quiz.quizNumber}: {quiz.title}</h3>
                      {quiz.quizNumber === 8 && (
                        <span className="final-badge">🏆 FINAL EXAM</span>
                      )}
                    </div>
                    <div className="quiz-badges">
                      <span className={`difficulty ${quiz.difficulty?.toLowerCase()}`}>
                        {quiz.difficulty}
                      </span>
                      <span 
                        className="quiz-type" 
                        style={{ 
                          backgroundColor: `${getQuizTypeColor(quiz)}20`,
                          borderColor: getQuizTypeColor(quiz),
                          color: getQuizTypeColor(quiz)
                        }}
                      >
                        {getQuizTypeIcon(quiz)} {
                          quiz.quizNumber === 8 ? 'FINAL' :
                          quiz.quizType === 'assessment' ? 'ASSESSMENT' :
                          quiz.quizType === 'week1' ? 'WEEK 1' :
                          quiz.quizType === 'week2' ? 'WEEK 2' : 'WEEK 3'
                        }
                      </span>
                    </div>
                  </div>
                  
                  <div className="quiz-stats">
                    <span className="quiz-questions">
                      📝 {quiz.questionCount || getQuestionCount(quiz.quizNumber)} Questions
                    </span>
                    <span className="quiz-passing">
                      🎯 Pass: {quiz.passingScore || getPassingScore(quiz.quizNumber)}%
                    </span>
                    <span className="quiz-time">
                      ⏱️ {Math.floor((quiz.timeLimit || getTimeLimit(quiz.quizNumber) * 60)/60)} min
                    </span>
                  </div>

                  <div className="quiz-description">
                    {getQuizDescription(quiz.quizNumber)}
                  </div>
                  
                  {/* Question Preview */}
                  <div className="quiz-questions-preview">
                    <h4>Questions Preview:</h4>
                    {quiz.questions?.slice(0, 3).map((q, index) => (
                      <div key={index} className="preview-question">
                        <span className="q-num">{index + 1}.</span>
                        <span className="q-text">{q.question.substring(0, 40)}...</span>
                      </div>
                    ))}
                    {quiz.questions?.length > 3 && (
                      <div className="more-questions">
                        +{quiz.questions.length - 3} more questions
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="quiz-actions">
                    <button 
                      onClick={() => handleViewQuiz(quiz)}
                      className="view-quiz-btn"
                      title="View Questions"
                      disabled={viewLoading}
                    >
                      👁️ View
                    </button>
                    <button 
                      onClick={() => handleEditQuiz(quiz)}
                      className="edit-quiz-btn"
                      title="Edit Quiz"
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteQuiz(quiz._id)}
                      className="delete-quiz-btn"
                      title="Delete Quiz"
                    >
                      🗑️ Delete
                    </button>
                  </div>

                  {quiz.quizNumber === 8 && (
                    <div className="final-exam-footer">
                      ⚠️ Final Exam · 20 questions · 70% to pass · 20 minutes
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create Quiz Modal */}
        {showCreateModal && nextQuizNumber && course && (
          <div className="modal-overlay" onClick={handleCloseModals}>
            <div className="modal-content create-quiz-modal" onClick={e => e.stopPropagation()}>
              <button onClick={handleCloseModals} className="close-btn">✕</button>
              <CreateQuiz
                course={course}
                quizNumber={nextQuizNumber}
                onQuizCreated={handleQuizCreated}
                onClose={handleCloseModals}
              />
            </div>
          </div>
        )}

        {/* View Quiz Modal - FIXED with proper loading state */}
        {viewMode && selectedQuiz && (
          <div className="modal-overlay" onClick={handleCloseModals}>
            <div className="modal-content view-quiz-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  {selectedQuiz.title}
                  {selectedQuiz.quizNumber === 8 && (
                    <span className="final-badge-large">🏆 FINAL EXAM</span>
                  )}
                </h2>
                <button onClick={handleCloseModals} className="close-btn">✕</button>
              </div>
              <div className="quiz-info">
                <span className={`difficulty ${selectedQuiz.difficulty?.toLowerCase()}`}>
                  {selectedQuiz.difficulty}
                </span>
                <span className="quiz-number">
                  Quiz {selectedQuiz.quizNumber} of 8
                  {selectedQuiz.quizNumber === 8 && ' - Final Exam'}
                </span>
                <span className="quiz-meta-info">
                  {selectedQuiz.questionCount || getQuestionCount(selectedQuiz.quizNumber)} Questions | 
                  Pass: {selectedQuiz.passingScore || getPassingScore(selectedQuiz.quizNumber)}% | 
                  Time: {Math.floor((selectedQuiz.timeLimit || getTimeLimit(selectedQuiz.quizNumber) * 60)/60)} min
                </span>
              </div>
              
              {viewLoading ? (
                <div className="view-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading quiz questions...</p>
                </div>
              ) : (
                <div className="questions-list">
                  {selectedQuiz.questions?.map((q, index) => (
                    <div key={index} className="view-question-card">
                      <h4>Question {index + 1}</h4>
                      <p className="question-text">{q.question}</p>
                      {q.topic && (
                        <span className="question-topic">📚 Topic: {q.topic}</span>
                      )}
                      <div className="options-list">
                        {q.options.map((opt, optIndex) => (
                          <div 
                            key={optIndex} 
                            className={`option-item ${optIndex === q.correct ? 'correct' : ''}`}
                          >
                            <span className="option-letter">
                              {String.fromCharCode(65 + optIndex)}
                            </span>
                            <span className="option-text">{opt}</span>
                            {optIndex === q.correct && (
                              <span className="correct-badge">✓ Correct</span>
                            )}
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <div className="explanation">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              <div className="modal-actions">
                <button onClick={handleCloseModals} className="close-modal-btn">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Quiz Modal */}
        {editMode && selectedQuiz && (
          <CreateQuiz
            course={course}
            quizNumber={selectedQuiz.quizNumber}
            editQuiz={selectedQuiz}
            onQuizUpdated={handleQuizUpdated}
            onClose={handleCloseModals}
          />
        )}
      </div>
    </>
  );
};

export default CourseDetails;