// src/pages/Admin/QuizManager.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/layout/Navbar';
import './Admin.css';

const QuizManager = () => {
  const { user, getToken } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async (courseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/quiz/course/${courseId}`);
      const data = await response.json();
      if (data.success) {
        setQuestions(data.data);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    fetchQuestions(course.id);
  };

  const handleDeleteQuestion = async (quizId, questionIndex) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      const token = getToken();
      
      // Find the quiz
      const quiz = questions.find(q => q._id === quizId);
      if (!quiz) return;

      // Remove the question
      const updatedQuestions = [...quiz.questions];
      updatedQuestions.splice(questionIndex, 1);

      // Update the quiz
      const response = await fetch(`http://localhost:5000/api/admin/quizzes/${quizId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: quiz.title,
          difficulty: quiz.difficulty,
          questions: updatedQuestions
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Question deleted successfully' });
        fetchQuestions(selectedCourse.id);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to delete question' });
      }
      } catch (error) {
      console.error('Error deleting question:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    }
  };

  const startEditing = (quizId, questionIndex, currentQuestion) => {
    setEditingQuestion({
      quizId,
      questionIndex,
      data: { ...currentQuestion, options: [...currentQuestion.options] }
    });
  };

  const handleEditChange = (field, value) => {
    setEditingQuestion(prev => ({
      ...prev,
      data: { ...prev.data, [field]: value }
    }));
  };

  const handleOptionChange = (index, value) => {
    setEditingQuestion(prev => {
      const newOptions = [...prev.data.options];
      newOptions[index] = value;
      return {
        ...prev,
        data: { ...prev.data, options: newOptions }
      };
    });
  };

  const saveEdit = async () => {
    try {
      const token = getToken();
      const quiz = questions.find(q => q._id === editingQuestion.quizId);
      if (!quiz) return;

      const updatedQuestions = [...quiz.questions];
      updatedQuestions[editingQuestion.questionIndex] = editingQuestion.data;

      const response = await fetch(`http://localhost:5000/api/admin/quizzes/${editingQuestion.quizId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: quiz.title,
          difficulty: quiz.difficulty,
          questions: updatedQuestions
        })
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Question updated successfully' });
        setEditingQuestion(null);
        fetchQuestions(selectedCourse.id);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to update question' });
      }
    } catch (error) {
      console.error('Error updating question:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="admin-loading">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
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
            <span className="admin-subtitle"> - Quiz Manager</span>
          </h1>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="quiz-manager-layout">
          {/* Course List */}
          <div className="course-sidebar">
            <h2>Courses</h2>
            <div className="course-list-admin">
              {courses.map(course => (
                <div
                  key={course.id}
                  className={`course-item-admin ${selectedCourse?.id === course.id ? 'active' : ''}`}
                  onClick={() => handleCourseSelect(course)}
                >
                  <span className="course-icon">{course.icon || '📚'}</span>
                  <span className="course-title">{course.title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Questions Display */}
          <div className="question-main">
            {selectedCourse ? (
              <>
                <h2>{selectedCourse.title} - Quizzes ({questions.length})</h2>
                
                <div className="questions-list">
                  {questions.length > 0 ? (
                    questions.map((quiz, quizIndex) => (
                      <div key={quiz._id} className="quiz-section">
                        <h3>Quiz {quiz.quizNumber}: {quiz.title} 
                          <span className={`difficulty ${quiz.difficulty.toLowerCase()}`}>
                            {quiz.difficulty}
                          </span>
                        </h3>
                        {quiz.questions.map((q, qIndex) => {
                          const isEditing = editingQuestion?.quizId === quiz._id && editingQuestion?.questionIndex === qIndex;
                          
                          return (
                          <div key={qIndex} className="question-card">
                            {isEditing ? (
                              <div className="edit-question-form">
                                <h4 style={{color: '#B8860B', marginBottom: '15px'}}>Edit Question {qIndex + 1}</h4>
                                <input 
                                  className="search-input" 
                                  style={{width: '100%', marginBottom: '15px'}}
                                  value={editingQuestion.data.question}
                                  onChange={(e) => handleEditChange('question', e.target.value)}
                                  placeholder="Question Text"
                                />
                                
                                <h5 style={{color: '#fff', marginBottom: '10px', fontSize: '14px'}}>Options (Select correct answer)</h5>
                                {editingQuestion.data.options.map((opt, optIndex) => (
                                  <div key={optIndex} style={{display: 'flex', alignItems: 'center', marginBottom: '10px', gap: '10px'}}>
                                    <input 
                                      type="radio" 
                                      name={`correctOption_${quiz._id}_${qIndex}`}
                                      checked={editingQuestion.data.correct === optIndex}
                                      onChange={() => handleEditChange('correct', optIndex)}
                                      style={{accentColor: '#B8860B', transform: 'scale(1.2)'}}
                                    />
                                    <span style={{color: '#B8860B', fontWeight: 'bold'}}>{String.fromCharCode(65 + optIndex)}</span>
                                    <input 
                                      className="search-input"
                                      style={{flex: 1}}
                                      value={opt}
                                      onChange={(e) => handleOptionChange(optIndex, e.target.value)}
                                      placeholder={`Option ${optIndex + 1}`}
                                    />
                                  </div>
                                ))}
                                
                                <h5 style={{color: '#fff', margin: '15px 0 10px 0', fontSize: '14px'}}>Explanation</h5>
                                <input 
                                  className="search-input" 
                                  style={{width: '100%', marginBottom: '20px'}}
                                  value={editingQuestion.data.explanation || ''}
                                  onChange={(e) => handleEditChange('explanation', e.target.value)}
                                  placeholder="Explanation for the correct answer"
                                />
                                
                                <div className="question-actions" style={{justifyContent: 'flex-end'}}>
                                  <button onClick={() => setEditingQuestion(null)} className="delete-btn small" style={{marginRight: '10px'}}>Cancel</button>
                                  <button onClick={saveEdit} className="edit-btn small" style={{background: '#B8860B', color: '#000'}}>Save Changes</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="question-header">
                                  <h4>Q{qIndex + 1}: {q.question}</h4>
                                  <div className="question-actions">
                                    <button
                                      onClick={() => startEditing(quiz._id, qIndex, q)}
                                      className="edit-btn small"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteQuestion(quiz._id, qIndex)}
                                      className="delete-btn small"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                                <div className="options-list">
                                  {q.options.map((opt, optIndex) => (
                                    <div key={optIndex} className={`option-item ${optIndex === q.correct ? 'correct' : ''}`}>
                                      <span className="option-letter">{String.fromCharCode(65 + optIndex)}</span>
                                      <span>{opt}</span>
                                      {optIndex === q.correct && <span className="correct-badge">✓ Correct</span>}
                                    </div>
                                  ))}
                                </div>
                                {q.explanation && (
                                  <div className="explanation">
                                    <strong>Explanation:</strong> {q.explanation}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )})}
                      </div>
                    ))
                  ) : (
                    <div className="no-questions">
                      <p>No quizzes yet for this course.</p>
                      <p>Go to Course Details to add quizzes.</p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="select-course-message">
                <p>Select a course to view its quiz questions</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default QuizManager;