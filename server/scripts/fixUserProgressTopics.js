// server/scripts/fixUserProgressTopics.js
const mongoose = require('mongoose');
const UserProgress = require('../models/UserProgress');
const Course = require('../models/Course');
require('dotenv').config();

const fixUserProgressTopics = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai');
    console.log('✅ Connected to MongoDB');

    // Get all user progress records
    const allProgress = await UserProgress.find({});
    console.log(`📊 Found ${allProgress.length} user progress records`);

    let fixedCount = 0;

    for (const progress of allProgress) {
      console.log(`\n🔍 Checking user ${progress.userId} for course ${progress.courseId} (${progress.courseName})`);
      
      // Find the corresponding course
      const course = await Course.findOne({ id: progress.courseId });
      
      if (!course) {
        console.log(`   ❌ Course not found for ID ${progress.courseId}`);
        continue;
      }

      console.log(`   ✅ Found course: ${course.title}`);
      
      let totalTopics = 0;
      const updatedModules = [];
      let needsUpdate = false;

      // Check if course has modules
      if (course.modules && course.modules.length > 0) {
        console.log(`   Course has ${course.modules.length} modules`);
        
        // For each module in the course
        course.modules.forEach((courseModule, moduleIndex) => {
          const weekNumber = moduleIndex + 1;
          
          // Find existing module in user progress
          const existingModule = progress.modules.find(m => m.week === weekNumber);
          
          const moduleTopics = [];
          
          // Create topics from course module
          if (courseModule.topics && courseModule.topics.length > 0) {
            courseModule.topics.forEach((topic, topicIndex) => {
              // Check if this topic already exists in user progress
              let topicExists = false;
              let topicCompleted = false;
              
              if (existingModule) {
                const existingTopic = existingModule.topics.find(t => 
                  t.topicName === topic || 
                  t.topicId === `week${weekNumber}-topic${topicIndex + 1}`
                );
                if (existingTopic) {
                  topicExists = true;
                  topicCompleted = existingTopic.completed || false;
                }
              }
              
              moduleTopics.push({
                topicId: `week${weekNumber}-topic${topicIndex + 1}`,
                topicName: topic,
                description: `Learn and master ${topic}`,
                completed: topicCompleted,
                quizPassed: topicCompleted,
                quizScore: topicCompleted ? 100 : 0,
                quizAttempts: topicCompleted ? 1 : 0,
                completedAt: topicCompleted ? new Date() : null,
                videos: [],
                articles: [],
                docs: [],
                quizQuestions: []
              });
              
              if (topicCompleted) totalTopics++;
            });
          }
          
          // Count total topics in this module
          const moduleTotalTopics = courseModule.topics?.length || 0;
          
          // Calculate completed topics in this module
          const completedInModule = moduleTopics.filter(t => t.completed).length;
          
          updatedModules.push({
            week: weekNumber,
            title: courseModule.name || `Week ${weekNumber}`,
            focus: courseModule.focus || 'Master the concepts',
            status: moduleIndex === 0 ? 'available' : 
                   (completedInModule === moduleTotalTopics && moduleTotalTopics > 0) ? 'completed' :
                   completedInModule > 0 ? 'in-progress' : 'locked',
            progress: moduleTotalTopics > 0 ? (completedInModule / moduleTotalTopics) * 100 : 0,
            topics: moduleTopics,
            practicalTasks: []
          });
          
          if (!existingModule || JSON.stringify(existingModule.topics) !== JSON.stringify(moduleTopics)) {
            needsUpdate = true;
          }
        });
        
        // Calculate overall progress
        let totalCompleted = 0;
        let totalTopicCount = 0;
        updatedModules.forEach(module => {
          module.topics.forEach(topic => {
            if (topic.completed) totalCompleted++;
          });
          totalTopicCount += module.topics.length;
        });
        
        const overallProgress = totalTopicCount > 0 ? (totalCompleted / totalTopicCount) * 100 : 0;
        
        // Check if course should be marked as completed
        let status = progress.status;
        if (totalCompleted === totalTopicCount && totalTopicCount > 0) {
          status = 'completed';
        } else if (totalCompleted > 0) {
          status = 'in-progress';
        } else {
          status = 'in-progress';
        }
        
        if (needsUpdate) {
          // Update the progress record
          progress.modules = updatedModules;
          progress.totalTopicsCount = totalTopicCount;
          progress.completedTopicsCount = totalCompleted;
          progress.progress = overallProgress;
          progress.status = status;
          
          await progress.save();
          fixedCount++;
          
          console.log(`   ✅ Fixed: ${totalCompleted}/${totalTopicCount} topics completed`);
        } else {
          console.log(`   ✅ Already correct: ${progress.completedTopicsCount || 0}/${progress.totalTopicsCount || 0} topics`);
        }
      } else {
        console.log(`   ⚠️ Course has no modules, skipping`);
      }
    }

    console.log(`\n🎉 Fixed ${fixedCount} user progress records`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

fixUserProgressTopics();