// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch courses from backend
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/courses');
        const data = await response.json();
        
        if (data.success) {
          setCourses(data.data);
        } else {
          // Fallback to sample courses if backend fails
          setCourses([
            { id: 1, title: 'Web Development', description: 'HTML, CSS, JavaScript, React', icon: '⎔' },
            { id: 2, title: 'Data Science', description: 'Python, ML, AI Fundamentals', icon: '📊' },
            { id: 3, title: 'Mobile Development', description: 'iOS, Android, React Native', icon: '📱' },
            { id: 4, title: 'Cybersecurity', description: 'Network Security, Ethical Hacking', icon: '🔒' },
            { id: 5, title: 'Cloud Computing', description: 'AWS, Azure, Google Cloud', icon: '☁️' },
            { id: 6, title: 'Artificial Intelligence', description: 'Deep Learning, Neural Networks', icon: '⚡' }
          ]);
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
        // Fallback to sample courses
        setCourses([
          { id: 1, title: 'Web Development', description: 'HTML, CSS, JavaScript, React', icon: '⎔' },
          { id: 2, title: 'Data Science', description: 'Python, ML, AI Fundamentals', icon: '📊' },
          { id: 3, title: 'Mobile Development', description: 'iOS, Android, React Native', icon: '📱' },
          { id: 4, title: 'Cybersecurity', description: 'Network Security, Ethical Hacking', icon: '🔒' },
          { id: 5, title: 'Cloud Computing', description: 'AWS, Azure, Google Cloud', icon: '☁️' },
          { id: 6, title: 'Artificial Intelligence', description: 'Deep Learning, Neural Networks', icon: '⚡' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleCourseSelect = (course) => {
    navigate('/quiz', { state: { selectedCourse: course } });
  };

  const formatUsername = () => {
    if (!user?.name) return 'USER';
    return user.name.replace(/\s+/g, '').toUpperCase(); // Clean, uppercase username
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="hero-section">
        <h1 className="hero-title">
          PATH<span className="ai-text">AI</span>
        </h1>

        <div className="welcome-message">
          <span className="welcome-greeting">WELCOME,</span>
          <span className="username-large">{formatUsername()}</span>
        </div>

        <p className="hero-tagline">YOUR JOURNEY TO MASTERY BEGINS HERE</p>
      </div>

      {/* Courses Section */}
      <div className="courses-section">
        <h2 className="courses-title">Available Learning Paths</h2>
        <div className="courses-grid">
          {courses.map((course) => (
            <div
              key={course.id}
              className="course-card"
              onClick={() => handleCourseSelect(course)}
            >
              <div className="course-icon">{course.icon}</div>
              <h3 className="course-title">{course.title}</h3>
              <p className="course-description">{course.description}</p>
              <button className="start-btn">Start →</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;