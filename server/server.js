const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

// Initialize express
const app = express();

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, 'uploads/avatars');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Updated CORS to accept multiple ports
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import Models
const User = require('./models/User');
const Course = require('./models/Course');
const QuizResult = require('./models/QuizResult');

// Import routes
const userRoutes = require('./routes/user');

// Use routes
app.use('/api/user', userRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 PATHAI Backend Server is Running!',
    version: '1.0.0',
    status: 'online',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    endpoints: {
      test: 'GET /api/test',
      courses: 'GET /api/courses',
      courseById: 'GET /api/courses/:id',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET/PUT /api/user/profile',
      password: 'PUT /api/user/password',
      account: 'DELETE /api/user/account'
    }
  });
});

// Test API endpoint
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API is working!',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Get all courses from MongoDB
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ id: 1 });
    res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courses',
      error: error.message
    });
  }
});

// Get single course by ID from MongoDB
app.get('/api/courses/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const course = await Course.findOne({ id: id });
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course',
      error: error.message
    });
  }
});

// Register endpoint with MongoDB
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Simple validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all fields'
      });
    }
    
    // Check if user exists in MongoDB
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }
    
    // Create new user in MongoDB
    const newUser = new User({
      name,
      email,
      password, // In production, hash this!
      avatar: null,
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      registeredAt: new Date().toISOString(),
      stats: {
        quizzesTaken: 0,
        quizzesPassed: 0,
        topicsCompleted: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalHours: 0,
        rank: 'Beginner Learner'
      }
    });
    
    await newUser.save();
    
    // Create token (simplified for now)
    const token = 'temp-token-' + Date.now();
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
        memberSince: newUser.memberSince,
        registeredAt: newUser.registeredAt,
        stats: newUser.stats
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// Login endpoint with MongoDB
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Simple validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    // Check for test user first (for demo purposes)
    if (email === 'test@example.com' && password === 'password123') {
      return res.json({
        success: true,
        message: 'Login successful',
        token: 'temp-token-' + Date.now(),
        user: {
          id: 999,
          name: 'Test User',
          email: 'test@example.com',
          avatar: null,
          memberSince: 'March 2024',
          registeredAt: new Date().toISOString(),
          stats: {
            quizzesTaken: 8,
            quizzesPassed: 6,
            topicsCompleted: 12,
            currentStreak: 15,
            longestStreak: 21,
            totalHours: 48,
            rank: 'Intermediate Learner'
          }
        }
      });
    }
    
    // Find user in MongoDB
    const user = await User.findOne({ email, password }); // In production, compare hashed password
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Create token
    const token = 'temp-token-' + Date.now();
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        memberSince: user.memberSince,
        registeredAt: user.registeredAt,
        stats: user.stats
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 Test endpoints:`);
  console.log(`   - GET  http://localhost:${PORT}`);
  console.log(`   - GET  http://localhost:${PORT}/api/test`);
  console.log(`   - GET  http://localhost:${PORT}/api/courses`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   - GET  http://localhost:${PORT}/api/user/profile`);
  console.log(`   - PUT  http://localhost:${PORT}/api/user/profile`);
  console.log(`   - PUT  http://localhost:${PORT}/api/user/password`);
  console.log(`   - DELETE http://localhost:${PORT}/api/user/account`);
});