// src/components/achievements/AchievementPopup.jsx
import React, { useEffect } from 'react';
import './AchievementPopup.css';

const AchievementPopup = ({ achievement, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="achievement-popup">
      <div className="achievement-icon">{achievement.badge}</div>
      <div className="achievement-content">
        <h4>Achievement Unlocked!</h4>
        <p className="achievement-name">{achievement.name}</p>
        <p className="achievement-desc">{achievement.description}</p>
      </div>
    </div>
  );
};

export default AchievementPopup;