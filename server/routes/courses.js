// server/routes/courses.js
const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const UserProgress = require('../models/UserProgress');
const { auth, isAdmin } = require('../middleware/auth');

// Get all active courses
router.get('/', async (req, res) => {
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
router.get('/:id', async (req, res) => {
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

// ============ FIXED POPULAR COURSES ENDPOINT ============
// Get popular courses with REAL enrollment data
router.get('/analytics/popular', async (req, res) => {
  try {
    // Get all active courses
    const courses = await Course.find({ isActive: true });
    
    // For each course, count actual enrollments from userprogresses
    const popularCourses = await Promise.all(
      courses.map(async (course) => {
        // Count real enrollments from userprogresses collection
        const enrollmentCount = await UserProgress.countDocuments({ 
          courseId: course.id 
        });
        
        // Count completions
        const completionCount = await UserProgress.countDocuments({ 
          courseId: course.id,
          status: 'completed'
        });
        
        return {
          _id: course._id,
          id: course.id,
          title: course.title,
          category: course.category,
          icon: course.icon || '📚',
          enrolledCount: enrollmentCount, // Real enrollment count
          popularity: course.popularity || 0,
          rating: course.rating || 0,
          completions: completionCount
        };
      })
    );
    
    // Sort by real enrollment count (descending)
    popularCourses.sort((a, b) => b.enrolledCount - a.enrolledCount);
    
    console.log('Popular courses with real enrollments:', popularCourses.map(c => ({
      title: c.title,
      enrollments: c.enrolledCount
    })));
    
    res.json({
      success: true,
      data: popularCourses.slice(0, 10) // Return top 10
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

// Create new course (admin only)
router.post('/admin/courses', auth, isAdmin, async (req, res) => {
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

    res.status(201).json({
      success: true,
      message: 'Course created successfully!',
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
router.put('/admin/courses/:id', auth, isAdmin, async (req, res) => {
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
router.delete('/admin/courses/:id', auth, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    
    // Delete course
    await Course.deleteOne({ id: courseId });
    
    res.json({
      success: true,
      message: 'Course deleted successfully'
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

module.exports = router;