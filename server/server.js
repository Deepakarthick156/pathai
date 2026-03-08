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

// Create uploads directories if they don't exist
const avatarUploadDir = path.join(__dirname, 'uploads/avatars');
const thumbnailUploadDir = path.join(__dirname, 'uploads/thumbnails');

if (!fs.existsSync(avatarUploadDir)) {
  fs.mkdirSync(avatarUploadDir, { recursive: true });
}
if (!fs.existsSync(thumbnailUploadDir)) {
  fs.mkdirSync(thumbnailUploadDir, { recursive: true });
}

// Updated CORS to accept multiple ports
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003'],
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
const Quiz = require('./models/Quiz');
const QuizResult = require('./models/QuizResult');

// Import AI Quiz Generator
const { generateQuizQuestions } = require('./services/aiQuizGenerator');

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    const userEmail = req.headers['user-email'];
    if (!userEmail) {
      return res.status(401).json({ success: false, message: 'No user email provided' });
    }
    
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ success: false, message: 'Authentication failed' });
  }
};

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
      quiz: 'GET /api/quiz/:courseId',
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET/PUT /api/user/profile',
      password: 'PUT /api/user/password',
      account: 'DELETE /api/user/account',
      admin: {
        createCourse: 'POST /api/admin/courses',
        updateCourse: 'PUT /api/admin/courses/:id',
        deleteCourse: 'DELETE /api/admin/courses/:id',
        getAllUsers: 'GET /api/admin/users',
        getUserStats: 'GET /api/admin/users/stats',
        updateQuiz: 'PUT /api/admin/quiz/:courseId',
        popularCourses: 'GET /api/courses/analytics/popular'
      }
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

// ==================== PUBLIC COURSE ROUTES ====================

// Get all active courses
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true }).sort({ popularity: -1, id: 1 });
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

// Get single course by ID
app.get('/api/courses/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const course = await Course.findOne({ id: id, isActive: true });
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }
    
    // Increment popularity when course is viewed
    course.popularity += 1;
    await course.save();
    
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

// Increment enrollment (public)
app.post('/api/courses/:id/enroll', async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const course = await Course.findOne({ id: courseId });
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    course.enrolledCount += 1;
    course.popularity += 2;
    await course.save();

    res.json({
      success: true,
      message: 'Enrollment successful',
      data: { enrolledCount: course.enrolledCount }
    });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    res.status(500).json({
      success: false,
      message: 'Error enrolling in course',
      error: error.message
    });
  }
});

// Get popular courses (public)
app.get('/api/courses/analytics/popular', async (req, res) => {
  try {
    const popularCourses = await Course.find({ isActive: true })
      .sort({ popularity: -1, enrolledCount: -1 })
      .limit(10)
      .select('title category enrolledCount popularity rating thumbnail');

    res.json({
      success: true,
      data: popularCourses
    });
  } catch (error) {
    console.error('Error fetching popular courses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching popular courses',
      error: error.message
    });
  }
});

// ==================== ADMIN ROUTES ====================

// Get all users (admin only)
app.get('/api/admin/users', isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// Get user statistics (admin only)
app.get('/api/admin/users/stats', isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const userCount = await User.countDocuments({ role: 'user' });
    const newUsersThisMonth = await User.countDocuments({
      registeredAt: { $gte: new Date(new Date().setDate(1)) }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        adminCount,
        userCount,
        newUsersThisMonth
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user stats',
      error: error.message
    });
  }
});

// Create new course with auto-generated AI quiz (admin only)
app.post('/api/admin/courses', isAdmin, async (req, res) => {
  try {
    const { title, description, icon, category, level, duration, modules } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and category'
      });
    }

    // Get the last course id
    const lastCourse = await Course.findOne().sort({ id: -1 });
    const newId = lastCourse ? lastCourse.id + 1 : 1;

    // Create new course
    const newCourse = new Course({
      id: newId,
      title,
      description,
      icon: icon || '📚',
      category,
      level: level || 'Beginner',
      duration: duration || '4 weeks',
      modules: modules || [],
      isActive: true,
      popularity: 0,
      enrolledCount: 0,
      rating: 0,
      createdBy: req.user._id
    });

    await newCourse.save();
    console.log(`✅ Course created: ${title} (ID: ${newId})`);

    // 🎯 GENERATE 5 AI QUIZ QUESTIONS
    let quizQuestions = [];
    try {
      console.log(`🤖 Generating AI quiz for: ${title}...`);
      quizQuestions = await generateQuizQuestions(title, description, 5);
      console.log(`✅ AI generated ${quizQuestions.length} questions`);
    } catch (quizError) {
      console.error('❌ AI generation failed, using fallback:', quizError);
      const { getFallbackQuestions } = require('./services/aiQuizGenerator');
      quizQuestions = getFallbackQuestions(title, description, 5);
    }

    // Create quiz with generated questions
    const newQuiz = new Quiz({
      courseId: newId,
      courseName: title,
      questions: quizQuestions,
      createdBy: req.user._id,
      isActive: true
    });
    
    await newQuiz.save();
    console.log(`✅ Quiz saved with ${quizQuestions.length} questions for course: ${title}`);

    res.status(201).json({
      success: true,
      message: 'Course created successfully with AI-generated quiz!',
      data: newCourse
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating course',
      error: error.message
    });
  }
});

// Update course (admin only)
app.put('/api/admin/courses/:id', isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const { title, description, icon, category, level, duration, modules, isActive } = req.body;

    const course = await Course.findOne({ id: courseId });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (title) course.title = title;
    if (description) course.description = description;
    if (icon) course.icon = icon;
    if (category) course.category = category;
    if (level) course.level = level;
    if (duration) course.duration = duration;
    if (modules) course.modules = modules;
    if (isActive !== undefined) course.isActive = isActive;

    await course.save();

    // If title changed, update quiz course name
    if (title) {
      await Quiz.findOneAndUpdate(
        { courseId },
        { courseName: title }
      );
    }

    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating course',
      error: error.message
    });
  }
});

// Delete course (admin only)
app.delete('/api/admin/courses/:id', isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    
    // Delete course
    await Course.deleteOne({ id: courseId });
    
    // Also delete associated quiz
    await Quiz.deleteOne({ courseId });

    res.json({
      success: true,
      message: 'Course and associated quiz deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting course',
      error: error.message
    });
  }
});

// ==================== QUIZ ROUTES ====================

// Get quiz for a course
app.get('/api/quiz/:courseId', async (req, res) => {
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

// Update quiz (admin only)
app.put('/api/admin/quiz/:courseId', isAdmin, async (req, res) => {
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

// ==================== AUTH ROUTES ====================

// Register endpoint
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all fields'
      });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }
    
    const newUser = new User({
      name,
      email,
      password,
      role: 'user',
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
    
    const token = 'user-token-' + Date.now();
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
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

// Login endpoint (handles both user and admin)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    // Check for admin login
    if (isAdmin) {
      const adminUser = await User.findOne({ email, role: 'admin' });
      
      if (adminUser && adminUser.password === password) {
        const token = 'admin-token-' + Date.now();
        return res.json({
          success: true,
          message: 'Admin login successful',
          token,
          user: {
            id: adminUser._id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
            avatar: adminUser.avatar,
            memberSince: adminUser.memberSince,
            registeredAt: adminUser.registeredAt,
            stats: adminUser.stats
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin credentials'
        });
      }
    }
    
    // Regular user login
    const user = await User.findOne({ email, role: 'user' });
    
    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    const token = 'user-token-' + Date.now();
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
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
  console.log(`   - GET  http://localhost:${PORT}/api/test`);
  console.log(`   - GET  http://localhost:${PORT}/api/courses`);
  console.log(`   - GET  http://localhost:${PORT}/api/quiz/:courseId`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   - GET  http://localhost:${PORT}/api/admin/users (admin only)`);
  console.log(`   - GET  http://localhost:${PORT}/api/admin/users/stats (admin only)`);
  console.log(`   - POST http://localhost:${PORT}/api/admin/courses (admin only)`);
  console.log(`   - PUT  http://localhost:${PORT}/api/admin/courses/:id (admin only)`);
  console.log(`   - DELETE http://localhost:${PORT}/api/admin/courses/:id (admin only)`);
  console.log(`   - PUT  http://localhost:${PORT}/api/admin/quiz/:courseId (admin only)`);
  console.log(`\n🔑 Admin credentials:`);
  console.log(`   Email: admin@pathai.com`);
  console.log(`   Password: admin123`);
});