// src/components/TopicItem.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './TopicItem.css';

const TopicItem = ({ topic, courseId, weekNumber, onComplete }) => {
  const { getToken } = useAuth();
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(topic.completed || false);

  const handleComplete = async () => {
    if (completed || completing) return;

    setCompleting(true);
    try {
      const token = getToken();
      
      const response = await fetch('http://localhost:5000/api/progress/complete-topic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId,
          weekNumber,
          topicId: topic.topicId,
          topicName: topic.topicName
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCompleted(true);
        if (onComplete) {
          onComplete(data.data);
        }
      }
    } catch (error) {
      console.error('Error completing topic:', error);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className={`topic-item ${completed ? 'completed' : ''}`}>
      <div className="topic-checkbox">
        <button 
          className={`checkbox-btn ${completed ? 'checked' : ''}`}
          onClick={handleComplete}
          disabled={completed || completing}
        >
          {completed ? '✓' : completing ? '...' : '○'}
        </button>
      </div>
      <div className="topic-content">
        <h4>{topic.topicName}</h4>
        {topic.description && <p>{topic.description}</p>}
      </div>
      {completed && <span className="completed-badge">Completed</span>}
    </div>
  );
};

export default TopicItem;