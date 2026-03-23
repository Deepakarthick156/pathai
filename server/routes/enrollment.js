// server/routes/enrollment.js
const express = require('express');
const router = express.Router();
const UserProgress = require('../models/UserProgress');
const Course = require('../models/Course');
const { auth } = require('../middleware/auth');

// ==================== ENROLL IN COURSE (UPDATED) ====================
router.post('/enroll', auth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user._id;

    console.log(`📝 Enrolling user ${userId} in course ${courseId}`);

    // Check if course exists
    const course = await Course.findOne({ id: parseInt(courseId) });
    if (!course) {
      console.log('❌ Course not found:', courseId);
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    let progress = await UserProgress.findOne({ userId, courseId: parseInt(courseId) });

    if (progress) {
      console.log('✅ Already enrolled');
      return res.json({
        success: true,
        message: 'Already enrolled',
        data: progress
      });
    }

    // ========== COPY TOPICS FROM COURSE TO USER PROGRESS ==========
    let totalTopics = 0;
    const modules = [];

    if (course.modules && course.modules.length > 0) {
      // Copy modules from course to user progress
      course.modules.forEach((module, index) => {
        const moduleTopics = [];
        
        // Create topics for this module
        if (module.topics && module.topics.length > 0) {
          module.topics.forEach((topic, topicIndex) => {
            moduleTopics.push({
              topicId: `week${index + 1}-topic${topicIndex + 1}`,
              topicName: topic,
              description: `Learn and master ${topic}`,
              completed: false,
              quizPassed: false,
              quizScore: 0,
              quizAttempts: 0,
              videos: [],
              articles: [],
              docs: [],
              quizQuestions: []
            });
          });
          totalTopics += module.topics.length;
        }

        modules.push({
          week: index + 1,
          title: module.name || `Week ${index + 1}`,
          focus: module.focus || 'Master the concepts',
          status: index === 0 ? 'available' : 'locked',
          progress: 0,
          topics: moduleTopics,
          practicalTasks: []
        });
      });
    } else {
      // Default modules if course has none
      console.log('⚠️ Course has no modules, creating default');
      totalTopics = 5;
      modules.push(
        {
          week: 1,
          title: 'Introduction',
          focus: 'Getting Started',
          status: 'available',
          progress: 0,
          topics: [
            {
              topicId: 'week1-topic1',
              topicName: 'Introduction to ' + course.title,
              description: 'Learn the fundamentals',
              completed: false,
              quizPassed: false,
              quizScore: 0,
              quizAttempts: 0,
              videos: [],
              articles: [],
              docs: [],
              quizQuestions: []
            }
          ]
        },
        {
          week: 2,
          title: 'Core Concepts',
          focus: 'Building Foundation',
          status: 'locked',
          progress: 0,
          topics: []
        },
        {
          week: 3,
          title: 'Advanced Topics',
          focus: 'Mastery',
          status: 'locked',
          progress: 0,
          topics: []
        }
      );
    }

    // Create new progress with topics from course
    progress = new UserProgress({
      userId,
      courseId: parseInt(course.id),
      courseName: course.title,
      level: course.level || 'Beginner',
      status: 'in-progress',
      progress: 0,
      assessmentCompleted: false,
      modules: modules,
      startedAt: new Date(),
      lastAccessed: new Date(),
      estimatedTime: course.duration || '4 weeks',
      totalTopicsCount: totalTopics,
      completedTopicsCount: 0,
      quizScores: []
    });

    await progress.save();

    // Update course enrolled count
    course.enrolledCount = (course.enrolledCount || 0) + 1;
    await course.save();

    console.log(`✅ User enrolled in ${course.title} with ${totalTopics} topics`);

    res.json({
      success: true,
      message: 'Successfully enrolled in course',
      data: progress
    });

  } catch (error) {
    console.error('❌ Error enrolling in course:', error);
    res.status(500).json({
      success: false,
      message: 'Error enrolling in course: ' + error.message
    });
  }
});

// ==================== GET USER'S ENROLLED COURSES ====================
router.get('/my-courses', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const enrollments = await UserProgress.find({ userId })
      .sort({ lastAccessed: -1 });

    console.log(`📚 Found ${enrollments.length} enrolled courses for user ${userId}`);

    res.json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollments'
    });
  }
});

// ==================== GET SPECIFIC COURSE PROGRESS ====================
router.get('/course/:courseId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const courseId = parseInt(req.params.courseId);
    
    const progress = await UserProgress.findOne({ userId, courseId });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Not enrolled in this course'
      });
    }

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Error fetching course progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course progress'
    });
  }
});

// ==================== UPDATE COURSE STATUS TO COMPLETED ====================
router.put('/complete/:courseId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const courseId = parseInt(req.params.courseId);
    
    const progress = await UserProgress.findOne({ userId, courseId });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    progress.status = 'completed';
    progress.progress = 100;
    progress.completedAt = new Date();
    
    // Mark all modules as completed
    progress.modules.forEach(module => {
      module.status = 'completed';
      module.progress = 100;
      
      // Mark all topics as completed
      module.topics.forEach(topic => {
        topic.completed = true;
        topic.quizPassed = true;
        topic.completedAt = new Date();
      });
    });

    progress.completedTopicsCount = progress.totalTopicsCount;
    
    await progress.save();

    console.log(`✅ Course ${courseId} marked as completed for user ${userId}`);

    res.json({
      success: true,
      message: 'Course marked as completed',
      data: progress
    });

  } catch (error) {
    console.error('Error completing course:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing course'
    });
  }
});

// ==================== COMPLETE ASSESSMENT ====================
router.post('/complete-assessment', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId, level, overallScore, strengths, weaknesses, quizResults } = req.body;

    console.log(`📝 Completing assessment for user ${userId} in course ${courseId}`);

    // Find user's progress
    let progress = await UserProgress.findOne({ userId, courseId: parseInt(courseId) });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Update progress with assessment results
    progress.level = level;
    progress.assessmentCompleted = true;
    progress.assessmentScore = overallScore;
    progress.strengths = strengths || [];
    progress.weaknesses = weaknesses || [];
    
    // Add quiz scores if not already present
    if (quizResults && quizResults.length > 0) {
      quizResults.forEach(newResult => {
        const exists = progress.quizScores.some(q => q.quizId === newResult.quizId);
        if (!exists) {
          progress.quizScores.push({
            quizId: newResult.quizId,
            quizTitle: newResult.quizTitle,
            score: newResult.score,
            totalQuestions: newResult.totalQuestions,
            percentage: newResult.score,
            passed: newResult.passed,
            completedAt: new Date()
          });
        }
      });
    }

    await progress.save();

    console.log(`✅ Assessment completed for course ${courseId}`);

    res.json({
      success: true,
      message: 'Assessment completed successfully',
      data: progress
    });

  } catch (error) {
    console.error('❌ Error completing assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing assessment: ' + error.message
    });
  }
});

// ==================== QUIZ SCORE WITH TOPIC COMPLETION ====================
router.post('/quiz-score', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId, quizId, quizTitle, score, totalQuestions, percentage, passed } = req.body;
    
    console.log(`📝 Processing quiz score for user ${userId}, course ${courseId}, quiz: ${quizTitle}`);
    
    const progress = await UserProgress.findOne({ userId, courseId: parseInt(courseId) });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Check if quiz already recorded
    const existingQuiz = progress.quizScores.find(q => q.quizId === quizId);
    
    if (!existingQuiz) {
      // Add quiz score
      progress.quizScores.push({
        quizId,
        quizTitle,
        score,
        totalQuestions,
        percentage,
        passed,
        completedAt: new Date()
      });
      
      console.log(`✅ Quiz score recorded for ${quizTitle}: ${percentage}%`);

      // ========== MARK TOPICS AS COMPLETED BASED ON QUIZ ==========
      if (passed) {
        let topicsMarked = 0;
        
        // Map quiz numbers to weeks and topics
        // Quiz 5 = Week 1 Quiz → mark Week 1 topics as completed
        if (quizTitle.includes('Week 1') || quizTitle.includes('Quiz 5')) {
          // Find Week 1 module
          const week1Module = progress.modules.find(m => m.week === 1);
          if (week1Module && week1Module.topics.length > 0) {
            week1Module.topics.forEach(topic => {
              if (!topic.completed) {
                topic.completed = true;
                topic.quizPassed = true;
                topic.completedAt = new Date();
                topicsMarked++;
              }
            });
            console.log(`✅ Marked ${topicsMarked} topics as completed for Week 1`);
          }
        }
        // Quiz 6 = Week 2 Quiz
        else if (quizTitle.includes('Week 2') || quizTitle.includes('Quiz 6')) {
          const week2Module = progress.modules.find(m => m.week === 2);
          if (week2Module && week2Module.topics.length > 0) {
            week2Module.topics.forEach(topic => {
              if (!topic.completed) {
                topic.completed = true;
                topic.quizPassed = true;
                topic.completedAt = new Date();
                topicsMarked++;
              }
            });
            console.log(`✅ Marked ${topicsMarked} topics as completed for Week 2`);
          }
        }
        // Quiz 7 = Week 3 Quiz
        else if (quizTitle.includes('Week 3') || quizTitle.includes('Quiz 7')) {
          const week3Module = progress.modules.find(m => m.week === 3);
          if (week3Module && week3Module.topics.length > 0) {
            week3Module.topics.forEach(topic => {
              if (!topic.completed) {
                topic.completed = true;
                topic.quizPassed = true;
                topic.completedAt = new Date();
                topicsMarked++;
              }
            });
            console.log(`✅ Marked ${topicsMarked} topics as completed for Week 3`);
          }
        }
        // Quiz 8 = Final Exam → mark all remaining topics
        else if (quizTitle.includes('Final') || quizTitle.includes('Quiz 8')) {
          progress.modules.forEach(module => {
            module.topics.forEach(topic => {
              if (!topic.completed) {
                topic.completed = true;
                topic.quizPassed = true;
                topic.completedAt = new Date();
                topicsMarked++;
              }
            });
          });
          console.log(`✅ Marked ${topicsMarked} remaining topics as completed for Final Exam`);
        }

        // Recalculate completed topics count
        let totalCompleted = 0;
        progress.modules.forEach(module => {
          module.topics.forEach(topic => {
            if (topic.completed) totalCompleted++;
          });
        });
        
        progress.completedTopicsCount = totalCompleted;
        console.log(`📊 Total completed topics now: ${progress.completedTopicsCount} / ${progress.totalTopicsCount}`);
        
        // Update overall progress percentage
        if (progress.totalTopicsCount > 0) {
          progress.progress = (progress.completedTopicsCount / progress.totalTopicsCount) * 100;
        }
        
        // Check if course is now completed
        if (progress.completedTopicsCount === progress.totalTopicsCount && progress.totalTopicsCount > 0) {
          progress.status = 'completed';
          progress.completedAt = new Date();
          console.log(`🎉 Course ${courseId} completed!`);
        }
      }
      
      await progress.save();
    } else {
      console.log(`ℹ️ Quiz already recorded for ${quizTitle}`);
    }

    res.json({
      success: true,
      message: 'Quiz score recorded',
      data: {
        completedTopics: progress.completedTopicsCount,
        totalTopics: progress.totalTopicsCount,
        courseStatus: progress.status
      }
    });

  } catch (error) {
    console.error('❌ Error recording quiz score:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording quiz score: ' + error.message
    });
  }
});

// ==================== RESET COURSE PROGRESS ====================
router.put('/reset/:courseId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const courseId = parseInt(req.params.courseId);
    
    console.log(`🔄 Attempting to reset course ${courseId} for user ${userId}`);

    const progress = await UserProgress.findOne({ userId, courseId });

    if (!progress) {
      console.log('❌ Enrollment not found');
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found. Please enroll in the course first.'
      });
    }

    console.log('📊 Current progress before reset:', {
      status: progress.status,
      progress: progress.progress,
      completedTopics: progress.completedTopicsCount,
      assessmentCompleted: progress.assessmentCompleted
    });

    // Reset progress to start fresh
    progress.status = 'in-progress';
    progress.progress = 0;
    progress.completedAt = null;
    progress.assessmentCompleted = false;
    progress.assessmentScore = null;
    progress.strengths = [];
    progress.weaknesses = [];
    
    // Reset all modules and topics
    progress.modules.forEach((module, index) => {
      module.status = index === 0 ? 'available' : 'locked';
      module.progress = 0;
      module.topics.forEach(topic => {
        topic.completed = false;
        topic.quizPassed = false;
        topic.quizScore = 0;
        topic.quizAttempts = 0;
        topic.completedAt = null;
      });
    });

    progress.completedTopicsCount = 0;
    progress.quizScores = [];
    progress.lastAccessed = new Date();
    
    await progress.save();

    console.log(`✅ Course ${courseId} reset successfully for user ${userId}`);
    console.log('📊 Progress after reset:', {
      status: progress.status,
      progress: progress.progress,
      completedTopics: progress.completedTopicsCount,
      assessmentCompleted: progress.assessmentCompleted
    });

    res.json({
      success: true,
      message: 'Course progress reset successfully. You can now relearn the course.',
      data: progress
    });

  } catch (error) {
    console.error('❌ Error resetting course:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting course: ' + error.message
    });
  }
});

// ==================== UNENROLL/DELETE COURSE ====================
router.delete('/unenroll/:courseId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const courseId = parseInt(req.params.courseId);
    
    console.log(`🗑️ Removing course ${courseId} for user ${userId}`);

    const result = await UserProgress.findOneAndDelete({ userId, courseId });

    if (!result) {
      console.log('❌ Enrollment not found');
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    console.log(`✅ Course ${courseId} removed successfully from user ${userId}`);

    res.json({
      success: true,
      message: 'Course removed from dashboard successfully'
    });

  } catch (error) {
    console.error('❌ Error removing course:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing course: ' + error.message
    });
  }
});

// ==================== UPDATE COURSE PROGRESS ====================
router.put('/progress/:courseId', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const courseId = parseInt(req.params.courseId);
    const { weekNumber, topicId, completed, quizScore, quizPassed } = req.body;
    
    const progress = await UserProgress.findOne({ userId, courseId });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    // Find and update the specific topic
    const week = progress.modules.find(w => w.week === weekNumber);
    if (week) {
      const topic = week.topics.find(t => t.topicId === topicId);
      if (topic) {
        if (completed !== undefined) {
          topic.completed = completed;
          if (completed) {
            topic.completedAt = new Date();
            progress.completedTopicsCount += 1;
          }
        }
        if (quizScore !== undefined) {
          topic.quizScore = quizScore;
          topic.quizAttempts += 1;
        }
        if (quizPassed !== undefined) {
          topic.quizPassed = quizPassed;
        }
      }

      // Update week progress
      const completedInWeek = week.topics.filter(t => t.completed).length;
      week.progress = week.topics.length > 0 ? (completedInWeek / week.topics.length) * 100 : 0;

      if (week.progress === 100) {
        week.status = 'completed';
        // Unlock next week
        const weekIndex = progress.modules.findIndex(w => w.week === weekNumber);
        if (weekIndex < progress.modules.length - 1) {
          progress.modules[weekIndex + 1].status = 'available';
        }
      } else if (week.progress > 0) {
        week.status = 'in-progress';
      }
    }

    // Update overall progress
    let totalCompleted = 0;
    let totalTopics = 0;
    progress.modules.forEach(w => {
      totalCompleted += w.topics.filter(t => t.completed).length;
      totalTopics += w.topics.length;
    });
    
    progress.progress = totalTopics > 0 ? (totalCompleted / totalTopics) * 100 : 0;
    progress.totalTopicsCount = totalTopics;
    progress.completedTopicsCount = totalCompleted;
    progress.lastAccessed = new Date();

    // Check if course is completed
    if (progress.progress === 100 && progress.status !== 'completed') {
      progress.status = 'completed';
      progress.completedAt = new Date();
    }

    await progress.save();

    console.log(`📊 Progress updated for course ${courseId}: ${Math.round(progress.progress)}%`);

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: {
        progress: progress.progress,
        status: progress.status,
        completedTopics: progress.completedTopicsCount,
        totalTopics: progress.totalTopicsCount
      }
    });

  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating progress: ' + error.message
    });
  }
});

module.exports = router;