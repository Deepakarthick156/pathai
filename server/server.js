// server/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

const app = express();

// ==================== MIDDLEWARE ====================

// CORS middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// JSON parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== CACHE CONTROL MIDDLEWARE ====================
// Prevent caching for API routes to ensure fresh data
app.use((req, res, next) => {
  // Apply to all API routes
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  }
  next();
});

// ==================== FILE UPLOAD SETUP ====================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads/avatars');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== DATABASE CONNECTION ====================

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai')
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// ==================== ROUTES ====================

// Import routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const quizRoutes = require('./routes/quiz');
const progressRoutes = require('./routes/progress');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');
const activityRoutes = require('./routes/activity');
const enrollmentRoutes = require('./routes/enrollment');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/enrollment', enrollmentRoutes);

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ==================== GENERATE LEARNING PATH ====================
app.post('/api/generate-learning-path', async (req, res) => {
  try {
    const { courseId, courseTitle, userId, quizResults, overallScore, strengths, weaknesses } = req.body;
    
    // Determine level based on score
    let level = 'Beginner';
    if (overallScore >= 70 && overallScore < 85) {
      level = 'Intermediate';
    } else if (overallScore >= 85) {
      level = 'Advanced';
    }

    // Generate learning modules based on level and course
    const learningPath = generateLearningModules(courseTitle, level, strengths, weaknesses);
    
    res.json({
      success: true,
      learningPath,
      level,
      overallScore
    });
  } catch (error) {
    console.error('Error generating learning path:', error);
    res.status(500).json({ success: false, message: 'Error generating learning path' });
  }
});

// Helper function to generate learning modules
function generateLearningModules(courseTitle, level, strengths, weaknesses) {
  const modules = [];
  
  if (level === 'Beginner') {
    modules.push(
      {
        week: 1,
        title: `${courseTitle} Fundamentals`,
        topics: [
          'Introduction to core concepts',
          'Basic terminology and principles',
          'Setting up your development environment'
        ],
        resources: [
          'Official documentation',
          'Beginner tutorials',
          'Hands-on exercises'
        ]
      },
      {
        week: 2,
        title: 'Building Strong Foundations',
        topics: [
          'Core syntax and structure',
          'Basic operations and functions',
          'Simple projects and exercises'
        ],
        resources: [
          'Interactive coding exercises',
          'Beginner projects',
          'Code reviews'
        ]
      },
      {
        week: 3,
        title: 'Practical Applications',
        topics: [
          'Real-world examples',
          'Problem-solving techniques',
          'Best practices and common patterns'
        ],
        resources: [
          'Mini-projects',
          'Peer programming sessions',
          'Online communities'
        ]
      }
    );
  } else if (level === 'Intermediate') {
    modules.push(
      {
        week: 1,
        title: 'Advanced Concepts',
        topics: [
          'Advanced features and patterns',
          'Performance optimization techniques',
          'Design patterns and architecture'
        ],
        resources: [
          'Advanced tutorials',
          'Open source contributions',
          'Technical blogs and articles'
        ]
      },
      {
        week: 2,
        title: 'Project Development',
        topics: [
          'Building complete applications',
          'Testing and debugging strategies',
          'Deployment and DevOps practices'
        ],
        resources: [
          'Real-world projects',
          'Code optimization techniques',
          'Documentation best practices'
        ]
      },
      {
        week: 3,
        title: 'Integration & Best Practices',
        topics: [
          'Integrating with other technologies',
          'Industry standards and conventions',
          'Code reviews and refactoring'
        ],
        resources: [
          'API integration',
          'Performance testing',
          'Security best practices'
        ]
      }
    );
  } else if (level === 'Advanced') {
    modules.push(
      {
        week: 1,
        title: 'Expert Topics',
        topics: [
          'Advanced algorithms and data structures',
          'System design and architecture',
          'Scalability and performance'
        ],
        resources: [
          'Research papers',
          'Expert talks and conferences',
          'Advanced workshops'
        ]
      },
      {
        week: 2,
        title: 'Specialization',
        topics: [
          'Deep dive into specific areas',
          'Cutting-edge technologies',
          'Innovation and research'
        ],
        resources: [
          'Specialized courses',
          'Conference talks',
          'Industry expert mentorship'
        ]
      },
      {
        week: 3,
        title: 'Mastery & Contribution',
        topics: [
          'Complex system development',
          'Open source leadership',
          'Teaching and mentoring others'
        ],
        resources: [
          'Large-scale projects',
          'Mentoring opportunities',
          'Technical writing and speaking'
        ]
      }
    );
  }

  return {
    modules,
    totalWeeks: modules.length,
    level,
    courseTitle
  };
}

// ==================== SAVE LEARNING PATH ====================
app.post('/api/save-learning-path', async (req, res) => {
  try {
    const { 
      userId,
      courseId,
      courseTitle,
      level,
      overallScore,
      strengths,
      weaknesses,
      learningPath,
      quizResults
    } = req.body;

    console.log('📝 Saving learning path for user:', userId);
    console.log('📚 Course:', courseTitle);
    console.log('🎯 Level:', level);

    const UserProgress = require('./models/UserProgress');
    
    // Check if progress already exists
    let progress = await UserProgress.findOne({ userId, courseId });
    
    if (progress) {
      // Update existing progress
      progress.level = level;
      progress.modules = learningPath.weeks;
      progress.lastAccessed = new Date();
      progress.quizScores = quizResults.map(q => ({
        quizId: q.quizId,
        quizTitle: q.quizTitle,
        score: q.score,
        totalQuestions: q.totalQuestions,
        percentage: q.score,
        passed: q.score >= 60,
        completedAt: new Date()
      }));
      
      await progress.save();
      console.log('✅ Progress updated');
    } else {
      // Calculate total topics
      let totalTopics = 0;
      learningPath.weeks.forEach(week => {
        totalTopics += week.topics?.length || 0;
      });

      // Create new progress
      progress = new UserProgress({
        userId,
        courseId,
        courseName: courseTitle,
        level,
        status: 'in-progress',
        progress: 0,
        modules: learningPath.weeks.map((week, index) => ({
          week: week.week || index + 1,
          title: week.title,
          focus: week.focus || 'Master the concepts',
          status: index === 0 ? 'available' : 'locked',
          progress: 0,
          topics: week.topics?.map(topic => ({
            topicId: topic.id || `week${index + 1}-topic${Math.random()}`,
            topicName: topic.name,
            description: topic.description || `Learn and master ${topic.name}`,
            completed: false,
            quizPassed: false,
            quizScore: 0,
            quizAttempts: 0,
            videos: generateVideosForTopic(topic.name, courseTitle),
            articles: generateArticlesForTopic(topic.name, courseTitle),
            docs: generateDocsForTopic(topic.name, courseTitle),
            quizQuestions: generate20QuizQuestions(topic.name, courseTitle, index + 1)
          })) || [],
          practicalTasks: week.practicalTasks?.map(task => ({
            name: task.name,
            description: task.description,
            difficulty: task.difficulty || 'Intermediate',
            timeEstimate: task.timeEstimate || '3-4 hours',
            completed: false
          })) || []
        })),
        startedAt: new Date(),
        lastAccessed: new Date(),
        estimatedTime: '3 weeks',
        totalTopicsCount: totalTopics,
        completedTopicsCount: 0,
        quizScores: quizResults.map(q => ({
          quizId: q.quizId,
          quizTitle: q.quizTitle,
          score: q.score,
          totalQuestions: q.totalQuestions,
          percentage: q.score,
          passed: q.score >= 60,
          completedAt: new Date()
        }))
      });
      
      await progress.save();
      console.log('✅ New progress created');
    }

    // Update user stats
    const User = require('./models/User');
    const user = await User.findById(userId);
    
    if (user) {
      user.stats.quizzesTaken = (user.stats.quizzesTaken || 0) + quizResults.length;
      user.stats.quizzesPassed = (user.stats.quizzesPassed || 0) + quizResults.filter(q => q.score >= 60).length;
      
      // Update rank based on level
      if (level === 'Beginner') user.stats.rank = 'Beginner Learner';
      else if (level === 'Intermediate') user.stats.rank = 'Intermediate Learner';
      else if (level === 'Advanced') user.stats.rank = 'Advanced Learner';
      
      await user.save();
    }

    res.json({
      success: true,
      message: 'Learning path saved successfully',
      data: {
        progressId: progress._id,
        level,
        overallScore
      }
    });

  } catch (error) {
    console.error('❌ Error saving learning path:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error saving learning path',
      error: error.message 
    });
  }
});

// ==================== HELPER FUNCTIONS FOR LEARNING PATH ====================

// Generate videos for a topic
function generateVideosForTopic(topicName, courseTitle) {
  const searchQueries = [
    `${topicName} tutorial for beginners`,
    `${topicName} advanced concepts`,
    `${courseTitle} ${topicName} crash course`,
    `learn ${topicName} step by step`,
    `${topicName} practical examples`
  ];
  
  return searchQueries.map((query, index) => ({
    id: index + 1,
    title: getVideoTitle(topicName, index),
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
    thumbnail: `https://img.youtube.com/vi/default/mqdefault.jpg`,
    duration: getVideoDuration(index),
    channel: getVideoChannel(index)
  }));
}

function getVideoTitle(topicName, index) {
  const titles = [
    `${topicName} Complete Beginner Tutorial`,
    `Advanced ${topicName} Concepts Explained`,
    `${topicName} Crash Course`,
    `Learn ${topicName} Step by Step`,
    `${topicName} Real-World Examples`
  ];
  return titles[index] || `${topicName} Tutorial`;
}

function getVideoDuration(index) {
  const durations = ['15 min', '20 min', '25 min', '18 min', '22 min'];
  return durations[index] || '20 min';
}

function getVideoChannel(index) {
  const channels = ['Programming Hub', 'Tech Academy', 'Code School', 'Dev University', 'LearnIT'];
  return channels[index] || 'YouTube Learning';
}

// Generate articles for a topic
function generateArticlesForTopic(topicName, courseTitle) {
  return [
    {
      id: 1,
      title: `Complete Guide to ${topicName}`,
      url: `https://www.freecodecamp.org/news/search?query=${encodeURIComponent(topicName)}`,
      source: 'freeCodeCamp',
      readTime: '10 min'
    },
    {
      id: 2,
      title: `${topicName} Explained with Examples`,
      url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(topicName)}`,
      source: 'MDN Web Docs',
      readTime: '8 min'
    },
    {
      id: 3,
      title: `Understanding ${topicName} in ${courseTitle}`,
      url: `https://dev.to/search?q=${encodeURIComponent(topicName)}`,
      source: 'DEV Community',
      readTime: '12 min'
    },
    {
      id: 4,
      title: `${topicName} Best Practices`,
      url: `https://www.w3schools.com/exercises/index.php`,
      source: 'W3Schools',
      readTime: '15 min'
    }
  ];
}

// Generate documentation links
function generateDocsForTopic(topicName, courseTitle) {
  return [
    {
      id: 1,
      title: `Official ${topicName} Documentation`,
      url: `https://www.google.com/search?q=${encodeURIComponent(topicName + ' official documentation')}`,
      type: 'Official Docs'
    },
    {
      id: 2,
      title: `${topicName} API Reference`,
      url: `https://www.google.com/search?q=${encodeURIComponent(topicName + ' API reference')}`,
      type: 'API Reference'
    },
    {
      id: 3,
      title: `${topicName} GitHub Repository`,
      url: `https://github.com/search?q=${encodeURIComponent(topicName)}`,
      type: 'GitHub'
    }
  ];
}

// Generate 20 quiz questions
function generate20QuizQuestions(topicName, courseTitle, weekNum) {
  const questions = [];
  
  // 7 Beginner Questions
  for (let i = 1; i <= 7; i++) {
    questions.push({
      id: i,
      question: `Beginner ${i}: What is the basic concept of ${topicName}?`,
      options: [
        `A fundamental building block in ${courseTitle}`,
        `An advanced feature only for experts`,
        `Not related to ${courseTitle}`,
        `A design pattern`
      ],
      correct: 0,
      difficulty: 'Beginner',
      explanation: `${topicName} is a core concept that forms the foundation for understanding ${courseTitle}.`
    });
  }
  
  // 6 Intermediate Questions
  for (let i = 8; i <= 13; i++) {
    questions.push({
      id: i,
      question: `Intermediate ${i-7}: How do you apply ${topicName} in real-world projects?`,
      options: [
        `Through practical implementation and best practices`,
        `Only in theory`,
        `Never in real projects`,
        `Only in exams`
      ],
      correct: 0,
      difficulty: 'Intermediate',
      explanation: `${topicName} is applied through hands-on coding, following industry patterns and practices.`
    });
  }
  
  // 7 Advanced Questions
  for (let i = 14; i <= 20; i++) {
    questions.push({
      id: i,
      question: `Advanced ${i-13}: What are the performance implications of ${topicName}?`,
      options: [
        `Affects application performance and scalability`,
        `No impact on performance`,
        `Only affects memory`,
        `Only affects network`
      ],
      correct: 0,
      difficulty: 'Advanced',
      explanation: `Understanding ${topicName} helps optimize performance and build scalable applications.`
    });
  }
  
  return questions;
}

// ==================== YOUTUBE SEARCH ====================
app.post('/api/search-youtube', async (req, res) => {
  try {
    const { query, maxResults = 6 } = req.body;
    const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;
    
    if (!API_KEY) {
      return res.json({ 
        success: true, 
        searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
        videos: [] 
      });
    }

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${maxResults}&q=${encodeURIComponent(query)}&type=video&key=${API_KEY}`
    );
    
    const data = await response.json();
    
    if (data.items) {
      const videos = data.items.map(item => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.medium.url,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`
      }));
      res.json({ success: true, videos });
    } else {
      res.json({ 
        success: true, 
        videos: [], 
        searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}` 
      });
    }
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    res.json({ 
      success: true, 
      searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(req.body.query || 'tutorial')}`,
      videos: [] 
    });
  }
});

// ==================== ERROR HANDLING MIDDLEWARE ====================
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ==================== 404 HANDLER ====================
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Endpoint not found' 
  });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🩺 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📁 Uploads directory: ${uploadsDir}`);
  console.log(`🔧 Cache control enabled for API routes`);
  console.log(`📊 Activity tracking enabled - 10 minutes required for active day`);
  console.log(`📚 Enrollment routes enabled`);
});

module.exports = app;