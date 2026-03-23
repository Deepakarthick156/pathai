// src/components/ActivityCalendar.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './ActivityCalendar.css';

const ActivityCalendar = () => {
  const { getToken } = useAuth();
  const [activityData, setActivityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [stats, setStats] = useState({
    totalActiveDays: 0,
    currentStreak: 0,
    maxStreak: 0,
    todayMinutes: 0,
    todayIsActive: false,
    minutesNeeded: 10
  });
  const [calendarMonths, setCalendarMonths] = useState([]);

  useEffect(() => {
    fetchActivityData();
    
    // Track activity every minute
    const interval = setInterval(trackActivity, 60000);
    trackActivity();
    
    return () => clearInterval(interval);
  }, []);

  const trackActivity = async () => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:5000/api/activity/track', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setStats(prev => ({
          ...prev,
          todayMinutes: data.data.totalActiveMinutes,
          todayIsActive: data.data.isActiveDay,
          minutesNeeded: Math.max(0, 10 - data.data.totalActiveMinutes)
        }));
        
        // Refresh calendar data to update colors
        fetchActivityData();
      }
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  };

  const fetchActivityData = async () => {
    try {
      const token = getToken();
      const response = await fetch('http://localhost:5000/api/activity/calendar', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setActivityData(data.data.activityMap);
        setStats(prev => ({
          ...prev,
          totalActiveDays: data.data.stats.totalActiveDays,
          currentStreak: data.data.stats.currentStreak,
          maxStreak: data.data.stats.maxStreak
        }));
        generateCalendar(data.data.activityMap);
      }
    } catch (error) {
      console.error('Error fetching activity data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCalendar = (activityMap) => {
    // Use local date functions to avoid UTC issues
    const today = new Date();
    // Fix timezone by using local date
    const localToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const months = [];
    
    // Get last 5 months (NOV 2025 to MAR 2026)
    for (let i = 4; i >= 0; i--) {
      const date = new Date(localToday.getFullYear(), localToday.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthName = date.toLocaleString('default', { month: 'short' }).toUpperCase();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      
      // Get first day of month (0 = Sunday, 1 = Monday)
      let firstDayOfMonth = new Date(year, month, 1).getDay();
      // Convert to Monday-based (Monday = 0, Sunday = 6)
      firstDayOfMonth = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
      
      // Create matrix
      const matrix = [];
      let week = new Array(7).fill(null);
      
      // Fill days
      for (let d = 1; d <= daysInMonth; d++) {
        const dayDate = new Date(year, month, d);
        // Create date string in YYYY-MM-DD format using local date
        const yearStr = dayDate.getFullYear();
        const monthStr = String(dayDate.getMonth() + 1).padStart(2, '0');
        const dayStr = String(dayDate.getDate()).padStart(2, '0');
        const dateString = `${yearStr}-${monthStr}-${dayStr}`;
        
        const dayData = activityMap[dateString] || { count: 0, level: 0 };
        
        // Get day of week and convert to Monday-based
        let dayOfWeek = dayDate.getDay();
        dayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        
        // Check if this is today (using local date comparison)
        const isToday = d === localToday.getDate() && 
                        month === localToday.getMonth() && 
                        year === localToday.getFullYear();
        
        // If starting new week
        if (dayOfWeek === 0 && d > 1) {
          matrix.push(week);
          week = new Array(7).fill(null);
        }
        
        week[dayOfWeek] = {
          date: dayDate,
          dateString,
          day: d,
          count: dayData.count || 0,
          level: dayData.level || 0,
          isToday
        };
      }
      
      // Push last week
      matrix.push(week);
      
      // Remove empty trailing weeks
      while (matrix.length > 0 && matrix[matrix.length - 1].every(cell => cell === null)) {
        matrix.pop();
      }
      
      months.push({
        name: monthName,
        year,
        matrix
      });
    }
    
    setCalendarMonths(months);
  };

  const getActivityColor = (level) => {
    const colors = {
      0: '#ebedf0',  // No activity
      1: '#9be9a8',  // Level 1 (10-29 min)
      2: '#40c463',  // Level 2 (30-59 min)
      3: '#30a14e',  // Level 3 (60-119 min)
      4: '#216e39'   // Level 4 (120+ min)
    };
    return colors[level] || colors[0];
  };

  const formatTooltip = (day) => {
    if (!day) return '';
    
    const dateStr = `${day.date.toLocaleString('default', { month: 'long' })} ${day.day}, ${day.date.getFullYear()}`;
    
    if (day.count === 0) {
      return `No activity on ${dateStr}`;
    }
    return `${day.count} minute${day.count !== 1 ? 's' : ''} of activity on ${dateStr}`;
  };

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  if (loading) {
    return (
      <div className="activity-calendar-loading">
        <div className="loading-spinner-small"></div>
      </div>
    );
  }

  return (
    <div className="activity-calendar">
      {/* Header Stats */}
      <div className="calendar-header">
        <div className="stats-line">
          <span className="active-days">📊 Active days: {stats.totalActiveDays}</span>
          <span className="separator">•</span>
          <span className="max-streak">🔥 Max streak: {stats.maxStreak}</span>
          <span className="separator">•</span>
          <span className="current-streak">📈 Current: {stats.currentStreak}</span>
        </div>
        <div className="today-progress">
          {stats.todayIsActive ? (
            <span className="today-active">✅ {stats.todayMinutes} minutes today - Active day!</span>
          ) : (
            <span className="today-inactive">
              ⏳ {stats.minutesNeeded} more minute{stats.minutesNeeded !== 1 ? 's' : ''} needed for today to count
            </span>
          )}
        </div>
      </div>

      {/* Matrix Calendar */}
      <div className="calendar-scroll">
        <div className="months-container">
          {calendarMonths.map((month, monthIndex) => (
            <div key={monthIndex} className="month-wrapper">
              {/* Month Header */}
              <div className="month-header">
                {month.name} {month.year}
              </div>
              
              {/* Weekday Headers */}
              <div className="weekdays-row">
                {weekDays.map((day, dayIndex) => (
                  <div key={dayIndex} className="weekday-cell">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Matrix Grid */}
              <div className="month-matrix">
                {month.matrix.map((week, weekIndex) => (
                  <div key={weekIndex} className="week-row">
                    {week.map((day, dayIndex) => (
                      <div key={dayIndex} className="day-cell">
                        {day ? (
                          <div
                            className={`activity-square ${day.isToday ? 'today' : ''}`}
                            style={{ backgroundColor: getActivityColor(day.level) }}
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                          >
                            <span className="day-number">{day.day}</span>
                            {hoveredDay?.dateString === day.dateString && (
                              <div className="tooltip">
                                {formatTooltip(day)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="empty-square"></div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              
              {/* Spacing between months */}
              {monthIndex < calendarMonths.length - 1 && (
                <div className="month-spacer"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="calendar-footer">
        <div className="legend">
          <span className="legend-label">Less</span>
          <div className="legend-colors">
            <div className="color-box" style={{ backgroundColor: '#ebedf0' }}></div>
            <div className="color-box" style={{ backgroundColor: '#9be9a8' }}></div>
            <div className="color-box" style={{ backgroundColor: '#40c463' }}></div>
            <div className="color-box" style={{ backgroundColor: '#30a14e' }}></div>
            <div className="color-box" style={{ backgroundColor: '#216e39' }}></div>
          </div>
          <span className="legend-label">More</span>
        </div>
      </div>
    </div>
  );
};

export default ActivityCalendar;