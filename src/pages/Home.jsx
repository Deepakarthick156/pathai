// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { user, getToken } = useAuth();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [showSearch, setShowSearch] = useState(false);

  // Get unique categories from courses
  const categories = ['All', ...new Set(courses.map(course => course.category))];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    fetchCourses();
    if (user) {
      fetchEnrolledCourses();
    }
  }, [user]);

  useEffect(() => {
    filterCourses();
  }, [searchTerm, selectedCategory, selectedLevel, courses]);

  const fetchCourses = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(data.data);
        setFilteredCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:5000/api/enrollment/my-courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setEnrolledCourses(data.data);
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter courses based on search and filters
  const filterCourses = () => {
    let filtered = [...courses];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(course => 
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.category.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    // Level filter
    if (selectedLevel !== 'All') {
      filtered = filtered.filter(course => course.level === selectedLevel);
    }

    setFilteredCourses(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedLevel('All');
  };

  // Check if assessment quizzes (1-4) are completed
  const getAssessmentStatus = (courseId) => {
    const enrolled = enrolledCourses.find(c => c.courseId === courseId);
    if (!enrolled) return { completed: false, nextQuiz: 1, count: 0 };
    
    if (enrolled.assessmentCompleted === true) {
      return { completed: true, nextQuiz: 5, count: 4 };
    }
    
    if (!enrolled.quizScores || enrolled.quizScores.length === 0) {
      return { completed: false, nextQuiz: 1, count: 0 };
    }
    
    const completedQuizzes = enrolled.quizScores
      .map(q => {
        const title = q.quizTitle?.toLowerCase() || '';
        if (title.includes('fundamentals') || title.includes('part 1') || title.includes('quiz 1')) return 1;
        if (title.includes('machine learning') || title.includes('part 2') || title.includes('quiz 2')) return 2;
        if (title.includes('neural networks') || title.includes('part 3') || title.includes('quiz 3')) return 3;
        if (title.includes('deep learning') || title.includes('part 4') || title.includes('quiz 4')) return 4;
        return null;
      })
      .filter(q => q !== null);

    const uniqueCompleted = [...new Set(completedQuizzes)];
    const allFourCompleted = [1, 2, 3, 4].every(num => uniqueCompleted.includes(num));

    return {
      completed: allFourCompleted,
      nextQuiz: uniqueCompleted.length + 1,
      count: uniqueCompleted.length
    };
  };

  // Check if learning path quizzes (5-8) are completed
  const getLearningPathStatus = (courseId) => {
    const enrolled = enrolledCourses.find(c => c.courseId === courseId);
    if (!enrolled?.quizScores) return { completed: false, nextQuiz: 5, count: 0 };
    
    const completedQuizzes = enrolled.quizScores
      .map(q => {
        const title = q.quizTitle?.toLowerCase() || '';
        if (title.includes('week 1') || title.includes('quiz 5')) return 5;
        if (title.includes('week 2') || title.includes('quiz 6')) return 6;
        if (title.includes('week 3') || title.includes('quiz 7')) return 7;
        if (title.includes('final') || title.includes('quiz 8')) return 8;
        return null;
      })
      .filter(q => q !== null);

    const uniqueCompleted = [...new Set(completedQuizzes)];
    const nextQuiz = [5, 6, 7, 8].find(q => !uniqueCompleted.includes(q)) || 8;

    return {
      completed: uniqueCompleted.includes(8),
      nextQuiz,
      count: uniqueCompleted.length
    };
  };

  const handleEnroll = async (course) => {
    try {
      setEnrolling(true);
      const token = getToken();

      const response = await fetch('http://localhost:5000/api/enrollment/enroll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId: course.id })
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchEnrolledCourses();
        alert(`✅ Enrolled in ${course.title}!`);
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleCourseAction = (course) => {
    const enrolled = enrolledCourses.find(c => c.courseId === course.id);
    
    if (!enrolled) {
      handleEnroll(course);
      return;
    }

    const assessment = getAssessmentStatus(course.id);
    const learningPath = getLearningPathStatus(course.id);

    if (!assessment.completed) {
      navigate('/quiz', { 
        state: { 
          course: { id: course.id, title: course.title },
          mode: 'assessment',
          startFrom: assessment.nextQuiz
        } 
      });
    } 
    else if (assessment.completed && !learningPath.completed) {
      navigate('/learning-path-result', {
        state: {
          course: { id: course.id, title: course.title },
          fromHome: true
        }
      });
    }
    else {
      navigate('/learning-path-result', {
        state: {
          course: { id: course.id, title: course.title },
          review: true
        }
      });
    }
  };

  const getButtonText = (courseId) => {
    const enrolled = enrolledCourses.find(c => c.courseId === courseId);
    if (!enrolled) return 'ENROLL';
    
    const assessment = getAssessmentStatus(courseId);
    const learningPath = getLearningPathStatus(courseId);
    
    if (!assessment.completed) {
      return assessment.count > 0 ? 'RESUME ASSESSMENT' : 'START COURSE';
    } else if (assessment.completed && !learningPath.completed) {
      return 'CONTINUE LEARNING';
    } else {
      return 'REVIEW COURSE';
    }
  };

  const isCourseEnrolled = (courseId) => {
    return enrolledCourses.some(c => c.courseId === courseId);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading courses...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="home-container">
        <div className="welcome-section">
          <h1 className="welcome-title">
            WELCOME, <span className="username">{user?.name?.toUpperCase() || 'GUEST'}</span>
          </h1>
          <p className="welcome-subtitle">YOUR JOURNEY TO MASTERY BEGINS HERE</p>
        </div>

        {/* Search Section */}
        <div className="search-section">
          <div className="search-header">
            <h2 className="section-title">AVAILABLE LEARNING PATHS</h2>
            <button 
              className="search-toggle-btn"
              onClick={() => setShowSearch(!showSearch)}
            >
              {showSearch ? '🔍 Hide Search' : '🔍 Search Courses'}
            </button>
          </div>

          {showSearch && (
            <div className="search-container">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search courses by title, description, or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button 
                    className="clear-search"
                    onClick={() => setSearchTerm('')}
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="filter-controls">
                <div className="filter-group">
                  <label>Category:</label>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="filter-select"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label>Level:</label>
                  <select 
                    value={selectedLevel} 
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="filter-select"
                  >
                    {levels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                {(searchTerm || selectedCategory !== 'All' || selectedLevel !== 'All') && (
                  <button 
                    className="clear-filters-btn"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="results-count">
                Found {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
              </div>
            </div>
          )}
        </div>

        {/* Courses Grid */}
        <div className="courses-section">
          {filteredCourses.length > 0 ? (
            <div className="courses-grid">
              {filteredCourses.map(course => {
                const enrolled = isCourseEnrolled(course.id);
                const assessment = getAssessmentStatus(course.id);
                const learningPath = getLearningPathStatus(course.id);
                const buttonText = getButtonText(course.id);
                
                let buttonClass = 'start-btn';
                if (buttonText.includes('CONTINUE')) buttonClass = 'continue-btn';
                if (buttonText.includes('REVIEW')) buttonClass = 'review-btn';
                if (buttonText === 'ENROLL') buttonClass = 'enroll-btn';
                
                return (
                  <div key={course.id} className="course-card">
                    <div className="course-header">
                      <h3 className="course-title">{course.title}</h3>
                      {learningPath.completed && (
                        <span className="status-badge completed">✓ COMPLETED</span>
                      )}
                    </div>
                    <p className="course-category">{course.category}</p>
                    <p className="course-description">{course.description}</p>
                    <div className="course-meta">
                      <span>⏱️ {course.duration}</span>
                      <span>📊 {course.level}</span>
                    </div>
                    
                    <div className="course-actions">
                      {!enrolled && (
                        <button 
                          className="enroll-btn"
                          onClick={() => handleCourseAction(course)}
                          disabled={enrolling}
                        >
                          {enrolling ? 'ENROLLING...' : 'ENROLL'}
                        </button>
                      )}

                      {enrolled && (
                        <>
                          <button className="enrolled-btn" disabled>✓ ENROLLED</button>
                          <button 
                            className={`action-btn ${buttonClass}`}
                            onClick={() => handleCourseAction(course)}
                          >
                            {buttonText} →
                          </button>
                        </>
                      )}
                    </div>

                    {enrolled && !assessment.completed && assessment.count > 0 && (
                      <div className="progress-indicator">
                        Assessment: {assessment.count}/4 completed
                      </div>
                    )}

                    {enrolled && assessment.completed && !learningPath.completed && (
                      <div className="progress-indicator">
                        Course Progress: Week {Math.ceil(learningPath.count / 2) + 1}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <p>No courses found matching your criteria.</p>
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Home;