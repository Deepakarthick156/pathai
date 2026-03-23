// server/routes/progress.js
const express = require('express');
const router = express.Router();
const UserProgress = require('../models/UserProgress');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Get dashboard stats
router.get('/dashboard-stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    const progress = await UserProgress.find({ userId });
    
    // Calculate quiz stats
    let totalQuizzes = 0;
    let passedQuizzes = 0;
    let totalScore = 0;
    let totalMinutes = 0;
    
    progress.forEach(course => {
      if (course.quizScores) {
        course.quizScores.forEach(quiz => {
          totalQuizzes++;
          if (quiz.passed) passedQuizzes++;
          totalScore += quiz.percentage || 0;
        });
      }
      totalMinutes += course.timeSpent || 0;
    });

    const averageScore = totalQuizzes > 0 ? totalScore / totalQuizzes : 0;
    const passRate = totalQuizzes > 0 ? (passedQuizzes / totalQuizzes) * 100 : 0;

    // Calculate topics completed
    let topicsCompleted = 0;
    progress.forEach(course => {
      topicsCompleted += course.completedTopicsCount || 0;
    });

    // Get in-progress and completed courses
    const inProgressCourses = progress.filter(p => p.status === 'in-progress').length;
    const completedCourses = progress.filter(p => p.status === 'completed').length;

    // Get recent quizzes
    const recentQuizzes = [];
    progress.forEach(course => {
      if (course.quizScores) {
        course.quizScores.forEach(quiz => {
          recentQuizzes.push({
            ...quiz.toObject(),
            courseName: course.courseName,
            courseId: course.courseId
          });
        });
      }
    });

    const sortedQuizzes = recentQuizzes
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 5);

    // Get current learning path
    const currentPath = progress.find(p => p.status === 'in-progress');

    res.json({
      success: true,
      data: {
        stats: {
          quizzesTaken: totalQuizzes,
          quizzesPassed: passedQuizzes,
          topicsCompleted: topicsCompleted,
          currentStreak: user?.stats?.currentStreak || 0,
          longestStreak: user?.stats?.longestStreak || 0,
          totalHours: Math.floor(totalMinutes / 60),
          averageScore: averageScore,
          passRate: passRate,
          rank: user?.stats?.rank || 'Beginner Learner',
          completedCourses,
          inProgressCourses,
          totalDaysOnPlatform: user?.totalDaysOnPlatform || 0
        },
        recentQuizzes: sortedQuizzes,
        currentPath: currentPath ? {
          id: currentPath.courseId,
          name: currentPath.courseName,
          level: currentPath.level,
          progress: currentPath.progress,
          startedDate: currentPath.startedAt,
          nextMilestone: currentPath.modules?.find(m => m.status === 'available' || m.status === 'in-progress')?.title || 'Getting Started'
        } : null,
        allProgress: progress
      }
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
});

module.exports = router;