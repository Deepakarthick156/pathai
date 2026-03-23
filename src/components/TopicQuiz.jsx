// src/components/TopicQuiz.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './TopicQuiz.css';

const TopicQuiz = ({ courseId, weekNumber, topicId, topicName, questions, onClose, onComplete }) => {
  const { getToken } = useAuth();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes

  useEffect(() => {
    if (!showResults) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showResults]);

  const handleAnswerSelect = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    let correctCount = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct) {
        correctCount++;
      }
    });
    
    const finalScore = (correctCount / questions.length) * 100;
    setScore(finalScore);
    
    const passed = finalScore >= 50;

    setShowResults(true);

    try {
      setSubmitting(true);
      const token = getToken();
      
      await fetch('http://localhost:5000/api/quiz/topic/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId,
          weekNumber,
          topicId,
          answers,
          score: finalScore,
          passed,
          totalQuestions: questions.length,
          correctCount
        })
      });

      if (onComplete) {
        onComplete({ passed, score: finalScore });
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const getQuestionsByDifficulty = (difficulty) => {
    return questions.filter(q => q.difficulty === difficulty);
  };

  if (showResults) {
    const passed = score >= 50;
    const beginnerQs = getQuestionsByDifficulty('Beginner');
    const intermediateQs = getQuestionsByDifficulty('Intermediate');
    const advancedQs = getQuestionsByDifficulty('Advanced');
    
    const beginnerCorrect = beginnerQs.filter(q => answers[q.id] === q.correct).length;
    const intermediateCorrect = intermediateQs.filter(q => answers[q.id] === q.correct).length;
    const advancedCorrect = advancedQs.filter(q => answers[q.id] === q.correct).length;

    return (
      <div className="topic-quiz-modal">
        <div className={`quiz-result ${passed ? 'passed' : 'failed'}`}>
          <button onClick={onClose} className="close-btn">✕</button>
          
          <div className="result-icon">{passed ? '🎉' : '📚'}</div>
          <h2>{passed ? 'Congratulations!' : 'Keep Learning!'}</h2>
          <p className="result-message">
            {passed 
              ? 'You have successfully passed the quiz and mastered this topic!' 
              : `You scored ${Math.round(score)}%. Need 50% to pass. Review the materials and try again.`}
          </p>
          
          <div className="score-display">
            <span className="score-label">Your Score:</span>
            <span className={`score-value ${passed ? 'passed' : 'failed'}`}>
              {Math.round(score)}%
            </span>
            <span className="score-detail">({Math.round((score/100) * questions.length)}/{questions.length} correct)</span>
          </div>

          <div className="difficulty-breakdown">
            <h4>Performance by Difficulty:</h4>
            <div className="difficulty-item">
              <span className="difficulty-label beginner">🥉 Beginner (7 Q):</span>
              <div className="difficulty-bar">
                <div 
                  className="difficulty-fill beginner" 
                  style={{ width: `${(beginnerCorrect/7) * 100}%` }}
                ></div>
              </div>
              <span className="difficulty-score">{beginnerCorrect}/7</span>
            </div>
            <div className="difficulty-item">
              <span className="difficulty-label intermediate">🥈 Intermediate (6 Q):</span>
              <div className="difficulty-bar">
                <div 
                  className="difficulty-fill intermediate" 
                  style={{ width: `${(intermediateCorrect/6) * 100}%` }}
                ></div>
              </div>
              <span className="difficulty-score">{intermediateCorrect}/6</span>
            </div>
            <div className="difficulty-item">
              <span className="difficulty-label advanced">🥇 Advanced (7 Q):</span>
              <div className="difficulty-bar">
                <div 
                  className="difficulty-fill advanced" 
                  style={{ width: `${(advancedCorrect/7) * 100}%` }}
                ></div>
              </div>
              <span className="difficulty-score">{advancedCorrect}/7</span>
            </div>
          </div>

          {passed ? (
            <button onClick={onClose} className="continue-btn">
              Continue Learning
            </button>
          ) : (
            <button onClick={() => setShowResults(false)} className="retry-btn">
              Review Answers
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="topic-quiz-modal">
      <div className="quiz-header">
        <div className="header-top">
          <h2>Topic Quiz: {topicName}</h2>
          <button onClick={onClose} className="close-btn">✕</button>
        </div>
        <div className="quiz-meta">
          <span className="question-count">20 Questions</span>
          <span className="timer">⏱️ {formatTime(timeLeft)}</span>
          <span className="pass-score">Pass: 50%</span>
        </div>
      </div>

      <div className="quiz-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <span className="progress-text">
          Question {currentQuestion + 1} of {questions.length}
          <span className="question-difficulty">({currentQ?.difficulty})</span>
        </span>
      </div>

      <div className="question-container">
        <h3 className="question-text">{currentQ?.question}</h3>
        <div className="options-container">
          {currentQ?.options.map((option, index) => (
            <button
              key={index}
              className={`option-btn ${answers[currentQ.id] === index ? 'selected' : ''}`}
              onClick={() => handleAnswerSelect(currentQ.id, index)}
            >
              <span className="option-letter">{String.fromCharCode(65 + index)}</span>
              <span className="option-text">{option}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="quiz-footer">
        <button
          className="nav-btn prev"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          ← Previous
        </button>
        
        <div className="question-indicator">
          {Array.from({ length: questions.length }, (_, i) => (
            <span 
              key={i} 
              className={`dot ${answers[questions[i]?.id] !== undefined ? 'answered' : ''} ${currentQuestion === i ? 'active' : ''}`}
              onClick={() => setCurrentQuestion(i)}
            />
          ))}
        </div>
        
        {currentQuestion === questions.length - 1 ? (
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < questions.length || submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <button
            className="nav-btn next"
            onClick={handleNext}
            disabled={answers[currentQ?.id] === undefined}
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

export default TopicQuiz;