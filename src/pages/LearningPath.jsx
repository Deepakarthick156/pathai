// src/pages/LearningPath.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const LearningPath = () => {
  const [path, setPath] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get quiz results from localStorage
    const results = JSON.parse(localStorage.getItem('quizResults'));
    
    // Generate learning path based on results
    setTimeout(() => {
      generatePath(results);
    }, 1000); // Simulate AI processing
  }, []);

  const generatePath = (results) => {
    // This is where you'd implement your AI logic
    // For now, we'll create a simple rule-based path
    
    let recommendedPath = {
      frontend: {
        level: results.html === 'advanced' ? 'intermediate' : 'beginner',
        topics: []
      },
      backend: {
        level: 'beginner',
        topics: []
      },
      timeline: '3 months',
      resources: []
    };

    // Generate recommendations based on results
    if (results.html === 'beginner') {
      recommendedPath.frontend.topics.push(
        'HTML5 Fundamentals',
        'CSS Basics',
        'Responsive Design'
      );
    } else {
      recommendedPath.frontend.topics.push(
        'Advanced HTML/CSS',
        'CSS Frameworks',
        'Animations'
      );
    }

    if (results.javascript === 'beginner') {
      recommendedPath.frontend.topics.push(
        'JavaScript Basics',
        'DOM Manipulation',
        'ES6+ Features'
      );
    } else {
      recommendedPath.frontend.topics.push(
        'Advanced JavaScript',
        'Async Programming',
        'Design Patterns'
      );
    }

    // Add framework recommendations
    if (results.frameworks === 'none') {
      recommendedPath.frontend.topics.push('React.js Fundamentals');
    } else {
      recommendedPath.frontend.topics.push('Advanced React', 'State Management');
    }

    setPath(recommendedPath);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="container text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">AI is analyzing your results and creating your personalized learning path...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Your Personalized Learning Path</h2>
      
      {path && (
        <div className="row">
          <div className="col-md-8">
            <div className="card mb-4">
              <div className="card-header bg-primary text-white">
                <h4>Frontend Development Path</h4>
              </div>
              <div className="card-body">
                <h5>Your Level: {path.frontend.level}</h5>
                <h6 className="mt-4">Topics to Learn:</h6>
                <ul className="list-group">
                  {path.frontend.topics.map((topic, index) => (
                    <li key={index} className="list-group-item">
                      <input 
                        type="checkbox" 
                        className="form-check-input me-2" 
                        id={`topic-${index}`}
                      />
                      <label htmlFor={`topic-${index}`}>{topic}</label>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card">
              <div className="card-header bg-success text-white">
                <h4>Recommended Resources</h4>
              </div>
              <div className="card-body">
                <div className="list-group">
                  <a href="#" className="list-group-item list-group-item-action">
                    <h6>FreeCodeCamp - Responsive Web Design</h6>
                    <small>Free • 300 hours • Beginner friendly</small>
                  </a>
                  <a href="#" className="list-group-item list-group-item-action">
                    <h6>JavaScript.info - The Modern JavaScript Tutorial</h6>
                    <small>Free • Self-paced • Comprehensive</small>
                  </a>
                  <a href="#" className="list-group-item list-group-item-action">
                    <h6>React Official Tutorial</h6>
                    <small>Free • Official documentation • Hands-on</small>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card mb-4">
              <div className="card-header bg-info text-white">
                <h5>Path Summary</h5>
              </div>
              <div className="card-body">
                <p><strong>Estimated Time:</strong> {path.timeline}</p>
                <p><strong>Topics:</strong> {path.frontend.topics.length}</p>
                <p><strong>Difficulty:</strong> {path.frontend.level}</p>
                <hr />
                <Link to="/dashboard" className="btn btn-primary w-100 mb-2">
                  Go to Dashboard
                </Link>
                <Link to="/quiz" className="btn btn-outline-secondary w-100">
                  Retake Quiz
                </Link>
              </div>
            </div>

            <div className="card">
              <div className="card-header bg-warning">
                <h5>Next Steps</h5>
              </div>
              <div className="card-body">
                <ol className="list-group list-group-numbered">
                  <li className="list-group-item">Start with HTML/CSS basics</li>
                  <li className="list-group-item">Practice with small projects</li>
                  <li className="list-group-item">Learn JavaScript fundamentals</li>
                  <li className="list-group-item">Build a portfolio project</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningPath;