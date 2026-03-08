const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  courseId: Number,
  score: Number,
  totalQuestions: Number,
  answers: Array,
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('QuizResult', quizResultSchema);