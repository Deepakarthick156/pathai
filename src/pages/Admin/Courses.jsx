// src/pages/Admin/Courses.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../../components/layout/Navbar';
import './Courses.css';

const Courses = () => {
  const navigate = useNavigate();
  const { user, getToken } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: '📚',
    category: 'Web Development',
    level: 'Beginner',
    duration: '8 weeks',
    modules: []
  });

  // Module form state
  const [currentModule, setCurrentModule] = useState({
    name: '',
    duration: '',
    topics: '',
    resources: ''
  });

  const categories = [
    'Web Development',
    'Data Science',
    'Mobile Development',
    'Cybersecurity',
    'Cloud Computing',
    'Artificial Intelligence',
    'Programming Languages',
    'Database',
    'DevOps',
    'Blockchain',
    'Game Development',
    'UI/UX Design'
  ];

  const levels = ['Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      setMessage({ type: 'error', text: 'Failed to fetch courses' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleModuleInputChange = (e) => {
    setCurrentModule({
      ...currentModule,
      [e.target.name]: e.target.value
    });
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addModule = () => {
    if (!currentModule.name) {
      setMessage({ type: 'error', text: 'Module name is required' });
      return;
    }

    const newModule = {
      name: currentModule.name,
      duration: currentModule.duration || '2 weeks',
      topics: currentModule.topics.split(',').map(t => t.trim()).filter(t => t),
      resources: currentModule.resources.split(',').map(r => r.trim()).filter(r => r)
    };

    setFormData({
      ...formData,
      modules: [...formData.modules, newModule]
    });

    // Clear module form
    setCurrentModule({
      name: '',
      duration: '',
      topics: '',
      resources: ''
    });
  };

  const removeModule = (index) => {
    const updatedModules = formData.modules.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      modules: updatedModules
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (!formData.title || !formData.description || !formData.category) {
        setMessage({ type: 'error', text: 'Please fill all required fields' });
        setLoading(false);
        return;
      }

      const courseData = {
        title: formData.title,
        description: formData.description,
        icon: formData.icon || '📚',
        category: formData.category,
        level: formData.level,
        duration: formData.duration,
        modules: formData.modules
      };

      const token = getToken();
      
      console.log('📡 Creating course:', courseData);

      const response = await fetch('http://localhost:5000/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseData)
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ 
          type: 'success', 
          text: `✅ ${data.message}` 
        });
        resetForm();
        fetchCourses();
        setShowModal(false);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to create course' });
      }
    } catch (error) {
      console.error('Error creating course:', error);
      setMessage({ type: 'error', text: 'Error connecting to server. Make sure backend is running.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      icon: course.icon || '📚',
      category: course.category,
      level: course.level,
      duration: course.duration,
      modules: course.modules || []
    });
    if (course.thumbnail) {
      setThumbnailPreview(course.thumbnail);
    }
    setShowModal(true);
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? This will also delete all its quizzes.')) {
      return;
    }

    setLoading(true);
    try {
      const token = getToken();
      const response = await fetch(`http://localhost:5000/api/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (data.success) {
        setMessage({ type: 'success', text: 'Course and all quizzes deleted successfully' });
        fetchCourses();
      } else {
        setMessage({ type: 'error', text: data.message || 'Delete failed' });
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setLoading(false);
    }
  };

  const handleViewQuizzes = (courseId) => {
    navigate(`/admin/courses/${courseId}`);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      icon: '📚',
      category: 'Web Development',
      level: 'Beginner',
      duration: '8 weeks',
      modules: []
    });
    setCurrentModule({
      name: '',
      duration: '',
      topics: '',
      resources: ''
    });
    setThumbnail(null);
    setThumbnailPreview(null);
    setEditingCourse(null);
    setShowModal(false);
  };

  const getThumbnailUrl = (thumbnailPath) => {
    if (!thumbnailPath) return null;
    if (thumbnailPath.startsWith('http')) return thumbnailPath;
    if (thumbnailPath.startsWith('data:')) return thumbnailPath;
    return `http://localhost:5000${thumbnailPath}`;
  };

  if (loading && !showModal) {
    return (
      <>
        <Navbar />
        <div className="admin-loading">
          <div className="loading-spinner"></div>
          <p>Loading courses...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="courses-admin-container">
        <div className="courses-header">
          <h1 className="courses-title">
            <span className="path-text">PATH</span>
            <span className="ai-text">AI</span>
            <span className="courses-subtitle"> - Course Management</span>
          </h1>
          <button className="add-course-btn" onClick={() => {
            resetForm();
            setShowModal(true);
          }}>
            + ADD NEW COURSE
          </button>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Course Grid */}
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <div className="course-thumbnail">
                {course.thumbnail ? (
                  <img src={getThumbnailUrl(course.thumbnail)} alt={course.title} />
                ) : (
                  <div className="thumbnail-placeholder">{course.icon || '📚'}</div>
                )}
                <span className="course-level">{course.level}</span>
              </div>
              <div className="course-info">
                <h3>{course.title}</h3>
                <p className="course-category">{course.category}</p>
                <p className="course-description">{course.description.substring(0, 100)}...</p>
                <div className="course-meta">
                  <span>⏱️ {course.duration}</span>
                  <span>📝 {course.quizzes?.length || 0}/5 Quizzes</span>
                  <span>📊 {course.enrolledCount || 0} enrolled</span>
                </div>
                <div className="course-actions">
                  <button 
                    onClick={() => handleViewQuizzes(course.id)} 
                    className="view-btn"
                    title="View and manage quizzes"
                  >
                    📋 Quizzes
                  </button>
                  <button 
                    onClick={() => handleEdit(course)} 
                    className="edit-btn"
                    title="Edit course"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(course.id)} 
                    className="delete-btn"
                    title="Delete course"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add/Edit Course Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => resetForm()}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
              
              <form onSubmit={handleSubmit} className="course-form">
                <div className="form-group">
                  <label>THUMBNAIL</label>
                  <div className="thumbnail-upload">
                    {thumbnailPreview ? (
                      <img src={thumbnailPreview} alt="Thumbnail preview" className="thumbnail-preview" />
                    ) : (
                      <div className="thumbnail-placeholder-large">{formData.icon}</div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="file-input"
                    />
                  </div>
                  <small>Max size: 5MB. Leave empty to keep current.</small>
                </div>

                <div className="form-group">
                  <label>TITLE *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Web Development Bootcamp"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>DESCRIPTION *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe what students will learn..."
                    rows="3"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>ICON</label>
                    <input
                      type="text"
                      name="icon"
                      value={formData.icon}
                      onChange={handleInputChange}
                      placeholder="📚"
                    />
                  </div>

                  <div className="form-group">
                    <label>CATEGORY *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange}>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>LEVEL</label>
                    <select name="level" value={formData.level} onChange={handleInputChange}>
                      {levels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>DURATION</label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      placeholder="e.g., 8 weeks"
                    />
                  </div>
                </div>

                <div className="modules-section">
                  <h3>Modules (Optional)</h3>
                  
                  {/* Module list */}
                  {formData.modules.map((module, index) => (
                    <div key={index} className="module-item">
                      <div className="module-header">
                        <h4>{module.name}</h4>
                        <button type="button" onClick={() => removeModule(index)} className="remove-module-btn">
                          ✕
                        </button>
                      </div>
                      <p className="module-duration">Duration: {module.duration}</p>
                      <p className="module-topics">Topics: {module.topics.join(', ')}</p>
                      {module.resources.length > 0 && (
                        <p className="module-resources">Resources: {module.resources.join(', ')}</p>
                      )}
                    </div>
                  ))}

                  {/* Add module form */}
                  <div className="add-module-form">
                    <h4>Add New Module</h4>
                    <div className="form-group">
                      <label>Module Name</label>
                      <input
                        type="text"
                        name="name"
                        value={currentModule.name}
                        onChange={handleModuleInputChange}
                        placeholder="e.g., JavaScript Fundamentals"
                      />
                    </div>

                    <div className="form-group">
                      <label>Duration</label>
                      <input
                        type="text"
                        name="duration"
                        value={currentModule.duration}
                        onChange={handleModuleInputChange}
                        placeholder="e.g., 2 weeks"
                      />
                    </div>

                    <div className="form-group">
                      <label>Topics (comma separated)</label>
                      <input
                        type="text"
                        name="topics"
                        value={currentModule.topics}
                        onChange={handleModuleInputChange}
                        placeholder="e.g., Variables, Functions, Arrays"
                      />
                    </div>

                    <div className="form-group">
                      <label>Resources (comma separated)</label>
                      <input
                        type="text"
                        name="resources"
                        value={currentModule.resources}
                        onChange={handleModuleInputChange}
                        placeholder="e.g., MDN Docs, JavaScript.info"
                      />
                    </div>

                    <button type="button" onClick={addModule} className="add-module-btn">
                      + Add Module
                    </button>
                  </div>
                </div>

                <div className="quiz-info-message">
                  <p>✨ <strong>Note:</strong> After creating the course, you can add 5 quizzes manually.</p>
                  <p>📝 Each quiz will have 5 questions (25 total questions per course).</p>
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={resetForm} className="cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn" disabled={loading}>
                    {loading ? 'Creating...' : (editingCourse ? 'Update Course' : 'Create Course')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Courses;