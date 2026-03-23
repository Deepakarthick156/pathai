// server/scripts/fixAllUsersAssessment.js
const mongoose = require('mongoose');
const UserProgress = require('../models/UserProgress');
require('dotenv').config();

const fixAllUsersAssessment = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai');
    console.log('✅ Connected to MongoDB');

    // Find all progress records
    const allProgress = await UserProgress.find({});
    console.log(`📊 Found ${allProgress.length} total progress records`);

    let fixedCount = 0;
    let alreadyCorrectCount = 0;

    for (const progress of allProgress) {
      console.log(`\n🔍 Checking user ${progress.userId} for course ${progress.courseId} (${progress.courseName})`);
      
      if (!progress.quizScores || progress.quizScores.length === 0) {
        console.log(`   ❌ No quiz scores found`);
        continue;
      }

      // Map quiz titles to quiz numbers
      const quizMap = [];
      
      progress.quizScores.forEach((quiz, index) => {
        let quizNumber = null;
        const title = quiz.quizTitle?.toLowerCase() || '';
        
        // Map based on content patterns
        if (title.includes('fundamentals') || title.includes('part 1') || title.includes('quiz 1')) {
          quizNumber = 1;
        } else if (title.includes('machine learning') || title.includes('part 2') || title.includes('quiz 2')) {
          quizNumber = 2;
        } else if (title.includes('neural networks') || title.includes('part 3') || title.includes('quiz 3')) {
          quizNumber = 3;
        } else if (title.includes('deep learning') || title.includes('part 4') || title.includes('quiz 4')) {
          quizNumber = 4;
        } else if (title.includes('week 1') || title.includes('quiz 5')) {
          quizNumber = 5;
        } else if (title.includes('week 2') || title.includes('quiz 6')) {
          quizNumber = 6;
        } else if (title.includes('week 3') || title.includes('quiz 7')) {
          quizNumber = 7;
        } else if (title.includes('final') || title.includes('quiz 8')) {
          quizNumber = 8;
        }
        
        quizMap.push({ index, original: quiz.quizTitle, mapped: quizNumber });
      });

      console.log('   Quiz mapping:');
      quizMap.forEach(q => {
        console.log(`   ${q.index + 1}. "${q.original}" → Quiz ${q.mapped || 'unknown'}`);
      });

      // Get unique assessment quizzes (1-4)
      const assessmentQuizzes = [...new Set(
        quizMap
          .map(q => q.mapped)
          .filter(num => num !== null && num >= 1 && num <= 4)
      )].sort((a, b) => a - b);

      console.log(`   ✅ Assessment quizzes found:`, assessmentQuizzes);

      // Check if all 4 assessment quizzes are present
      const hasAllFour = [1, 2, 3, 4].every(num => assessmentQuizzes.includes(num));

      if (hasAllFour) {
        if (!progress.assessmentCompleted) {
          // Fix by setting assessmentCompleted to true
          progress.assessmentCompleted = true;
          await progress.save();
          fixedCount++;
          console.log(`   ✅ FIXED: Set assessmentCompleted = true for course ${progress.courseId}`);
          
          // Also fix any duplicate/mislabeled quizzes if needed
          let quizFixed = false;
          
          // Ensure we have exactly one of each quiz number by removing duplicates
          const seen = new Set();
          const uniqueQuizScores = [];
          
          progress.quizScores.forEach(quiz => {
            const num = quizMap.find(q => q.original === quiz.quizTitle)?.mapped;
            if (num && !seen.has(num)) {
              seen.add(num);
              uniqueQuizScores.push(quiz);
              quizFixed = true;
            } else if (!num) {
              // Keep quizzes that couldn't be mapped
              uniqueQuizScores.push(quiz);
            }
          });
          
          if (quizFixed && uniqueQuizScores.length !== progress.quizScores.length) {
            progress.quizScores = uniqueQuizScores;
            await progress.save();
            console.log(`   ✅ Also removed ${progress.quizScores.length - uniqueQuizScores.length} duplicate quizzes`);
          }
        } else {
          alreadyCorrectCount++;
          console.log(`   ✅ Already has assessmentCompleted = true`);
        }
      } else {
        console.log(`   ❌ Missing assessment quizzes:`, [1,2,3,4].filter(n => !assessmentQuizzes.includes(n)));
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   Total records: ${allProgress.length}`);
    console.log(`   Fixed records: ${fixedCount}`);
    console.log(`   Already correct: ${alreadyCorrectCount}`);
    console.log(`   Still incomplete: ${allProgress.length - fixedCount - alreadyCorrectCount}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

fixAllUsersAssessment();