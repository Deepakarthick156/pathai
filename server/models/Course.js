const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  id: Number,
  title: String,
  description: String,
  icon: String,
  modules: Array
});

module.exports = mongoose.model('Course', courseSchema);