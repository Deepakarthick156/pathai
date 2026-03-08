// Add this at the top with other imports
const Quiz = require('../models/Quiz');
const { generateQuizQuestions } = require('../services/aiQuizGenerator');

// Create new course with auto-generated AI quiz (admin only)
app.post('/api/admin/courses', isAdmin, async (req, res) => {
  try {
    const { title, description, icon, category, level, duration, modules } = req.body;

    // Validate required fields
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
      // Use fallback quiz generator if AI fails
      const { getFallbackQuestions } = require('../services/aiQuizGenerator');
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