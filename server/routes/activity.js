// server/routes/activity.js
const express = require('express');
const router = express.Router();
const UserActivity = require('../models/UserActivity');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Track user login (called when user logs in)
router.post('/login', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    
    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if this is a new day login
    const lastLogin = user.lastLoginDate;
    const todayStart = new Date(today.setHours(0, 0, 0, 0));
    
    if (!lastLogin || new Date(lastLogin).setHours(0, 0, 0, 0) < todayStart.getTime()) {
      // New day login - increment total days
      user.totalDaysOnPlatform += 1;
      user.lastLoginDate = new Date();
      await user.save();
      console.log(`✅ User ${userId} - Total days on platform: ${user.totalDaysOnPlatform}`);
    }
    
    // Find or create today's activity record
    let activity = await UserActivity.findOne({ userId, dateString });
    
    if (!activity) {
      activity = new UserActivity({
        userId,
        date: new Date(),
        dateString,
        totalActiveMinutes: 0,
        hasLogin: true,
        sessions: []
      });
    } else {
      activity.hasLogin = true;
      activity.lastActive = new Date();
    }
    
    // Set isActiveDay based on totalActiveMinutes
    activity.isActiveDay = activity.totalActiveMinutes >= 10;
    
    await activity.save();
    
    res.json({
      success: true,
      message: 'Login tracked',
      totalDaysOnPlatform: user.totalDaysOnPlatform
    });
    
  } catch (error) {
    console.error('Error tracking login:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking login'
    });
  }
});

// Track user activity (called every minute from frontend)
router.post('/track', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const dateString = now.toISOString().split('T')[0];
    
    // Find or create today's activity record
    let activity = await UserActivity.findOne({ userId, dateString });
    
    if (!activity) {
      activity = new UserActivity({
        userId,
        date: new Date(dateString),
        dateString,
        totalActiveMinutes: 1,
        hasLogin: true,
        sessions: [{
          startTime: now,
          endTime: now,
          duration: 1
        }]
      });
    } else {
      // Check if last session was within 5 minutes
      const lastSession = activity.sessions[activity.sessions.length - 1];
      
      if (lastSession && (now - lastSession.startTime) < 5 * 60 * 1000) {
        // Extend last session
        lastSession.endTime = now;
        const durationMinutes = Math.round((now - lastSession.startTime) / (60 * 1000));
        lastSession.duration = Math.max(1, durationMinutes);
      } else {
        // Start new session
        activity.sessions.push({
          startTime: now,
          endTime: now,
          duration: 1
        });
      }
      
      // Recalculate total active minutes
      activity.totalActiveMinutes = activity.sessions.reduce((total, session) => {
        return total + (session.duration || 1);
      }, 0);
      
      activity.lastActive = now;
    }
    
    // Set isActiveDay based on totalActiveMinutes (only active after 10+ minutes)
    activity.isActiveDay = activity.totalActiveMinutes >= 10;
    
    await activity.save();
    
    // Update user's total hours if they cross thresholds
    if (activity.totalActiveMinutes % 60 === 0) {
      const user = await User.findById(userId);
      if (user) {
        user.stats.totalHours = Math.floor(activity.totalActiveMinutes / 60);
        await user.save();
      }
    }
    
    res.json({
      success: true,
      data: {
        totalActiveMinutes: activity.totalActiveMinutes,
        isActiveDay: activity.isActiveDay,
        sessions: activity.sessions.length,
        needsMoreTime: !activity.isActiveDay ? (10 - activity.totalActiveMinutes) : 0
      }
    });
    
  } catch (error) {
    console.error('Error tracking activity:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking activity'
    });
  }
});

// Get user's activity calendar for the last year
router.get('/calendar', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const activities = await UserActivity.find({
      userId,
      date: { $gte: oneYearAgo }
    }).sort({ date: 1 });
    
    // Calculate statistics
    let totalActiveDays = 0;
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;
    let totalSessions = 0;
    
    // Process activities in chronological order
    const activityMap = {};
    const sortedActivities = activities.sort((a, b) => a.date - b.date);
    
    sortedActivities.forEach(activity => {
      totalSessions += activity.sessions.length;
      
      activityMap[activity.dateString] = {
        count: activity.totalActiveMinutes,
        level: getActivityLevel(activity.totalActiveMinutes),
        isActive: activity.isActiveDay,
        hasLogin: activity.hasLogin
      };
      
      if (activity.isActiveDay) {
        totalActiveDays++;
        tempStreak++;
        maxStreak = Math.max(maxStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    });
    
    // Calculate current streak (starting from today and going backwards)
    currentStreak = await calculateCurrentStreak(userId);
    
    // Get user's stats
    const user = await User.findById(userId);
    
    // Also get today's activity specifically
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    const todayActivity = await UserActivity.findOne({
      userId,
      dateString: todayString
    });
    
    res.json({
      success: true,
      data: {
        activityMap,
        stats: {
          totalActiveDays,
          currentStreak,
          maxStreak: Math.max(user?.stats?.longestStreak || 0, maxStreak),
          totalSessions,
          todayMinutes: todayActivity?.totalActiveMinutes || 0,
          todayIsActive: todayActivity?.isActiveDay || false,
          minutesNeeded: todayActivity ? Math.max(0, 10 - (todayActivity.totalActiveMinutes || 0)) : 10,
          totalDaysOnPlatform: user?.totalDaysOnPlatform || 0
        },
        yearRange: {
          start: oneYearAgo.toISOString().split('T')[0],
          end: new Date().toISOString().split('T')[0]
        }
      }
    });
    
  } catch (error) {
    console.error('Error fetching activity calendar:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity calendar'
    });
  }
});

// Helper function to get activity level (0-4 for coloring)
function getActivityLevel(minutes) {
  if (minutes < 10) return 0;  // Less than 10 min → No color (gray)
  if (minutes < 30) return 1;  // 10-29 min → Level 1 (light green)
  if (minutes < 60) return 2;  // 30-59 min → Level 2 (medium green)
  if (minutes < 120) return 3; // 60-119 min → Level 3 (dark green)
  return 4;                    // 120+ min → Level 4 (darkest green)
}

// Helper function to calculate current streak
async function calculateCurrentStreak(userId) {
  let streak = 0;
  let currentDate = new Date();
  
  while (true) {
    const dateString = currentDate.toISOString().split('T')[0];
    const activity = await UserActivity.findOne({
      userId,
      dateString,
      isActiveDay: true
    });
    
    if (!activity) break;
    
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  return streak;
}

module.exports = router;