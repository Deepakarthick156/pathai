// API utility for making requests to backend
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const api = {
  // Auth endpoints
  login: (email, password) => 
    fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then(res => res.json()),
  
  register: (userData) => 
    fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    }).then(res => res.json()),
  
  // Courses endpoints
  getCourses: () => 
    fetch(`${API_URL}/courses`).then(res => res.json()),
  
  getCourseById: (id) => 
    fetch(`${API_URL}/courses/${id}`).then(res => res.json()),
};