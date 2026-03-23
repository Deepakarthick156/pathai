// server/routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// ==================== REGISTER - FIXED ====================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Format member since date
    const now = new Date();
    const memberSince = now.toLocaleDateString('en-US', { 
      month: 'short', 
      year: 'numeric' 
    });

    // Create new user with proper day counting
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
      memberSince,
      registeredAt: now,
      lastLoginDate: now, // Set first login
      totalDaysOnPlatform: 1, // First day counted
      stats: {
        quizzesTaken: 0,
        quizzesPassed: 0,
        topicsCompleted: 0,
        currentStreak: 1, // First day streak
        longestStreak: 1,
        totalHours: 0,
        rank: 'Beginner Learner'
      }
    });

    await user.save();
    console.log(`✅ New user registered: ${email} - Days: ${user.totalDaysOnPlatform}`);

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar ? `http://localhost:5000${user.avatar}` : null,
        memberSince: user.memberSince,
        registeredAt: user.registeredAt,
        totalDaysOnPlatform: user.totalDaysOnPlatform,
        stats: user.stats
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== LOGIN - FIXED ====================
router.post('/login', async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if trying to login as admin but user is not admin
    if (isAdmin && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // ========== FIXED DAYS COUNTER ==========
    const now = new Date();
    
    // Create date objects for comparison (ignore time)
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    console.log(`📅 Login attempt for ${email}`);
    console.log(`   Current total days: ${user.totalDaysOnPlatform}`);
    
    // Check if user has lastLoginDate
    if (user.lastLoginDate) {
      const lastLogin = new Date(user.lastLoginDate);
      const lastLoginDay = new Date(lastLogin.getFullYear(), lastLogin.getMonth(), lastLogin.getDate());
      
      console.log(`   Last login: ${lastLogin.toDateString()}`);
      console.log(`   Today: ${today.toDateString()}`);
      
      // If last login was NOT today, increment days
      if (lastLoginDay.getTime() !== today.getTime()) {
        user.totalDaysOnPlatform += 1;
        console.log(`   ✅ New day! Days incremented to: ${user.totalDaysOnPlatform}`);
        
        // Check if yesterday was logged in for streak
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastLoginDay.getTime() === yesterday.getTime()) {
          // Consecutive day - increment streak
          user.stats.currentStreak += 1;
          if (user.stats.currentStreak > user.stats.longestStreak) {
            user.stats.longestStreak = user.stats.currentStreak;
          }
          console.log(`   🔥 Streak: ${user.stats.currentStreak}`);
        } else {
          // Streak broken
          user.stats.currentStreak = 1;
          console.log(`   📍 New streak started`);
        }
      } else {
        console.log(`   ℹ️ Same day login - no increment`);
      }
    } else {
      // First login ever
      user.totalDaysOnPlatform = 1;
      user.stats.currentStreak = 1;
      user.stats.longestStreak = 1;
      console.log(`   ✅ First login - days set to 1`);
    }

    // Always update lastLoginDate
    user.lastLoginDate = now;
    await user.save();

    // Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log(`✅ Login successful for ${email} - Total days: ${user.totalDaysOnPlatform}`);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar ? `http://localhost:5000${user.avatar}` : null,
        memberSince: user.memberSince,
        registeredAt: user.registeredAt,
        totalDaysOnPlatform: user.totalDaysOnPlatform,
        stats: user.stats
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== VERIFY TOKEN ====================
router.get('/verify', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar ? `http://localhost:5000${user.avatar}` : null,
        memberSince: user.memberSince,
        registeredAt: user.registeredAt,
        totalDaysOnPlatform: user.totalDaysOnPlatform,
        stats: user.stats
      }
    });

  } catch (error) {
    console.error('Verify error:', error);
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

// ==================== LOGOUT ====================
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;