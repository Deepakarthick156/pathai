// server/scripts/fixAssessmentData.js
const mongoose = require('mongoose');
const UserProgress = require('../models/UserProgress');
require('dotenv').config();

const fixAssessmentData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai');
    console.log('✅ Connected to MongoDB');

    // Find all progress records
    const allProgress = await UserProgress.find({});
    console.log(`📊 Found ${allProgress.length} progress records`);

    let fixedCount = 0;

    for (const progress of allProgress) {
      let updated = false;

      // Log what we're checking
      console.log(`\n🔍 Checking user ${progress.userId} for course ${progress.courseId} (${progress.courseName})`);
      
      if (progress.quizScores && progress.quizScores.length > 0) {
        console.log(`   Has ${progress.quizScores.length} quiz scores:`);
        
        // Log all quiz titles to see what we have
        progress.quizScores.forEach((q, index) => {
          console.log(`   ${index + 1}. ${q.quizTitle} (Quiz ${getQuizNumberFromTitle(q.quizTitle)})`);
        });

        const completedQuizzes = progress.quizScores
          .map(q => getQuizNumberFromTitle(q.quizTitle))
          .filter(q => q !== null && q <= 4); // Only assessment quizzes (1-4)

        const uniqueCompleted = [...new Set(completedQuizzes)];
        console.log(`   Assessment quizzes completed:`, uniqueCompleted);

        const allFourCompleted = [1, 2, 3, 4].every(num => uniqueCompleted.includes(num));

        // If all 4 are completed but assessmentCompleted is not true, fix it
        if (allFourCompleted) {
          if (!progress.assessmentCompleted) {
            progress.assessmentCompleted = true;
            updated = true;
            console.log(`   ✅ FIXED: Set assessmentCompleted = true for course ${progress.courseId}`);
          } else {
            console.log(`   ✅ Already has assessmentCompleted = true`);
          }
        } else {
          console.log(`   ❌ Does not have all 4 assessment quizzes completed`);
        }
      } else {
        console.log(`   ❌ No quiz scores found`);
      }

      if (updated) {
        await progress.save();
        fixedCount++;
        console.log(`   💾 Saved changes`);
      }
    }

    console.log(`\n🎉 Fixed ${fixedCount} records`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

// Helper function to extract quiz number from title
function getQuizNumberFromTitle(title) {
  if (!title) return null;
  
  // Try different patterns
  if (title.includes('Quiz 1') || title.includes('Quiz1')) return 1;
  if (title.includes('Quiz 2') || title.includes('Quiz2')) return 2;
  if (title.includes('Quiz 3') || title.includes('Quiz3')) return 3;
  if (title.includes('Quiz 4') || title.includes('Quiz4')) return 4;
  if (title.includes('Quiz 5') || title.includes('Quiz5')) return 5;
  if (title.includes('Quiz 6') || title.includes('Quiz6')) return 6;
  if (title.includes('Quiz 7') || title.includes('Quiz7')) return 7;
  if (title.includes('Quiz 8') || title.includes('Quiz8')) return 8;
  
  // Check for patterns like "AI Fundamentals - Part 1" (Quiz 1)
  if (title.toLowerCase().includes('fundamentals') || 
      title.toLowerCase().includes('part 1')) return 1;
  if (title.toLowerCase().includes('machine learning') || 
      title.toLowerCase().includes('part 2')) return 2;
  if (title.toLowerCase().includes('neural networks') || 
      title.toLowerCase().includes('part 3')) return 3;
  if (title.toLowerCase().includes('deep learning') || 
      title.toLowerCase().includes('part 4')) return 4;
  
  return null;
}

fixAssessmentData();