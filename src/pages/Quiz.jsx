// src/pages/Quiz.jsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './Quiz.css';

const Quiz = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getToken } = useAuth();
  const { course, mode, startFrom, quizNumber, quizType, fromLearningPath } = location.state || {};

  const [quizzes, setQuizzes] = useState([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(300);
  const [timeSpent, setTimeSpent] = useState(0);
  const [error, setError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [result, setResult] = useState(null);
  const [currentQuiz, setCurrentQuiz] = useState(null);

  useEffect(() => {
    if (!course) {
      navigate('/home');
      return;
    }

    if (fromLearningPath) {
      fetchSpecificQuiz();
    } else if (mode === 'assessment') {
      fetchAssessmentQuizzes();
    } else {
      navigate('/home');
    }
  }, []);

  useEffect(() => {
    if (currentQuiz && !showResults) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleQuizComplete();
            return 0;
          }
          return prev - 1;
        });
        setTimeSpent(prev => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentQuiz, showResults]);

  const fetchSpecificQuiz = async () => {
    try {
      setLoading(true);
      const token = getToken();
      
      const response = await fetch(
        `http://localhost:5000/api/quiz/course/${course.id}?type=${quizType}`
      );
      
      const data = await response.json();
      
      if (data.success && data.data) {
        const specificQuiz = data.data.find(q => q.quizNumber === quizNumber);
        
        if (specificQuiz) {
          setCurrentQuiz(specificQuiz);
          setTimeRemaining(specificQuiz.timeLimit || 300);
          setError('');
          console.log(`✅ Loaded quiz ${quizNumber} for ${course.title}`);
        } else {
          setError(`Quiz ${quizNumber} not found`);
        }
      } else {
        setError('Failed to load quiz');
      }
    } catch (error) {
      console.error('Error fetching quiz:', error);
      setError('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssessmentQuizzes = async () => {
    try {
      setLoading(true);
      const token = getToken();
      const response = await fetch(
        `http://localhost:5000/api/quiz/course/${course.id}?type=assessment`
      );
      
      const data = await response.json();
      
      if (data.success && data.data) {
        const assessmentQuizzes = data.data
          .filter(q => q.quizNumber <= 4)
          .sort((a, b) => a.quizNumber - b.quizNumber);
        
        if (assessmentQuizzes.length > 0) {
          setQuizzes(assessmentQuizzes);
          setCurrentQuiz(assessmentQuizzes[0]);
          setTimeRemaining(assessmentQuizzes[0].timeLimit || 300);
          
          if (startFrom && startFrom > 1) {
            setCurrentQuizIndex(startFrom - 1);
            setCurrentQuiz(assessmentQuizzes[startFrom - 1]);
          }
        } else {
          setError('No assessment quizzes available');
        }
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      setError('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: optionIndex
    });
  };

  const handleNextQuestion = () => {
    if (!currentQuiz) return;
    
    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleQuizComplete();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuizComplete = () => {
    if (!currentQuiz) return;
    
    let correctCount = 0;
    
    currentQuiz.questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correct) {
        correctCount++;
      }
    });
    
    const score = (correctCount / currentQuiz.questions.length) * 100;
    const passed = score >= (currentQuiz.passingScore || 60);
    
    const newResult = {
      quizId: currentQuiz._id,
      quizNumber: currentQuiz.quizNumber,
      quizTitle: currentQuiz.title,
      score,
      correctCount,
      totalQuestions: currentQuiz.questions.length,
      passed,
      timeSpent
    };
    
    const updatedResults = [...quizResults, newResult];
    setQuizResults(updatedResults);
    
    // Save the quiz result to backend
    saveQuizResult(newResult);
    
    if (fromLearningPath) {
      setShowResults(true);
      setResult({
        ...newResult,
        fromLearningPath: true
      });
    } else if (mode === 'assessment') {
      if (currentQuizIndex < quizzes.length - 1) {
        const nextIndex = currentQuizIndex + 1;
        setCurrentQuizIndex(nextIndex);
        setCurrentQuiz(quizzes[nextIndex]);
        setCurrentQuestionIndex(0);
        setSelectedAnswers({});
        setTimeRemaining(quizzes[nextIndex].timeLimit || 300);
        setTimeSpent(0);
      } else {
        calculateOverallResults(updatedResults);
      }
    }
  };

  const saveQuizResult = async (quizResult) => {
    try {
      const token = getToken();
      console.log('Saving quiz result:', quizResult);
      
      const response = await fetch('http://localhost:5000/api/enrollment/quiz-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          quizId: quizResult.quizId,
          quizTitle: quizResult.quizTitle,
          score: quizResult.score,
          totalQuestions: quizResult.totalQuestions,
          percentage: quizResult.score,
          passed: quizResult.passed
        })
      });
      
      const data = await response.json();
      console.log('Quiz save response:', data);
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const calculateOverallResults = async (results) => {
    const totalScore = results.reduce((sum, r) => sum + r.score, 0) / results.length;
    
    let level = 'Beginner';
    if (totalScore >= 70 && totalScore < 85) level = 'Intermediate';
    else if (totalScore >= 85) level = 'Advanced';

    const strengths = results.filter(r => r.score >= 80).map(r => r.quizTitle);
    const weaknesses = results.filter(r => r.score < 60).map(r => r.quizTitle);

    console.log('Saving assessment results:', {
      courseId: course.id,
      level,
      totalScore,
      strengths,
      weaknesses
    });

    try {
      const token = getToken();
      const response = await fetch('http://localhost:5000/api/enrollment/complete-assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          level,
          overallScore: totalScore,
          strengths,
          weaknesses,
          quizResults: results
        })
      });

      const data = await response.json();
      console.log('Complete assessment response:', data);
    } catch (error) {
      console.error('Error saving assessment completion:', error);
    }

    setResult({
      overallScore: totalScore,
      level,
      strengths,
      weaknesses,
      quizResults: results,
      passed: totalScore >= 60
    });
    
    setShowResults(true);
  };

  const handleGenerateLearningPath = () => {
    navigate('/learning-path-result', {
      state: {
        course,
        fromAssessment: true,
        refresh: Date.now()
      }
    });
  };

  const handleBackToLearningPath = () => {
    // Navigate back to learning path with refresh flag
    navigate('/learning-path-result', {
      state: {
        course,
        fromDashboard: true,
        refresh: Date.now()  // This forces a refresh
      }
    });
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeRemaining(currentQuiz.timeLimit || 300);
    setTimeSpent(0);
    setShowResults(false);
    setResult(null);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="quiz-loading">
          <div className="loading-spinner"></div>
          <p>Loading quiz...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="quiz-error">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/home')}>Back to Home</button>
        </div>
        <Footer />
      </>
    );
  }

  if (showResults && result) {
    if (result.fromLearningPath) {
      return (
        <>
          <Navbar />
          <div className="quiz-results">
            <div className="results-card">
              <div className="result-icon">{result.passed ? '🎉' : '📚'}</div>
              <h2>{result.passed ? 'Congratulations!' : 'Keep Learning!'}</h2>
              <p className="result-message">
                You scored {Math.round(result.score)}% - {result.passed ? 'Passed!' : 'Try Again'}
              </p>
              
              <div className="score-circle">
                <span>{Math.round(result.score)}%</span>
              </div>

              <div className="results-details">
                <p>✓ {result.correctCount} out of {result.totalQuestions} correct</p>
              </div>

              <div className="results-actions">
                {!result.passed && (
                  <button 
                    className="retake-btn"
                    onClick={handleRetry}
                  >
                    ↻ Try Again
                  </button>
                )}
                <button 
                  className="continue-btn"
                  onClick={handleBackToLearningPath}
                >
                  Back to Learning Path →
                </button>
              </div>
            </div>
          </div>
          <Footer />
        </>
      );
    }

    return (
      <>
        <Navbar />
        <div className="quiz-results">
          <div className="results-card">
            <div className="result-icon">📊</div>
            <h2>Assessment Complete!</h2>
            <p className="result-message">
              You scored {Math.round(result.overallScore)}% - {result.level} Level
            </p>
            
            <div className="score-circle">
              <span>{Math.round(result.overallScore)}%</span>
            </div>

            <div className="results-details">
              <p>✓ {result.quizResults.length} quizzes completed</p>
              {result.strengths.length > 0 && (
                <p>⭐ Strengths: {result.strengths.join(', ')}</p>
              )}
              {result.weaknesses.length > 0 && (
                <p>🔑 Focus areas: {result.weaknesses.join(', ')}</p>
              )}
            </div>

            <div className="results-actions">
              <button 
                className="generate-btn"
                onClick={handleGenerateLearningPath}
              >
                Generate My Learning Path →
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!currentQuiz) {
    return (
      <>
        <Navbar />
        <div className="quiz-error">
          <h2>No Quiz Found</h2>
          <button onClick={() => navigate('/home')}>Back to Home</button>
        </div>
        <Footer />
      </>
    );
  }

  const currentQuestion = currentQuiz.questions[currentQuestionIndex];
  const totalQuestions = fromLearningPath ? 
    currentQuiz.questions.length : 
    quizzes.length * currentQuiz.questions.length;
  
  const questionsCompleted = fromLearningPath ?
    currentQuestionIndex + 1 :
    (currentQuizIndex * currentQuiz.questions.length) + currentQuestionIndex + 1;
  
  const progress = (questionsCompleted / totalQuestions) * 100;

  return (
    <>
      <Navbar />
      <div className="quiz-container">
        <div className="quiz-header">
          <h1>
            {course.title} - 
            {fromLearningPath ? (
              currentQuiz.quizNumber === 8 ? ' Final Exam' : 
              ` Week ${currentQuiz.quizNumber === 5 ? '1' : 
                     currentQuiz.quizNumber === 6 ? '2' : 
                     currentQuiz.quizNumber === 7 ? '3' : ''} Quiz`
            ) : ' Skills Assessment'}
          </h1>
          <div className="quiz-progress">
            <span>
              {fromLearningPath ? 
                `Question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}` :
                `Quiz ${currentQuizIndex + 1} of ${quizzes.length}`}
            </span>
            <span className="timer">⏱️ {formatTime(timeRemaining)}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <div className="question-card">
          <div className="question-header">
            <span className="question-number">
              Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
            </span>
            {currentQuiz.difficulty && (
              <span className={`difficulty-badge ${currentQuiz.difficulty.toLowerCase()}`}>
                {currentQuiz.difficulty}
              </span>
            )}
          </div>
          <h2 className="question-text">{currentQuestion.question}</h2>
          
          <div className="options">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                className={`option ${selectedAnswers[currentQuestion.id] === index ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(currentQuestion.id, index)}
              >
                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                <span className="option-text">{option}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="quiz-footer">
          <button
            className="prev-btn"
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
          >
            ← Previous
          </button>
          <button
            className="next-btn"
            onClick={handleNextQuestion}
            disabled={selectedAnswers[currentQuestion.id] === undefined}
          >
            {currentQuestionIndex === currentQuiz.questions.length - 1 ? 
             'Complete Quiz' : 'Next →'}
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Quiz;