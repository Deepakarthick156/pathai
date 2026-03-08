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

  // Sample questions based on selected course
  useEffect(() => {
    if (!selectedCourse) {
      navigate('/home');
      return;
    }

    // Course-specific questions
    const courseQuestions = {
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
          explanation: 'React is a JavaScript library developed by Facebook for building user interfaces, particularly single-page applications.'
        },
        {
          question: 'Which method is used to add an element at the end of an array in JavaScript?',
          options: ['push()', 'pop()', 'shift()', 'unshift()'],
          correct: 0,
          explanation: 'push() adds one or more elements to the end of an array and returns the new length.'
        },
        {
          question: 'What does CSS stand for?',
          options: [
            'Computer Style Sheets',
            'Cascading Style Sheets',
            'Creative Style System',
            'Colorful Style Sheets'
          ],
          correct: 1,
          explanation: 'CSS (Cascading Style Sheets) is used to style and layout web pages.'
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
          explanation: 'Train-test split helps evaluate how well your model performs on unseen data, preventing overfitting.'
        }
      ],
      'Artificial Intelligence': [
        {
          question: 'What is Machine Learning?',
          options: [
            'A subset of AI that enables systems to learn from data',
            'A programming language',
            'A database system',
            'A web framework'
          ],
          correct: 0,
          explanation: 'Machine Learning is a subset of AI that allows systems to automatically learn and improve from experience without being explicitly programmed.'
        }
      ],
      'Mobile Development': [
        {
          question: 'Which language is primarily used for Android app development?',
          options: ['Swift', 'Kotlin', 'C#', 'JavaScript'],
          correct: 1,
          explanation: 'Kotlin is the preferred language for Android development, though Java is also used.'
        }
      ],
      'Cybersecurity': [
        {
          question: 'What is phishing?',
          options: [
            'A type of fishing',
            'A cyber attack using disguised emails',
            'A programming technique',
            'A security software'
          ],
          correct: 1,
          explanation: 'Phishing is a cyber attack where attackers send fraudulent emails pretending to be from legitimate sources to steal sensitive information.'
        }
      ],
      'Cloud Computing': [
        {
          question: 'What does IaaS stand for?',
          options: [
            'Internet as a Service',
            'Infrastructure as a Service',
            'Integration as a Service',
            'Interface as a Service'
          ],
          correct: 1,
          explanation: 'IaaS (Infrastructure as a Service) provides virtualized computing resources over the internet.'
        }
      ]
    };

    // Get questions for selected course or use default
    const defaultQuestions = [
      {
        question: 'What is the capital of France?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correct: 2,
        explanation: 'Paris is the capital and most populous city of France.'
      },
      {
        question: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correct: 1,
        explanation: 'Mars appears reddish due to iron oxide (rust) on its surface.'
      }
    ];

    const courseQ = courseQuestions[selectedCourse.title] || defaultQuestions;
    setQuestions(courseQ);
    setAnswers(new Array(courseQ.length).fill(null));
  }, [selectedCourse, navigate]);

  const handleAnswerClick = (optionIndex) => {
    setSelectedAnswer(optionIndex);
  };

  const handleNextQuestion = () => {
    // Save answer
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = selectedAnswer;
    setAnswers(newAnswers);

    if (selectedAnswer === questions[currentQuestion].correct) {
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

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h1 className="quiz-title">
          <span className="path-text">PATH</span>
          <span className="ai-text">AI</span>
          <span className="quiz-subtitle"> - {selectedCourse.title}</span>
        </h1>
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