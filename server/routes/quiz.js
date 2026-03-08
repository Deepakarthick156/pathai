const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');

// Get quiz questions for a course
router.get('/:courseId', async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const quiz = await Quiz.findOne({ courseId, isActive: true });
    
    if (!quiz) {
      return res.json({
        success: true,
        data: { questions: [] }
      });
    }
    
    res.json({
      success: true,
      data: quiz
    });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz',
      error: error.message
    });
  }
});

// Admin: Update quiz questions
router.put('/admin/quiz/:courseId', async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const { questions } = req.body;
    
    const quiz = await Quiz.findOne({ courseId });
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    quiz.questions = questions;
    await quiz.save();
    
    res.json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating quiz',
      error: error.message
    });
  }
});

module.exports = router;