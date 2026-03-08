const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '📚'
  },
  thumbnail: {
    type: String,
    default: null
  },
  category: {
    type: String,
    enum: ['Web Development', 'Data Science', 'Mobile Development', 'Cybersecurity', 'Cloud Computing', 'Artificial Intelligence'],
    required: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  duration: {
    type: String,
    default: '4 weeks'
  },
  modules: [{
    name: String,
    duration: String,
    topics: [String],
    resources: [String]
  }],
  popularity: {
    type: Number,
    default: 0
  },
  enrolledCount: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Auto-increment id field
courseSchema.pre('save', async function(next) {
  if (this.isNew) {
    const lastCourse = await mongoose.model('Course').findOne().sort({ id: -1 });
    this.id = lastCourse ? lastCourse.id + 1 : 1;
  }
  next();
});

module.exports = mongoose.model('Course', courseSchema);