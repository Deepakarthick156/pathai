// server/models/UserActivity.js
const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true
  },
  dateString: {
    type: String,
    required: true,
    unique: true // Ensure only one record per day
  },
  totalActiveMinutes: {
    type: Number,
    default: 0,
    min: 0
  },
  isActiveDay: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  sessions: [{
    startTime: Date,
    endTime: Date,
    duration: Number
  }],
  hasLogin: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

// Compound index for efficient querying
userActivitySchema.index({ userId: 1, dateString: 1 }, { unique: true });

module.exports = mongoose.model('UserActivity', userActivitySchema);