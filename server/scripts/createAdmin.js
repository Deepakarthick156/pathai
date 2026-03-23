// server/scripts/createAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pathai');
    
    console.log('📡 Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@pathai.com' });
    
    if (existingAdmin) {
      console.log('✅ Admin already exists:');
      console.log(`   Email: admin@pathai.com`);
      console.log(`   Password: [hashed]`);
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Create admin user
    const admin = new User({
      name: 'Admin User',
      email: 'admin@pathai.com',
      password: hashedPassword,
      role: 'admin',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      registeredAt: new Date(),
      stats: {
        quizzesTaken: 0,
        quizzesPassed: 0,
        topicsCompleted: 0,
        completedCourses: 0,
        currentStreak: 0,
        longestStreak: 0,
        totalHours: 0,
        rank: 'Admin'
      }
    });

    await admin.save();

    console.log('\n✅ Admin user created successfully!');
    console.log('📧 Email: admin@pathai.com');
    console.log('🔑 Password: admin123');
    console.log('\n⚠️  Please change the password after first login!');

  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

createAdmin();