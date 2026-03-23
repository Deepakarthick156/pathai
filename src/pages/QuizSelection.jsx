// src/pages/QuizSelection.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './QuizSelection.css';

const QuizSelection = () => {
  const navigate = useNavigate();
  const { user, getToken } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState({});

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchQuizzes(selectedCourse.id);
      fetchUserProgress(selectedCourse.id);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(data.data);
        if (data.data.length > 0) {
          setSelectedCourse(data.data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizzes = async (courseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/quiz/course/${courseId}`);
      const data = await response.json();
      if (data.success) {
        setQuizzes(data.data.sort((a, b) => a.quizNumber - b.quizNumber));
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    }
  };

  const fetchUserProgress = async (courseId) => {
    try {
      const token = getToken();
      const response = await fetch(`http://localhost:5000/api/quiz/progress/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        const progressMap = {};
        data.data.completedQuizzes?.forEach(q => {
          progressMap[q.quizNumber] = q;
        });
        setUserProgress(progressMap);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const handleTakeQuiz = (quiz) => {
    navigate('/quiz', {
      state: {
        course: selectedCourse,
        specificQuiz: quiz,
        quizType: quiz.quizType,
        quizNumber: quiz.quizNumber
      }
    });
  };

  const isQuizLocked = (quizNumber) => {
    // Assessment quizzes (1-4) are always available
    if (quizNumber <= 4) return false;
    
    // Week 1 quiz (5) unlocks after all assessments are passed
    if (quizNumber === 5) {
      const assessmentsPassed = [1,2,3,4].every(num => 
        userProgress[num]?.passed
      );
      return !assessmentsPassed;
    }
    
    // Week 2 quiz (6) unlocks after Week 1 is passed
    if (quizNumber === 6) {
      return !userProgress[5]?.passed;
    }
    
    // Week 3 quiz (7) unlocks after Week 2 is passed
    if (quizNumber === 7) {
      return !userProgress[6]?.passed;
    }
    
    // Final exam (8) unlocks after Week 3 is passed
    if (quizNumber === 8) {
      return !userProgress[7]?.passed;
    }
    
    return false;
  };

  const getQuizStatus = (quiz) => {
    if (userProgress[quiz.quizNumber]?.passed) {
      return { status: 'passed', text: 'PASSED', score: userProgress[quiz.quizNumber].score };
    }
    if (userProgress[quiz.quizNumber]) {
      return { status: 'failed', text: 'FAILED', score: userProgress[quiz.quizNumber].score };
    }
    if (isQuizLocked(quiz.quizNumber)) {
      return { status: 'locked', text: 'LOCKED' };
    }
    return { status: 'available', text: 'AVAILABLE' };
  };

  const getQuizTypeIcon = (quizNumber) => {
    if (quizNumber <= 4) return '📊';
    if (quizNumber === 5) return '📘';
    if (quizNumber === 6) return '📗';
    if (quizNumber === 7) return '📕';
    return '🏆';
  };

  const getQuizTypeName = (quizNumber) => {
    if (quizNumber <= 4) return 'Assessment';
    if (quizNumber === 5) return 'Week 1';
    if (quizNumber === 6) return 'Week 2';
    if (quizNumber === 7) return 'Week 3';
    return 'Final Exam';
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading quizzes...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="quiz-selection-container">
        <h1>📋 Quiz Selection</h1>
        
        {/* Course Selector */}
        <div className="course-selector">
          <label>Select Course:</label>
          <select 
            value={selectedCourse?.id || ''} 
            onChange={(e) => {
              const course = courses.find(c => c.id === parseInt(e.target.value));
              setSelectedCourse(course);
            }}
          >
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        {selectedCourse && (
          <div className="quizzes-container">
            {/* Assessment Quizzes (1-4) */}
            <div className="quiz-section">
              <h2>📊 Assessment Phase</h2>
              <div className="quizzes-grid">
                {quizzes.filter(q => q.quizNumber <= 4).map(quiz => {
                  const status = getQuizStatus(quiz);
                  return (
                    <div key={quiz._id} className={`quiz-card ${status.status}`}>
                      <div className="quiz-header">
                        <span className="quiz-icon">📊</span>
                        <h3>Quiz {quiz.quizNumber}</h3>
                        <span className={`status-badge ${status.status}`}>
                          {status.status === 'passed' ? '✅' : 
                           status.status === 'failed' ? '❌' :
                           status.status === 'locked' ? '🔒' : '📝'}
                          {status.text}
                        </span>
                      </div>
                      <h4>{quiz.title}</h4>
                      <p>📝 {quiz.questions.length} questions</p>
                      <p>🎯 Pass: {quiz.passingScore}%</p>
                      {status.score && <p className="user-score">Your score: {Math.round(status.score)}%</p>}
                      <button 
                        className={`take-quiz-btn ${status.status}`}
                        onClick={() => handleTakeQuiz(quiz)}
                        disabled={status.status === 'locked'}
                      >
                        {status.status === 'locked' ? 'Locked' : 'Take Quiz'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weekly Quizzes (5-7) */}
            <div className="quiz-section">
              <h2>📚 Weekly Quizzes</h2>
              <div className="quizzes-grid">
                {quizzes.filter(q => q.quizNumber >= 5 && q.quizNumber <= 7).map(quiz => {
                  const status = getQuizStatus(quiz);
                  const icon = getQuizTypeIcon(quiz.quizNumber);
                  const typeName = getQuizTypeName(quiz.quizNumber);
                  return (
                    <div key={quiz._id} className={`quiz-card ${status.status}`}>
                      <div className="quiz-header">
                        <span className="quiz-icon">{icon}</span>
                        <h3>{typeName}</h3>
                        <span className={`status-badge ${status.status}`}>
                          {status.status === 'passed' ? '✅' : 
                           status.status === 'failed' ? '❌' :
                           status.status === 'locked' ? '🔒' : '📝'}
                          {status.text}
                        </span>
                      </div>
                      <h4>{quiz.title}</h4>
                      <p>📝 {quiz.questions.length} questions</p>
                      <p>🎯 Pass: {quiz.passingScore}%</p>
                      {status.score && <p className="user-score">Your score: {Math.round(status.score)}%</p>}
                      {status.status === 'locked' && (
                        <p className="lock-reason">
                          {quiz.quizNumber === 5 ? 'Complete all assessments first' :
                           quiz.quizNumber === 6 ? 'Pass Week 1 quiz first' :
                           'Pass Week 2 quiz first'}
                        </p>
                      )}
                      <button 
                        className={`take-quiz-btn ${status.status}`}
                        onClick={() => handleTakeQuiz(quiz)}
                        disabled={status.status === 'locked'}
                      >
                        {status.status === 'locked' ? 'Locked' : 'Take Quiz'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Final Exam */}
            <div className="quiz-section">
              <h2>🏆 Final Exam</h2>
              <div className="quizzes-grid">
                {quizzes.filter(q => q.quizNumber === 8).map(quiz => {
                  const status = getQuizStatus(quiz);
                  return (
                    <div key={quiz._id} className={`quiz-card final-exam ${status.status}`}>
                      <div className="quiz-header">
                        <span className="quiz-icon">🏆</span>
                        <h3>Final Exam</h3>
                        <span className={`status-badge ${status.status}`}>
                          {status.status === 'passed' ? '✅' : 
                           status.status === 'failed' ? '❌' :
                           status.status === 'locked' ? '🔒' : '📝'}
                          {status.text}
                        </span>
                      </div>
                      <h4>{quiz.title}</h4>
                      <p>📝 {quiz.questions.length} questions</p>
                      <p>🎯 Pass: {quiz.passingScore}%</p>
                      {status.score && <p className="user-score">Your score: {Math.round(status.score)}%</p>}
                      {status.status === 'locked' && (
                        <p className="lock-reason">Complete all weekly quizzes first</p>
                      )}
                      <button 
                        className={`take-quiz-btn ${status.status}`}
                        onClick={() => handleTakeQuiz(quiz)}
                        disabled={status.status === 'locked'}
                      >
                        {status.status === 'locked' ? 'Locked' : 'Take Final Exam'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default QuizSelection;