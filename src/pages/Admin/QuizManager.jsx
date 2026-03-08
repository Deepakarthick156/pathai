import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './Admin.css';

const QuizManager = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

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
      const response = await fetch(`http://localhost:5000/api/quiz/${courseId}`);
      const data = await response.json();
      if (data.success) {
        setQuestions(data.data.questions || []);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    fetchQuestions(course.id);
  };

  const handleDeleteQuestion = async (index) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      const updatedQuestions = questions.filter((_, i) => i !== index);
      
      const response = await fetch(`http://localhost:5000/api/admin/quiz/${selectedCourse.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'user-email': user?.email
        },
        body: JSON.stringify({ questions: updatedQuestions })
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Question deleted successfully' });
        setQuestions(updatedQuestions);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to delete question' });
      }
    } catch (error) {
      console.error('Error deleting question:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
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
              <h2>{selectedCourse.title} - Questions ({questions.length})</h2>
              
              <div className="questions-list">
                {questions.length > 0 ? (
                  questions.map((q, index) => (
                    <div key={index} className="question-card">
                      <div className="question-header">
                        <h3>Q{index + 1}: {q.question}</h3>
                        <button
                          onClick={() => handleDeleteQuestion(index)}
                          className="delete-btn small"
                        >
                          Delete
                        </button>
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
                    </div>
                  ))
                ) : (
                  <div className="no-questions">
                    <p>No questions yet for this course.</p>
                    <p>Questions are auto-generated when you create a course.</p>
                  </div>
                )}
              </div>

              <div className="quiz-info">
                <p>✨ Questions are auto-generated when you create a course.</p>
                <p>📝 Total questions: {questions.length}/5</p>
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
  );
};

export default QuizManager;