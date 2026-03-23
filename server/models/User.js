// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'instructor'],
    default: 'user'
  },
  avatar: {
    type: String,
    default: null
  },
  memberSince: {
    type: String,
    required: true
  },
  registeredAt: {
    type: Date,
    default: Date.now
  },
  lastLoginDate: {
    type: Date,
    default: null
  },
  totalDaysOnPlatform: {
    type: Number,
    default: 0
  },
  stats: {
    quizzesTaken: { type: Number, default: 0 },
    quizzesPassed: { type: Number, default: 0 },
    topicsCompleted: { type: Number, default: 0 },
    completedCourses: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    totalHours: { type: Number, default: 0 },
    lastQuizDate: { type: Date, default: null },
    rank: { type: String, default: 'Beginner Learner' }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);