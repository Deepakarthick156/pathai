// server/models/Quiz.js
const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  courseId: {
    type: Number,
    required: true,
    index: true
  },
  courseName: {
    type: String,
    required: true
  },
  quizNumber: {
    type: Number,
    required: true,
    min: 1,
    max: 8
  },
  quizType: {
    type: String,
    enum: ['assessment', 'week1', 'week2', 'week3'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  passingScore: {
    type: Number,
    default: 60,
    min: 0,
    max: 100
  },
  timeLimit: {
    type: Number,
    default: 300,
    min: 60,
    max: 3600
  },
  questionCount: {
    type: Number,
    required: true,
    min: 5,
    max: 20
  },
  questions: [{
    id: Number,
    question: {
      type: String,
      required: true
    },
    options: [{
      type: String,
      required: true
    }],
    correct: {
      type: Number,
      required: true,
      min: 0,
      max: 3
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    topic: {
      type: String,
      default: 'general'
    },
    explanation: {
      type: String,
      default: ''
    }
  }],
  versions: [{
    version: String,
    questions: [{
      id: Number,
      question: String,
      options: [String],
      correct: Number,
      explanation: String
    }]
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Create a unique compound index on courseId and quizNumber
quizSchema.index({ courseId: 1, quizNumber: 1 }, { unique: true });

module.exports = mongoose.model('Quiz', quizSchema);