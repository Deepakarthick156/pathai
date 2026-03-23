// server/models/UserProgress.js
const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: Number,
    required: true
  },
  courseName: {
    type: String,
    required: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  assessmentCompleted: {
    type: Boolean,
    default: false
  },
  assessmentScore: {
    type: Number,
    default: null
  },
  strengths: [String],
  weaknesses: [String],
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  },
  lastAccessed: {
    type: Date,
    default: Date.now
  },
  modules: [{
    week: Number,
    title: String,
    focus: String,
    status: {
      type: String,
      enum: ['locked', 'available', 'in-progress', 'completed'],
      default: 'locked'
    },
    progress: {
      type: Number,
      default: 0
    },
    topics: [{
      topicId: String,
      topicName: String,
      description: String,
      completed: {
        type: Boolean,
        default: false
      },
      completedAt: Date,
      quizPassed: {
        type: Boolean,
        default: false
      },
      quizScore: {
        type: Number,
        default: 0
      },
      quizAttempts: {
        type: Number,
        default: 0
      },
      videos: [{
        title: String,
        url: String,
        duration: String,
        channel: String
      }],
      articles: [{
        title: String,
        url: String,
        source: String,
        readTime: String
      }],
      docs: [{
        title: String,
        url: String,
        type: String
      }],
      quizQuestions: [{
        id: Number,
        question: String,
        options: [String],
        correct: Number,
        difficulty: String,
        explanation: String
      }]
    }],
    practicalTasks: [{
      name: String,
      description: String,
      difficulty: String,
      timeEstimate: String,
      completed: {
        type: Boolean,
        default: false
      },
      completedAt: Date
    }]
  }],
  quizScores: [{
    quizId: String,
    quizTitle: String,
    score: Number,
    totalQuestions: Number,
    percentage: Number,
    passed: Boolean,
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  timeSpent: {
    type: Number,
    default: 0
  },
  estimatedTime: {
    type: String,
    default: '3 weeks'
  },
  completedTopicsCount: {
    type: Number,
    default: 0
  },
  totalTopicsCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

userProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('UserProgress', userProgressSchema);