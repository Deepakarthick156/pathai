// server/models/QuizResult.js
const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: Number,
    required: true
  },
  courseTitle: {
    type: String,
    required: true
  },
  quizResults: [{
    quizId: String,
    quizTitle: String,
    score: Number,
    correctCount: Number,
    totalQuestions: Number
  }],
  overallScore: {
    type: Number,
    required: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    required: true
  },
  strengths: [String],
  weaknesses: [String],
  answers: [{
    quizId: String,
    questionId: Number,
    selectedAnswer: Number,
    isCorrect: Boolean
  }],
  completedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('QuizResult', quizResultSchema);