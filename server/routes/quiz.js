// server/routes/quiz.js
const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const { auth } = require('../middleware/auth');

// Get quizzes for a course with optional type filter
router.get('/course/:courseId', async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const { type } = req.query;
    
    console.log(`📡 Fetching quizzes for course ID: ${courseId}, type: ${type || 'all'}`);
    
    let query = { courseId: courseId, isActive: true };
    
    // Handle different quiz types with backward compatibility
    if (type === 'assessment') {
      // For assessment quizzes: get quizzes that are either:
      // 1. quizType = 'assessment', OR
      // 2. quizNumber <= 4 (for backward compatibility with old quizzes)
      query = {
        courseId: courseId,
        isActive: true,
        $or: [
          { quizType: 'assessment' },
          { 
            quizNumber: { $lte: 4 },
            quizType: { $exists: false }
          }
        ]
      };
    } else if (type === 'week1') {
      query.quizType = 'week1';
    } else if (type === 'week2') {
      query.quizType = 'week2';
    } else if (type === 'week3') {
      query.quizType = 'week3';
    }
    
    const quizzes = await Quiz.find(query).sort({ quizNumber: 1 });
    
    console.log(`📥 Found ${quizzes.length} quizzes for course ${courseId}`);
    
    res.json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quizzes',
      error: error.message
    });
  }
});

// Get specific quiz version for retry
router.get('/:quizId/version/:attempt', auth, async (req, res) => {
  try {
    const { quizId, attempt } = req.params;
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Different versions for different attempts
    const versions = ['A', 'B', 'C'];
    const versionIndex = (parseInt(attempt) - 1) % 3;
    const version = versions[versionIndex];
    
    // If quiz has multiple versions, serve appropriate one
    if (quiz.versions && quiz.versions.length > 0) {
      const versionData = quiz.versions.find(v => v.version === version);
      if (versionData) {
        return res.json({
          success: true,
          data: {
            ...quiz.toObject(),
            questions: versionData.questions,
            version
          }
        });
      }
    }
    
    // Default: shuffle questions for different attempts
    const shuffledQuestions = [...quiz.questions].sort(() => Math.random() - 0.5);
    
    res.json({
      success: true,
      data: {
        ...quiz.toObject(),
        questions: shuffledQuestions,
        version
      }
    });
  } catch (error) {
    console.error('Error fetching quiz version:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz version',
      error: error.message
    });
  }
});

// Submit quiz results
router.post('/submit', auth, async (req, res) => {
  try {
    const { 
      courseId, 
      quizId,
      quizNumber,
      quizType,
      title,
      answers,
      timeSpent,
      version,
      attemptNumber
    } = req.body;

    const userId = req.user._id;
    
    // Get the quiz to check correct answers
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Calculate score
    let correctCount = 0;
    const weakTopics = [];
    
    quiz.questions.forEach(q => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.correct;
      
      if (isCorrect) correctCount++;
      else if (q.topic) weakTopics.push(q.topic);
    });
    
    const baseScore = (correctCount / quiz.questions.length) * 100;
    
    // Calculate speed bonus
    let speedBonus = 0;
    if (timeSpent < 120) speedBonus = 10;
    else if (timeSpent < 180) speedBonus = 5;
    else if (timeSpent < 240) speedBonus = 2;
    
    const finalScore = Math.min(100, baseScore + speedBonus);
    const passed = finalScore >= (quiz.passingScore || 60);
    
    // Here you would save to UserProgress
    
    // Determine next action
    let nextAction = null;
    if (quizType === 'assessment') {
      // After assessment, go to learning path
      nextAction = {
        type: 'view-learning-path',
        message: 'Assessment complete! View your personalized learning path.'
      };
    }
    
    res.json({
      success: true,
      message: passed ? 'Quiz passed!' : 'Quiz attempt recorded',
      data: {
        score: finalScore,
        baseScore,
        speedBonus,
        passed,
        correctCount,
        totalQuestions: quiz.questions.length,
        weakTopics: [...new Set(weakTopics)],
        nextAction
      }
    });

  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting quiz',
      error: error.message
    });
  }
});

module.exports = router;