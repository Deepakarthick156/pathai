// src/pages/LearningProgress.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './LearningProgress.css';

const LearningProgress = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { courseId, courseName, progress } = location.state || {};

  const [courseProgress, setCourseProgress] = useState(progress);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(1);

  useEffect(() => {
    if (!courseId) {
      navigate('/dashboard');
      return;
    }
    fetchCourseProgress();
  }, [courseId]);

  const fetchCourseProgress = async () => {
    try {
      const token = getToken();
      const response = await fetch(`http://localhost:5000/api/enrollment/course/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setCourseProgress(data.data);
        
        // Find the first available or in-progress week
        const availableWeek = data.data.modules?.findIndex(
          week => week.status === 'available' || week.status === 'in-progress'
        );
        if (availableWeek !== -1) {
          setSelectedWeek(availableWeek + 1);
        }
      }
    } catch (error) {
      console.error('Error fetching course progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTakeQuiz = (quizNumber, quizType) => {
    navigate('/quiz', {
      state: {
        course: {
          id: courseId,
          title: courseName
        },
        quizNumber,
        quizType,
        fromLearningPath: true
      }
    });
  };

  const getQuizStatus = (quizNumber) => {
    if (!courseProgress?.quizScores) return 'locked';
    
    const quizCompleted = courseProgress.quizScores.some(q => 
      q.quizTitle?.includes(`Quiz ${quizNumber}`)
    );
    
    if (quizCompleted) return 'completed';
    
    // Check if previous quiz is completed
    if (quizNumber > 1) {
      const prevCompleted = courseProgress.quizScores.some(q => 
        q.quizTitle?.includes(`Quiz ${quizNumber - 1}`)
      );
      if (!prevCompleted) return 'locked';
    }
    
    return 'available';
  };

  const getQuizInfo = (quizNumber) => {
    const info = {
      1: { type: 'Assessment 1', questions: 5, time: 5 },
      2: { type: 'Assessment 2', questions: 5, time: 5 },
      3: { type: 'Assessment 3', questions: 5, time: 5 },
      4: { type: 'Assessment 4', questions: 5, time: 5 },
      5: { type: 'Week 1 Quiz', questions: 5, time: 5 },
      6: { type: 'Week 2 Quiz', questions: 10, time: 10 },
      7: { type: 'Week 3 Quiz', questions: 15, time: 15 },
      8: { type: 'Final Exam', questions: 20, time: 20 }
    };
    return info[quizNumber] || { type: 'Quiz', questions: 5, time: 5 };
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your progress...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="learning-progress-container">
        <div className="progress-header">
          <h1>{courseName}</h1>
          <div className="overall-progress">
            <div className="progress-bar-large">
              <div 
                className="progress-fill" 
                style={{ width: `${courseProgress?.progress || 0}%` }}
              ></div>
            </div>
            <span className="progress-text">{Math.round(courseProgress?.progress || 0)}% Complete</span>
          </div>
        </div>

        <div className="quiz-timeline">
          <h2>Your Learning Journey</h2>
          <div className="quiz-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(quizNum => {
              const status = getQuizStatus(quizNum);
              const info = getQuizInfo(quizNum);
              const quizScore = courseProgress?.quizScores?.find(
                q => q.quizTitle?.includes(`Quiz ${quizNum}`)
              );

              return (
                <div key={quizNum} className={`quiz-card ${status}`}>
                  <div className="quiz-number">Quiz {quizNum}</div>
                  <div className="quiz-type">{info.type}</div>
                  <div className="quiz-details">
                    <span>📝 {info.questions} questions</span>
                    <span>⏱️ {info.time} min</span>
                  </div>
                  
                  {quizScore && (
                    <div className="quiz-score-display">
                      Score: <span className={quizScore.passed ? 'passed' : 'failed'}>
                        {Math.round(quizScore.percentage)}%
                      </span>
                    </div>
                  )}

                  <button
                    className={`quiz-action-btn ${status}`}
                    onClick={() => handleTakeQuiz(quizNum, info.type.toLowerCase().replace(' ', ''))}
                    disabled={status === 'locked' || status === 'completed'}
                  >
                    {status === 'completed' ? '✓ COMPLETED' : 
                     status === 'locked' ? '🔒 LOCKED' : 
                     'TAKE QUIZ'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button className="back-btn" onClick={() => navigate('/dashboard')}>
          ← BACK TO DASHBOARD
        </button>
      </div>
      <Footer />
    </>
  );
};

export default LearningProgress;