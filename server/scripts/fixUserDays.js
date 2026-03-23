// server/scripts/fixUserDays.js
const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const fixUserDays = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai');
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find({});
    console.log(`📊 Found ${users.length} users`);

    let fixedCount = 0;

    for (const user of users) {
      if (user.registeredAt) {
        const registeredDate = new Date(user.registeredAt);
        const today = new Date();
        
        // Calculate days between registration and today
        const diffTime = Math.abs(today - registeredDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Days should be at least 1
        const correctDays = Math.max(1, diffDays);
        
        if (user.totalDaysOnPlatform !== correctDays) {
          console.log(`\n🔍 User: ${user.email}`);
          console.log(`   Registered: ${registeredDate.toDateString()}`);
          console.log(`   Current days: ${user.totalDaysOnPlatform}`);
          console.log(`   Correct days: ${correctDays}`);
          
          user.totalDaysOnPlatform = correctDays;
          await user.save();
          fixedCount++;
          console.log(`   ✅ Fixed`);
        }
      }
    }

    console.log(`\n🎉 Fixed ${fixedCount} users`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

fixUserDays();