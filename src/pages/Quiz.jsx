import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Quiz.css';

const Quiz = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedCourse = location.state?.selectedCourse;
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sample questions as fallback
  const fallbackQuestions = {
    'Web Development': [
      {
        question: 'What does HTML stand for?',
        options: [
          'Hyper Text Markup Language',
          'High Tech Modern Language',
          'Hyper Transfer Markup Language',
          'Home Tool Markup Language'
        ],
        correct: 0,
        explanation: 'HTML (HyperText Markup Language) is the standard markup language for documents designed to be displayed in a web browser.'
      },
      {
        question: 'Which CSS property is used to change the text color?',
        options: ['text-color', 'font-color', 'color', 'text-style'],
        correct: 2,
        explanation: 'The "color" property in CSS is used to set the text color of an element.'
      },
      {
        question: 'What is React?',
        options: [
          'A JavaScript library for building UIs',
          'A programming language',
          'A database management system',
          'A CSS framework'
        ],
        correct: 0,
        explanation: 'React is a JavaScript library developed by Facebook for building user interfaces.'
      }
    ],
    'Data Science': [
      {
        question: 'Which Python library is primarily used for data manipulation?',
        options: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
        correct: 1,
        explanation: 'Pandas is the go-to library for data manipulation and analysis in Python.'
      },
      {
        question: 'What is the purpose of train-test split in machine learning?',
        options: [
          'To increase model accuracy',
          'To evaluate model performance on unseen data',
          'To reduce training time',
          'To visualize data better'
        ],
        correct: 1,
        explanation: 'Train-test split helps evaluate how well your model performs on unseen data.'
      }
    ]
  };

  // Fetch questions from database
  useEffect(() => {
    if (!selectedCourse) {
      navigate('/home');
      return;
    }

    const fetchQuestions = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log(`📡 Fetching quiz for course: ${selectedCourse.title} (ID: ${selectedCourse.id})`);
        
        const response = await fetch(`http://localhost:5000/api/quiz/${selectedCourse.id}`);
        const data = await response.json();
        
        if (data.success) {
          const quizQuestions = data.data?.questions || [];
          console.log(`✅ Loaded ${quizQuestions.length} questions from database`);
          
          if (quizQuestions.length > 0) {
            setQuestions(quizQuestions);
            setAnswers(new Array(quizQuestions.length).fill(null));
          } else {
            // Fallback to sample questions if no questions in database
            console.log('⚠️ No questions in database, using fallback questions');
            const fallback = fallbackQuestions[selectedCourse.title] || [];
            setQuestions(fallback);
            setAnswers(new Array(fallback.length).fill(null));
          }
        } else {
          throw new Error(data.message || 'Failed to fetch quiz');
        }
      } catch (error) {
        console.error('❌ Error fetching questions:', error);
        setError('Failed to load quiz questions. Using default questions.');
        
        // Fallback to sample questions on error
        const fallback = fallbackQuestions[selectedCourse.title] || [
          {
            question: 'Sample Question 1?',
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correct: 0,
            explanation: 'This is a sample explanation.'
          },
          {
            question: 'Sample Question 2?',
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correct: 1,
            explanation: 'This is a sample explanation.'
          }
        ];
        setQuestions(fallback);
        setAnswers(new Array(fallback.length).fill(null));
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [selectedCourse, navigate]);

  const handleAnswerClick = (optionIndex) => {
    setSelectedAnswer(optionIndex);
  };

  const handleNextQuestion = () => {
    // Save answer
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer;
    setAnswers(newAnswers);

    if (selectedAnswer === questions[currentQuestion]?.correct) {
      setScore(score + 1);
    }

    setSelectedAnswer(null);
    
    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowScore(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedAnswer(null);
    setAnswers(new Array(questions.length).fill(null));
  };

  const handleViewLearningPath = () => {
    navigate('/learning-path-result', {
      state: {
        courseName: selectedCourse.title,
        score: score,
        totalQuestions: questions.length,
        quizResults: {
          answers: answers,
          questions: questions,
          correctCount: score
        }
      }
    });
  };

  const handleBackToCourses = () => {
    navigate('/home');
  };

  if (!selectedCourse) {
    return null;
  }

  if (loading) {
    return (
      <div className="quiz-container">
        <div className="quiz-header">
          <h1 className="quiz-title">
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
            <span className="quiz-subtitle"> - {selectedCourse.title}</span>
          </h1>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="quiz-container">
        <div className="quiz-header">
          <h1 className="quiz-title">
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
            <span className="quiz-subtitle"> - {selectedCourse.title}</span>
          </h1>
        </div>
        <div className="error-container">
          <h2>No Questions Available</h2>
          <p>This course doesn't have any quiz questions yet.</p>
          <button onClick={handleBackToCourses} className="courses-btn">
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h1 className="quiz-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
          <span className="quiz-subtitle"> - {selectedCourse.title}</span>
        </h1>
        {error && <div className="error-message">{error}</div>}
      </div>

      {showScore ? (
        <div className="score-section">
          <div className="score-card">
            <h2>Quiz Complete!</h2>
            <div className="score-display">
              <span className="score-number">{score}</span>
              <span className="score-total">/{questions.length}</span>
            </div>
            <p className="score-message">
              {score === questions.length 
                ? '🌟 Perfect! You\'re a genius!' 
                : score >= questions.length / 2 
                ? '📚 Good job! Keep learning!' 
                : '💪 Keep practicing! You\'ll get better!'}
            </p>
            <p className="score-percentage">
              {Math.round((score / questions.length) * 100)}% Correct
            </p>
            
            <div className="score-buttons">
              <button onClick={handleRestartQuiz} className="restart-btn">
                Try Again
              </button>
              <button onClick={handleViewLearningPath} className="learning-path-btn">
                Generate AI Learning Path →
              </button>
              <button onClick={handleBackToCourses} className="courses-btn">
                More Courses
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="quiz-section">
          <div className="quiz-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <span className="question-count">
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          <div className="question-section">
            <h2 className="question-text">
              {questions[currentQuestion]?.question}
            </h2>

            <div className="options-section">
              {questions[currentQuestion]?.options.map((option, index) => (
                <button
                  key={index}
                  className={`option-btn ${selectedAnswer === index ? 'selected' : ''}`}
                  onClick={() => handleAnswerClick(index)}
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="option-text">{option}</span>
                </button>
              ))}
            </div>

            <button
              className="next-btn"
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null}
            >
              {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;