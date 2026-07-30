// server/routes/admin.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const { auth, isAdmin } = require('../middleware/auth');
const { generateAllQuizzesAtOnce } = require('../services/aiQuizGenerator');

// ==================== USER MANAGEMENT ====================

// Get all users (admin only)
router.get('/users', auth, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ 
      success: true, 
      count: users.length, 
      data: users 
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching users' 
    });
  }
});

// Get user stats (admin only)
router.get('/users/stats', auth, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const userCount = await User.countDocuments({ role: 'user' });
    const instructorCount = await User.countDocuments({ role: 'instructor' });
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const newUsersThisMonth = await User.countDocuments({
      registeredAt: { $gte: startOfMonth }
    });

    res.json({
      success: true,
      data: { 
        totalUsers, 
        adminCount, 
        userCount, 
        instructorCount,
        newUsersThisMonth 
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching user stats' 
    });
  }
});

// Update user role (admin only)
router.put('/users/:userId/role', auth, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot change your own role' 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.role = role;
    await user.save();

    res.json({ 
      success: true, 
      message: 'User role updated successfully' 
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating user role' 
    });
  }
});

// Delete user (admin only)
router.delete('/users/:userId', auth, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete your own account' 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    await User.deleteOne({ _id: userId });
    res.json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting user' 
    });
  }
});

// ==================== COURSE MANAGEMENT ====================

// Create course
router.post('/courses', auth, isAdmin, async (req, res) => {
  try {
    console.log('📥 Creating course:', req.body.title);
    
    const { title, description, icon, category, level, duration, modules } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide title, description, and category' 
      });
    }

    const lastCourse = await Course.findOne().sort({ id: -1 });
    const newId = lastCourse ? lastCourse.id + 1 : 1;

    const newCourse = new Course({
      id: newId,
      title: title.toUpperCase(),
      description,
      icon: icon?.trim() || getDefaultIcon(category),
      category,
      level: level || 'Beginner',
      duration: duration || '8 weeks',
      modules: modules || [],
      quizzes: [],
      isActive: true,
      popularity: 0,
      enrolledCount: 0,
      rating: 0,
      createdBy: req.user._id
    });

    await newCourse.save();
    console.log(`✅ Course created: ${title} (ID: ${newId})`);

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: newCourse
    });

  } catch (error) {
    console.error('❌ Error creating course:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error creating course: ' + error.message 
    });
  }
});

// Update course
router.put('/courses/:id', auth, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const updates = req.body;

    delete updates.id;
    delete updates._id;

    const course = await Course.findOneAndUpdate(
      { id: courseId },
      updates,
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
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
      message: 'Error updating course' 
    });
  }
});

// Delete course and its quizzes
router.delete('/courses/:id', auth, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    
    const course = await Course.findOne({ id: courseId });
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    await Quiz.deleteMany({ courseId: courseId });
    console.log(`✅ Deleted all quizzes for course ID: ${courseId}`);

    await Course.deleteOne({ id: courseId });
    console.log(`✅ Deleted course ID: ${courseId}`);

    res.json({ 
      success: true, 
      message: 'Course and all associated quizzes deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting course: ' + error.message 
    });
  }
});

// ==================== QUIZ MANAGEMENT ====================

// Add a quiz to a course
router.post('/courses/:courseId/quizzes', auth, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    const { quizNumber, quizType, title, difficulty, questions, passingScore, timeLimit } = req.body;

    console.log('📥 Adding quiz:', { 
      courseId, 
      quizNumber, 
      quizType, 
      title, 
      questionCount: questions.length 
    });

    // Validate input
    if (!title || !quizType || !difficulty || !questions) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide title, quizType, difficulty, and questions' 
      });
    }

    // Validate question count based on quiz number
    let expectedCount;
    let defaultPassingScore = 60;
    let defaultTimeLimit = 300;

    if (quizNumber <= 4) {
      expectedCount = 5; // Quizzes 1-4: 5 questions each
      defaultPassingScore = 60;
      defaultTimeLimit = 300; // 5 minutes
    } else if (quizNumber === 5) {
      expectedCount = 5; // Quiz 5: 5 questions
      defaultPassingScore = 60;
      defaultTimeLimit = 300; // 5 minutes
    } else if (quizNumber === 6) {
      expectedCount = 10; // Quiz 6: 10 questions
      defaultPassingScore = 65;
      defaultTimeLimit = 600; // 10 minutes
    } else if (quizNumber === 7) {
      expectedCount = 15; // Quiz 7: 15 questions
      defaultPassingScore = 65;
      defaultTimeLimit = 900; // 15 minutes
    } else if (quizNumber === 8) {
      expectedCount = 20; // Quiz 8: 20 questions
      defaultPassingScore = 70;
      defaultTimeLimit = 1200; // 20 minutes
    } else {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid quiz number. Must be between 1 and 8.' 
      });
    }

    if (questions.length !== expectedCount) {
      return res.status(400).json({ 
        success: false, 
        message: `Quiz ${quizNumber} should have ${expectedCount} questions (you provided ${questions.length})` 
      });
    }

    // Validate quiz number
    if (!quizNumber || quizNumber < 1 || quizNumber > 8) {
      return res.status(400).json({ 
        success: false, 
        message: 'Quiz number must be between 1 and 8' 
      });
    }

    // Validate quiz type based on number
    let expectedType;
    if (quizNumber <= 4) expectedType = 'assessment';
    else if (quizNumber === 5) expectedType = 'week1';
    else if (quizNumber === 6) expectedType = 'week2';
    else if (quizNumber >= 7) expectedType = 'week3';
    
    if (quizType !== expectedType) {
      return res.status(400).json({ 
        success: false, 
        message: `Quiz ${quizNumber} should be type: ${expectedType}` 
      });
    }

    // Check if course exists
    const course = await Course.findOne({ id: courseId });
    if (!course) {
      return res.status(404).json({ 
        success: false, 
        message: 'Course not found' 
      });
    }

    // Check if quiz number already exists
    const existingQuiz = await Quiz.findOne({ 
      courseId: courseId, 
      quizNumber: quizNumber 
    });
    
    if (existingQuiz) {
      return res.status(400).json({ 
        success: false, 
        message: `Quiz ${quizNumber} already exists for this course` 
      });
    }

    // Generate alternative versions for retries (skip for final exam)
    const versions = quizNumber === 8 ? [] : generateQuizVersions(questions);

    // Create the quiz
    const newQuiz = new Quiz({
      courseId: courseId,
      courseName: course.title,
      quizNumber: quizNumber,
      quizType: quizType,
      title: title,
      difficulty: difficulty,
      passingScore: passingScore || defaultPassingScore,
      timeLimit: timeLimit || defaultTimeLimit,
      questionCount: questions.length,
      questions: questions,
      versions: versions,
      createdBy: req.user._id,
      isActive: true
    });

    await newQuiz.save();
    console.log(`✅ Quiz ${quizNumber} saved with ID: ${newQuiz._id} (${questions.length} questions)`);

    // Update course's quizzes array
    await Course.updateOne(
      { id: courseId },
      { $addToSet: { quizzes: newQuiz._id } }
    );

    res.status(201).json({
      success: true,
      message: `Quiz ${quizNumber} added successfully with ${questions.length} questions`,
      data: newQuiz
    });

  } catch (error) {
    console.error('❌ Error adding quiz:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: `Quiz ${req.body.quizNumber} already exists. Please use a different quiz number.` 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: 'Error adding quiz: ' + error.message 
    });
  }
});

// Get all quizzes for a course
router.get('/courses/:courseId/quizzes', auth, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.courseId);
    
    const quizzes = await Quiz.find({ 
      courseId: courseId, 
      isActive: true 
    }).sort({ quizNumber: 1 });

    const course = await Course.findOne({ id: courseId }).select('title');

    res.json({
      success: true,
      course: {
        id: courseId,
        title: course?.title || 'Unknown',
        totalQuizzes: quizzes.length
      },
      quizzes: quizzes
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching quizzes' 
    });
  }
});

// Get single quiz by ID
router.get('/quizzes/:quizId', auth, isAdmin, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    
    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        message: 'Quiz not found' 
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
      message: 'Error fetching quiz' 
    });
  }
});

// ==================== FIXED QUIZ UPDATE ENDPOINT ====================
// Update a quiz - FIXED to properly save questions
router.put('/quizzes/:quizId', auth, isAdmin, async (req, res) => {
  try {
    const { quizId } = req.params;
    const { title, difficulty, passingScore, timeLimit, questions } = req.body;

    console.log('📝 Updating quiz:', { 
      quizId, 
      title, 
      questionCount: questions?.length 
    });

    // Validate input
    if (!title || !difficulty || !questions) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide title, difficulty, and questions' 
      });
    }

    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        message: 'Quiz not found' 
      });
    }

    // Update quiz fields
    quiz.title = title;
    quiz.difficulty = difficulty;
    quiz.passingScore = passingScore || quiz.passingScore;
    quiz.timeLimit = timeLimit || quiz.timeLimit;
    
    // IMPORTANT: Update questions and ensure correct field is properly set
    quiz.questions = questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correct: q.correct,  // Make sure this is being saved
      explanation: q.explanation || '',
      topic: q.topic || ''
    }));
    
    quiz.questionCount = questions.length;

    // Save the updated quiz
    await quiz.save();
    
    console.log(`✅ Quiz ${quizId} updated successfully`);
    console.log('Updated questions:', quiz.questions.map(q => ({
      id: q.id,
      correct: q.correct
    })));

    res.json({ 
      success: true, 
      message: 'Quiz updated successfully',
      data: quiz 
    });

  } catch (error) {
    console.error('❌ Error updating quiz:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating quiz: ' + error.message 
    });
  }
});

// Delete a quiz
router.delete('/quizzes/:quizId', auth, isAdmin, async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ 
        success: false, 
        message: 'Quiz not found' 
      });
    }

    await Course.updateOne(
      { id: quiz.courseId },
      { $pull: { quizzes: quizId } }
    );

    await Quiz.deleteOne({ _id: quizId });

    res.json({ 
      success: true, 
      message: 'Quiz deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting quiz: ' + error.message 
    });
  }
});

// ==================== DASHBOARD STATS ====================

router.get('/dashboard/stats', auth, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments({ isActive: true });
    const totalQuizzes = await Quiz.countDocuments({ isActive: true });
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const newUsersThisMonth = await User.countDocuments({
      registeredAt: { $gte: startOfMonth }
    });

    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    const popularCourses = await Course.find({ isActive: true })
      .sort({ enrolledCount: -1, popularity: -1 })
      .limit(5)
      .select('title category icon enrolledCount popularity');

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalCourses,
          totalQuizzes,
          newUsersThisMonth,
          adminCount: await User.countDocuments({ role: 'admin' })
        },
        recentUsers,
        popularCourses
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching dashboard stats' 
    });
  }
});

// ==================== HELPER FUNCTIONS ====================

function generateQuizVersions(originalQuestions) {
  const versions = [];
  const versionLetters = ['B', 'C'];
  
  versionLetters.forEach(letter => {
    const shuffled = [...originalQuestions].sort(() => Math.random() - 0.5);
    const versionQuestions = shuffled.map((q, index) => ({
      id: index + 1,
      question: q.question,
      options: [...q.options].sort(() => Math.random() - 0.5),
      correct: 0,
      explanation: q.explanation
    }));
    
    versions.push({
      version: letter,
      questions: versionQuestions
    });
  });
  
  return versions;
}

function getDefaultIcon(category) {
  const icons = {
    'Web Development': '⎔',
    'Data Science': '📊',
    'Mobile Development': '📱',
    'Cybersecurity': '🔒',
    'Cloud Computing': '☁️',
    'Artificial Intelligence': '⚡',
    'Programming Languages': '💻',
    'Database': '🗄️',
    'DevOps': '⚙️',
    'Blockchain': '⛓️',
    'Game Development': '🎮',
    'UI/UX Design': '🎨'
  };
  return icons[category] || '📚';
}

async function generateAndSaveQuizzes(courseId, courseName, courseDescription, userId) {
  try {
    console.log(`🤖 Requesting all 8 quizzes for ${courseName} in a single prompt...`);
    const quizData = await generateAllQuizzesAtOnce(courseName, courseDescription);
    
    if (!quizData || !quizData.quizzes || quizData.quizzes.length === 0) {
      throw new Error("No quizzes were returned from the bulk generator");
    }

    const quizIds = [];
    // Ensure we process exactly 8 quizzes or whatever was returned if it's less. 
    // We map the returned structure into our database schema.
    const expectedTypes = ['assessment', 'assessment', 'assessment', 'assessment', 'week1', 'week2', 'week3', 'week3'];

    for (let i = 0; i < quizData.quizzes.length; i++) {
      if (i >= 8) break; // We only need 8 quizzes maximum
      
      const qData = quizData.quizzes[i];
      const quizNum = i + 1;
      const qType = expectedTypes[i] || 'assessment';

      // Format questions for DB
      const formattedQuestions = qData.questions.map((q, qIndex) => ({
        id: qIndex + 1,
        question: q.question,
        options: q.options,
        correct: q.correct !== undefined ? q.correct : 0,
        explanation: q.explanation || ''
      }));

      const versions = quizNum === 8 ? [] : generateQuizVersions(formattedQuestions);

      const newQuiz = new Quiz({
        courseId: courseId,
        courseName: courseName,
        quizNumber: quizNum,
        quizType: qType,
        title: qData.title || `Quiz ${quizNum}`,
        difficulty: qData.difficulty || 'Beginner',
        passingScore: qData.passingPercentage || 60,
        timeLimit: qData.timeLimit || 300,
        questionCount: formattedQuestions.length,
        questions: formattedQuestions,
        versions: versions,
        createdBy: userId,
        isActive: true
      });

      await newQuiz.save();
      quizIds.push(newQuiz._id);
    }

    await Course.updateOne(
      { id: courseId },
      { $set: { quizzes: quizIds } }
    );
    console.log(`✅ All auto-generated quizzes saved successfully for course ${courseId}`);
  } catch (error) {
    console.error('❌ Error in auto-generating quizzes:', error);
  }
}

module.exports = router;