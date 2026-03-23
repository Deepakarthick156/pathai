// src/pages/Admin/CreateQuiz.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './CreateQuiz.css';

const CreateQuiz = ({ course, quizNumber, editQuiz, onQuizCreated, onQuizUpdated, onClose }) => {
  const { getToken } = useAuth();
  const isEditMode = !!editQuiz;

  // Determine quiz type based on number
  const getQuizType = (num) => {
    if (num <= 4) return 'assessment';
    if (num === 5) return 'week1';
    if (num === 6) return 'week2';
    if (num === 7) return 'week3';
    if (num === 8) return 'week3';
    return 'assessment';
  };

  // Determine question count based on quiz number
  const getQuestionCount = (num) => {
    if (num <= 4) return 5;
    if (num === 5) return 5;
    if (num === 6) return 10;
    if (num === 7) return 15;
    if (num === 8) return 20;
    return 5;
  };

  // Get time limit in minutes
  const getTimeLimitMinutes = (num) => {
    if (num <= 4) return 5;
    if (num === 5) return 5;
    if (num === 6) return 10;
    if (num === 7) return 15;
    if (num === 8) return 20;
    return 5;
  };

  // Get passing score
  const getPassingScoreValue = (num) => {
    if (num <= 4) return 60;
    if (num === 5) return 60;
    if (num === 6) return 65;
    if (num === 7) return 65;
    if (num === 8) return 70;
    return 60;
  };

  const [quizType] = useState(getQuizType(quizNumber));
  const [questionCount] = useState(getQuestionCount(quizNumber));
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [passingScore, setPassingScore] = useState(getPassingScoreValue(quizNumber));
  const [timeLimit, setTimeLimit] = useState(getTimeLimitMinutes(quizNumber) * 60);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize questions based on count
  useEffect(() => {
    const initialQuestions = [];
    for (let i = 1; i <= questionCount; i++) {
      initialQuestions.push({
        id: i,
        question: '',
        options: ['', '', '', ''],
        correct: 0,
        explanation: '',
        topic: ''
      });
    }
    setQuestions(initialQuestions);
  }, [questionCount]);

  // Load quiz data if in edit mode
  useEffect(() => {
    if (editQuiz) {
      setTitle(editQuiz.title);
      setDifficulty(editQuiz.difficulty);
      setPassingScore(editQuiz.passingScore || getPassingScoreValue(quizNumber));
      setTimeLimit(editQuiz.timeLimit || (getTimeLimitMinutes(quizNumber) * 60));
      setQuestions(editQuiz.questions);
    }
  }, [editQuiz, quizNumber]);

  const handleQuestionChange = (qIndex, field, value) => {
    const updatedQuestions = [...questions];
    if (field === 'question') {
      updatedQuestions[qIndex].question = value;
    } else if (field === 'explanation') {
      updatedQuestions[qIndex].explanation = value;
    } else if (field === 'correct') {
      updatedQuestions[qIndex].correct = parseInt(value);
    } else if (field === 'topic') {
      updatedQuestions[qIndex].topic = value;
    }
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[qIndex].options[optIndex] = value;
    setQuestions(updatedQuestions);
  };

  const validateQuestions = () => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) {
        setError(`Question ${i + 1} is empty`);
        return false;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          setError(`Option ${j + 1} for Question ${i + 1} is empty`);
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!validateQuestions()) {
      setLoading(false);
      return;
    }

    try {
      const token = getToken();
      
      // Log the data being sent for debugging
      console.log('📤 Submitting quiz data:', {
        quizNumber,
        quizType,
        title,
        difficulty,
        passingScore,
        timeLimit,
        questions: questions.map(q => ({
          id: q.id,
          correct: q.correct,
          options: q.options
        }))
      });

      if (isEditMode) {
        const response = await fetch(`http://localhost:5000/api/admin/quizzes/${editQuiz._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            title,
            difficulty,
            passingScore,
            timeLimit,
            questions
          })
        });

        const data = await response.json();
        
        if (data.success) {
          alert('✅ Quiz updated successfully!');
          onQuizUpdated();
          onClose();
        } else {
          setError(data.message || 'Failed to update quiz');
          setLoading(false);
        }
      } else {
        const response = await fetch(`http://localhost:5000/api/admin/courses/${course.id}/quizzes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            quizNumber,
            quizType,
            title,
            difficulty,
            passingScore,
            timeLimit,
            questions
          })
        });

        const data = await response.json();
        
        if (data.success) {
          alert(`✅ Quiz ${quizNumber} created successfully!`);
          onQuizCreated();
          onClose();
        } else {
          setError(data.message || 'Failed to create quiz');
          setLoading(false);
        }
      }
    } catch (error) {
      console.error('❌ Error saving quiz:', error);
      setError('Error connecting to server. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="create-quiz-container">
      <div className="modal-header">
        <h2>{isEditMode ? 'Edit Quiz' : `Create Quiz ${quizNumber}`} for {course?.title}</h2>
      </div>
      
      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="quiz-type-badge">
          <span className={`type ${quizType}`}>
            {quizNumber <= 4 ? '📊 Assessment Quiz' :
             quizNumber === 5 ? '📘 Week 1 Quiz' :
             quizNumber === 6 ? '📗 Week 2 Quiz (10 questions)' :
             quizNumber === 7 ? '📕 Week 3 Quiz (15 questions)' :
             '🏆 FINAL EXAM (20 questions)'}
          </span>
        </div>

        <div className="quiz-info-message">
          <p><strong>📝 Quiz {quizNumber}:</strong> {
            quizNumber <= 4 ? 'Assessment Quiz' :
            quizNumber === 5 ? 'Week 1 Completion Quiz' :
            quizNumber === 6 ? 'Week 2 Completion Quiz (10 questions)' :
            quizNumber === 7 ? 'Week 3 Progress Quiz (15 questions)' :
            'FINAL EXAM (20 questions)'
          }</p>
          <p><strong>📊 Question Count:</strong> {questionCount} questions</p>
          <p><strong>⏱️ Time Limit:</strong> {getTimeLimitMinutes(quizNumber)} minutes</p>
          <p><strong>🎯 Passing Score:</strong> {passingScore}%</p>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>QUIZ TITLE</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={quizNumber === 8 ? "e.g., Cybersecurity Final Exam" : "e.g., Network Security Basics"}
              required
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>DIFFICULTY</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              disabled={loading}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>PASSING SCORE (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={passingScore}
              onChange={(e) => setPassingScore(parseInt(e.target.value))}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label>TIME LIMIT (seconds)</label>
            <input
              type="number"
              min="60"
              max="3600"
              step="60"
              value={timeLimit}
              onChange={(e) => setTimeLimit(parseInt(e.target.value))}
              disabled={loading}
            />
            <small className="info-text">{Math.floor(timeLimit/60)} minutes</small>
          </div>
        </div>

        <h3>{questionCount} Questions {quizNumber === 8 && '🎯 Final Exam'}</h3>
        
        <div className="questions-container">
          {questions.map((q, qIndex) => (
            <div key={qIndex} className="question-block">
              <h4>Question {qIndex + 1} of {questionCount}</h4>
              
              <div className="form-group">
                <label>QUESTION TEXT</label>
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                  placeholder={`Enter question ${qIndex + 1}`}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>TOPIC (optional)</label>
                <input
                  type="text"
                  value={q.topic}
                  onChange={(e) => handleQuestionChange(qIndex, 'topic', e.target.value)}
                  placeholder="e.g., Network Security, Encryption"
                  disabled={loading}
                />
              </div>

              <div className="options-grid">
                {q.options.map((opt, optIndex) => (
                  <div key={optIndex} className="option-input">
                    <label>Option {String.fromCharCode(65 + optIndex)}</label>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(qIndex, optIndex, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                      required
                      disabled={loading}
                    />
                  </div>
                ))}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>CORRECT ANSWER</label>
                  <select 
                    value={q.correct} 
                    onChange={(e) => handleQuestionChange(qIndex, 'correct', e.target.value)}
                    disabled={loading}
                  >
                    <option value="0">Option A</option>
                    <option value="1">Option B</option>
                    <option value="2">Option C</option>
                    <option value="3">Option D</option>
                  </select>
                  <small className="info-text">Currently set to: Option {String.fromCharCode(65 + q.correct)}</small>
                </div>
                <div className="form-group">
                  <label>EXPLANATION</label>
                  <input
                    type="text"
                    value={q.explanation}
                    onChange={(e) => handleQuestionChange(qIndex, 'explanation', e.target.value)}
                    placeholder="Why this answer is correct"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="quiz-info-message" style={{marginTop: '20px'}}>
          <p>✨ <strong>Quiz Type:</strong> {quizType === 'assessment' ? 'Assessment (Quizzes 1-4)' : 
             quizType === 'week1' ? 'Week 1 Completion Quiz' :
             quizType === 'week2' ? 'Week 2 Completion Quiz (10 questions)' : 
             quizNumber === 8 ? 'FINAL EXAM - 20 Questions' : 'Week 3 Progress Quiz (15 questions)'}</p>
          <p>📝 <strong>Questions:</strong> {questionCount}</p>
          {quizNumber !== 8 && (
            <p>🔄 <strong>Note:</strong> Alternative versions will be auto-generated for retakes</p>
          )}
          {quizNumber === 8 && (
            <p>🏆 <strong>Final Exam:</strong> No alternative versions</p>
          )}
          <p>🎯 <strong>Passing Score:</strong> {passingScore}% | <strong>Time Limit:</strong> {Math.floor(timeLimit/60)} minutes</p>
        </div>

        <div className="modal-actions">
          <button type="button" onClick={onClose} className="cancel-btn" disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : (isEditMode ? 'Update Quiz' : `Create Quiz ${quizNumber}`)}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuiz;