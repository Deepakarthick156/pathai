// AI Service with real OpenAI and Gemini APIs
import axios from 'axios';

// Configuration - Load from environment variables
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const YOUTUBE_API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;
const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;

// Choose which AI provider to use
const AI_PROVIDER = 'groq';

// Log API key status (for debugging)
console.log('🔑 API Keys Status:', {
  openai: OPENAI_API_KEY ? '✅ Present' : '❌ Missing',
  gemini: GEMINI_API_KEY ? '✅ Present' : '❌ Missing',
  youtube: YOUTUBE_API_KEY ? '✅ Present' : '❌ Missing'
});

/**
 * Generate personalized learning path using real AI API
 */
export const generateLearningPath = async (courseName, score, totalQuestions, userLevel = null) => {
  try {
    console.log('🎯 Generating learning path for:', { courseName, score, totalQuestions });
    
    // Calculate percentage and determine level
    const percentage = (score / totalQuestions) * 100;
    
    let level = userLevel || 'beginner';
    if (!userLevel) {
      if (percentage >= 80) level = 'advanced';
      else if (percentage >= 50) level = 'intermediate';
      else level = 'beginner';
    }

    // Create prompt for AI
    const prompt = `Create a detailed personalized learning path for "${courseName}" at ${level} level.
    
    Student Performance:
    - Score: ${score}/${totalQuestions} (${percentage}%)
    - Current Level: ${level}
    
    Return a VALID JSON object with this exact structure (no markdown, no additional text):
    {
      "title": "Catchy title with emoji based on level (🌱 for beginner, 🚀 for intermediate, ⚡ for advanced)",
      "description": "Brief inspiring description of what the student will learn",
      "modules": [
        {
          "name": "Module name",
          "duration": "X weeks",
          "topics": ["topic1", "topic2", "topic3", "topic4"],
          "resources": ["resource1", "resource2", "resource3"]
        }
      ],
      "projects": [
        {
          "name": "Project name",
          "description": "Brief project description",
          "difficulty": "Beginner/Intermediate/Advanced"
        }
      ],
      "nextLevel": "Next level name (what to study after this)",
      "estimatedTime": "X weeks total",
      "skills": ["skill1", "skill2", "skill3", "skill4"]
    }

    IMPORTANT: 
    - Include 3-4 modules
    - Make it practical and actionable
    - Use relevant technologies for ${courseName}
    - Return ONLY the JSON, no other text`;

    let learningPath;

    if (AI_PROVIDER === 'groq') {
      learningPath = await generateWithGroq(prompt);
    } else if (AI_PROVIDER === 'openai') {
      learningPath = await generateWithOpenAI(prompt);
    } else {
      learningPath = await generateWithGemini(prompt);
    }

    // Validate the response has required fields
    if (!learningPath || !learningPath.modules || !learningPath.projects) {
      throw new Error('Invalid learning path structure from AI');
    }

    console.log('✅ Learning path generated successfully:', learningPath.title);
    return learningPath;

  } catch (error) {
    console.error('❌ AI Generation Error:', error.message);
    console.log('⚠️ Using fallback learning path');
    return getFallbackLearningPath(courseName, score, totalQuestions);
  }
};

/**
 * Generate with Groq API
 */
const generateWithGroq = async (prompt) => {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational AI that creates personalized learning paths. You ALWAYS respond with valid JSON only, no markdown formatting, no explanations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 4500,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleanedContent);
  } catch (error) {
    console.error('❌ Groq API Error:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Generate with OpenAI API
 */
const generateWithOpenAI = async (prompt) => {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error('OpenAI API key is missing');
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo', // Using a more available model
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational AI that creates personalized learning paths. You ALWAYS respond with valid JSON only, no markdown formatting, no explanations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    if (!response.data?.choices?.[0]?.message?.content) {
      throw new Error('Invalid OpenAI response structure');
    }

    const content = response.data.choices[0].message.content;
    // Clean the response (remove any markdown if present)
    const cleanedContent = content.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleanedContent);

  } catch (error) {
    console.error('❌ OpenAI API Error:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Generate with Google Gemini API - FIXED VERSION
 */
const generateWithGemini = async (prompt) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is missing');
    }

    console.log('📡 Calling Gemini API...');

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `You are an expert educational AI that creates personalized learning paths. You ALWAYS respond with valid JSON only, no markdown formatting, no explanations.\n\n${prompt}`
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
          topP: 0.95,
          topK: 40
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    // Check for errors in response
    if (response.data?.error) {
      throw new Error(response.data.error.message || 'Gemini API error');
    }

    if (!response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Unexpected Gemini response:', response.data);
      throw new Error('Invalid Gemini response structure');
    }

    let content = response.data.candidates[0].content.parts[0].text;
    console.log('📥 Raw Gemini response:', content.substring(0, 100) + '...');
    
    // Clean the response (remove markdown code blocks if present)
    content = content.replace(/```json\n?|\n?```/g, '').trim();
    
    // Try to extract JSON if it's wrapped in other text
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      content = jsonMatch[0];
    }
    
    return JSON.parse(content);

  } catch (error) {
    console.error('❌ Gemini API Error:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get real YouTube video suggestions
 */
export const getYouTubeSuggestions = async (courseName, level, topic = '') => {
  try {
    if (!YOUTUBE_API_KEY) {
      console.warn('⚠️ YouTube API key not found, using fallback videos');
      return getFallbackVideos(courseName, level);
    }

    // Build search query
    const searchTerms = [courseName, level];
    if (topic) searchTerms.push(topic);
    searchTerms.push('tutorial', 'course');
    
    const searchQuery = searchTerms.join(' ').trim();
    
    console.log('🔍 Searching YouTube for:', searchQuery);

    // Search for videos
    const searchResponse = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: searchQuery,
        maxResults: 8,
        type: 'video',
        videoDuration: 'medium',
        relevanceLanguage: 'en',
        order: 'relevance',
        key: YOUTUBE_API_KEY
      }
    });

    if (!searchResponse.data.items || searchResponse.data.items.length === 0) {
      console.log('⚠️ No YouTube videos found, using fallback');
      return getFallbackVideos(courseName, level);
    }

    // Get video IDs
    const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');

    // Get video details (duration, statistics)
    const detailsResponse = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        part: 'contentDetails,statistics',
        id: videoIds,
        key: YOUTUBE_API_KEY
      }
    });

    // Create a map of video details by ID
    const detailsMap = {};
    if (detailsResponse.data.items) {
      detailsResponse.data.items.forEach(item => {
        detailsMap[item.id] = item;
      });
    }

    // Combine search results with video details
    const videos = searchResponse.data.items.map((item) => {
      const videoId = item.id.videoId;
      const details = detailsMap[videoId] || {};
      
      return {
        id: videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        description: item.snippet.description,
        thumbnail: item.snippet.thumbnails.medium.url,
        publishedAt: item.snippet.publishedAt,
        duration: formatDuration(details.contentDetails?.duration),
        views: details.statistics?.viewCount || 'N/A',
        likes: details.statistics?.likeCount || 'N/A'
      };
    });

    return videos;

  } catch (error) {
    console.error('❌ YouTube API Error:', error.response?.data || error.message);
    return getFallbackVideos(courseName, level);
  }
};

/**
 * Format YouTube duration (ISO 8601 to readable format)
 */
const formatDuration = (isoDuration) => {
  if (!isoDuration) return 'N/A';
  
  const matches = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!matches) return 'N/A';
  
  const hours = matches[1] ? parseInt(matches[1]) : 0;
  const minutes = matches[2] ? parseInt(matches[2]) : 0;
  const seconds = matches[3] ? parseInt(matches[3]) : 0;
  
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 && hours === 0) parts.push(`${seconds}s`);
  
  return parts.join(' ') || 'N/A';
};

/**
 * Search for specific topics within a course
 */
export const searchYouTubeVideos = async (courseName, query, maxResults = 4) => {
  try {
    if (!YOUTUBE_API_KEY) {
      console.warn('⚠️ YouTube API key not found');
      return [];
    }

    const searchQuery = `${courseName} ${query}`;
    
    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: searchQuery,
        maxResults: maxResults,
        type: 'video',
        videoDuration: 'medium',
        key: YOUTUBE_API_KEY
      }
    });

    if (!response.data.items) return [];

    return response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails.medium.url,
      description: item.snippet.description
    }));

  } catch (error) {
    console.error('❌ YouTube Search Error:', error);
    return [];
  }
};

/**
 * Enhanced fallback learning path (when API fails)
 */
const getFallbackLearningPath = (courseName, score, totalQuestions) => {
  const percentage = (score / totalQuestions) * 100;
  let level = 'beginner';
  let emoji = '🌱';
  let levelName = 'Beginner';
  
  if (percentage >= 80) {
    level = 'advanced';
    emoji = '⚡';
    levelName = 'Advanced';
  } else if (percentage >= 50) {
    level = 'intermediate';
    emoji = '🚀';
    levelName = 'Intermediate';
  }

  // Course-specific fallback paths
  const fallbackPaths = {
    'Web Development': {
      beginner: {
        title: '🌱 Web Development Fundamentals',
        description: 'Master the core building blocks of web development. Perfect for beginners!',
        modules: [
          {
            name: 'HTML5 & CSS3 Essentials',
            duration: '2 weeks',
            topics: ['HTML document structure', 'Semantic HTML', 'CSS selectors', 'Box model', 'Flexbox', 'CSS Grid', 'Responsive design'],
            resources: ['MDN Web Docs', 'CSS Tricks', 'FreeCodeCamp', 'W3Schools']
          },
          {
            name: 'JavaScript Fundamentals',
            duration: '3 weeks',
            topics: ['Variables & Data Types', 'Functions & Scope', 'Arrays & Objects', 'DOM Manipulation', 'Events', 'ES6+ Features', 'Async JavaScript'],
            resources: ['JavaScript.info', 'Eloquent JavaScript', 'You Dont Know JS', 'FreeCodeCamp']
          },
          {
            name: 'Version Control & Tools',
            duration: '1 week',
            topics: ['Git basics', 'GitHub', 'Command line', 'Package managers', 'Browser dev tools'],
            resources: ['Git Documentation', 'GitHub Skills', 'Pro Git Book']
          },
          {
            name: 'Build Your First Website',
            duration: '2 weeks',
            topics: ['Project setup', 'HTML structure', 'CSS styling', 'JavaScript interactions', 'Deployment'],
            resources: ['Project-based tutorials', 'YouTube tutorials', 'Documentation']
          }
        ],
        projects: [
          { name: 'Personal Portfolio Website', description: 'Build a responsive portfolio to showcase your work', difficulty: 'Beginner' },
          { name: 'Landing Page Clone', description: 'Clone a popular website landing page', difficulty: 'Beginner' },
          { name: 'Interactive To-Do App', description: 'Create a to-do app with JavaScript', difficulty: 'Beginner' }
        ],
        nextLevel: '🚀 Intermediate Web Development',
        estimatedTime: '8 weeks',
        skills: ['HTML5', 'CSS3', 'JavaScript', 'Git', 'Responsive Design', 'DOM Manipulation', 'Problem Solving']
      },
      intermediate: {
        title: '🚀 Intermediate Web Development',
        description: 'Level up with modern frameworks and full-stack development.',
        modules: [
          {
            name: 'React.js Deep Dive',
            duration: '4 weeks',
            topics: ['Components & Props', 'State & Lifecycle', 'Hooks', 'React Router', 'Context API', 'Custom Hooks', 'Performance Optimization'],
            resources: ['React Docs', 'Epic React', 'Full Stack Open', 'React Tutorial']
          },
          {
            name: 'Node.js & Express',
            duration: '3 weeks',
            topics: ['Node.js basics', 'Express framework', 'RESTful APIs', 'Middleware', 'Error handling', 'File system', 'Authentication'],
            resources: ['Node.js Docs', 'Express Guide', 'REST API Tutorial', 'JWT Introduction']
          },
          {
            name: 'Database Integration',
            duration: '3 weeks',
            topics: ['MongoDB with Mongoose', 'SQL basics', 'Database design', 'CRUD operations', 'Data validation', 'Relationships'],
            resources: ['MongoDB University', 'PostgreSQL Tutorial', 'Prisma Documentation']
          },
          {
            name: 'Full Stack Project',
            duration: '2 weeks',
            topics: ['API integration', 'State management', 'Authentication flow', 'Deployment', 'Testing'],
            resources: ['Project tutorials', 'Documentation', 'Stack Overflow']
          }
        ],
        projects: [
          { name: 'Task Management App', description: 'Full-stack task manager with user authentication', difficulty: 'Intermediate' },
          { name: 'Blog Platform', description: 'Create a blog with CRUD operations and comments', difficulty: 'Intermediate' },
          { name: 'E-commerce Store', description: 'Build a product catalog with cart functionality', difficulty: 'Intermediate' }
        ],
        nextLevel: '⚡ Advanced Web Development',
        estimatedTime: '12 weeks',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'JWT', 'Full Stack Development']
      },
      advanced: {
        title: '⚡ Advanced Web Development',
        description: 'Master advanced concepts and become a senior developer.',
        modules: [
          {
            name: 'Advanced React Patterns',
            duration: '3 weeks',
            topics: ['Render props', 'Higher-order components', 'Compound components', 'Custom hooks deep dive', 'Performance optimization', 'Code splitting', 'Server components'],
            resources: ['Advanced React Patterns', 'React Performance', 'Kent C. Dodds Blog']
          },
          {
            name: 'TypeScript Mastery',
            duration: '2 weeks',
            topics: ['TypeScript fundamentals', 'Interfaces & Types', 'Generics', 'Utility types', 'TypeScript with React', 'Advanced type patterns'],
            resources: ['TypeScript Handbook', 'TypeScript Deep Dive', 'React TypeScript Cheatsheet']
          },
          {
            name: 'Testing & Quality',
            duration: '2 weeks',
            topics: ['Unit testing with Jest', 'React Testing Library', 'E2E with Cypress', 'TDD', 'Code coverage', 'Performance testing'],
            resources: ['Jest Docs', 'Testing Library', 'Cypress Docs', 'Testing JavaScript']
          },
          {
            name: 'DevOps & Architecture',
            duration: '3 weeks',
            topics: ['CI/CD pipelines', 'Docker', 'Cloud deployment', 'Microservices', 'System design', 'Security best practices', 'Monitoring'],
            resources: ['Docker Curriculum', 'AWS Basics', 'DevOps Roadmap', 'System Design Interview']
          }
        ],
        projects: [
          { name: 'Real-time Chat Application', description: 'Build with WebSockets and real-time features', difficulty: 'Advanced' },
          { name: 'SaaS Platform', description: 'Multi-tenant app with subscription management', difficulty: 'Advanced' },
          { name: 'Open Source Contribution', description: 'Contribute to a popular open source project', difficulty: 'Advanced' }
        ],
        nextLevel: '🎯 System Design & Architecture',
        estimatedTime: '10 weeks',
        skills: ['TypeScript', 'Testing', 'Docker', 'AWS', 'System Design', 'Performance', 'Architecture']
      }
    },
    'Data Science': {
      beginner: {
        title: '📊 Data Science Fundamentals',
        description: 'Start your data science journey with Python and essential libraries.',
        modules: [
          {
            name: 'Python for Data Science',
            duration: '3 weeks',
            topics: ['Python basics', 'Data structures', 'Functions', 'File handling', 'NumPy basics'],
            resources: ['Python.org', 'Kaggle Learn', 'DataCamp']
          }
        ],
        projects: [
          { name: 'Data Analysis Project', description: 'Analyze a real dataset', difficulty: 'Beginner' }
        ],
        nextLevel: '🤖 Intermediate Data Science',
        estimatedTime: '3 weeks',
        skills: ['Python', 'NumPy', 'Pandas']
      }
    }
  };

  // Return course-specific path if available, otherwise generate a generic one
  if (fallbackPaths[courseName] && fallbackPaths[courseName][level]) {
    return fallbackPaths[courseName][level];
  }

  // Generic fallback for any course
  return {
    title: `${emoji} ${courseName} - ${levelName} Learning Path`,
    description: `A comprehensive ${levelName.toLowerCase()} level learning path for ${courseName}.`,
    modules: [
      {
        name: `${courseName} Fundamentals`,
        duration: '2-3 weeks',
        topics: [`Introduction to ${courseName}`, 'Core concepts', 'Basic tools and setup', 'Best practices'],
        resources: ['Official documentation', 'Online tutorials', 'Practice exercises']
      },
      {
        name: `Hands-on ${courseName} Projects`,
        duration: '2-3 weeks',
        topics: ['Building real projects', 'Problem-solving', 'Debugging', 'Optimization'],
        resources: ['Project-based courses', 'GitHub examples', 'Community forums']
      }
    ],
    projects: [
      { name: `${courseName} Beginner Project`, description: `Build your first ${courseName} project`, difficulty: levelName },
      { name: `${courseName} Portfolio Piece`, description: `Create something to showcase`, difficulty: levelName }
    ],
    nextLevel: `Advanced ${courseName}`,
    estimatedTime: '4-6 weeks',
    skills: [courseName, 'Problem Solving', 'Critical Thinking', 'Best Practices']
  };
};

/**
 * Enhanced fallback videos (when API fails)
 */
const getFallbackVideos = (courseName, level) => {
  const levelEmoji = level === 'beginner' ? '🌱' : level === 'intermediate' ? '🚀' : '⚡';
  
  return [
    {
      id: 'fallback1',
      title: `${levelEmoji} ${courseName} Complete Course for ${level.charAt(0).toUpperCase() + level.slice(1)}s`,
      channel: 'FreeCodeCamp',
      description: `A comprehensive ${level} level course covering all essential concepts of ${courseName}. Perfect for self-learners!`,
      thumbnail: 'https://i.ytimg.com/vi/example1/mqdefault.jpg',
      duration: level === 'beginner' ? '4h 30m' : level === 'intermediate' ? '6h 45m' : '8h 15m',
      views: '1.2M',
      likes: '85K'
    },
    {
      id: 'fallback2',
      title: `${courseName} Projects for ${level.charAt(0).toUpperCase() + level.slice(1)}s - Build Real Applications`,
      channel: 'Traversy Media',
      description: `Learn ${courseName} by building real-world projects step by step. Perfect for portfolio building.`,
      thumbnail: 'https://i.ytimg.com/vi/example2/mqdefault.jpg',
      duration: '2h 30m',
      views: '850K',
      likes: '45K'
    },
    {
      id: 'fallback3',
      title: `${courseName} ${level.charAt(0).toUpperCase() + level.slice(1)} Tips & Tricks You Need to Know`,
      channel: 'Web Dev Simplified',
      description: `Master ${courseName} with these essential tips, tricks, and best practices for ${level}s.`,
      thumbnail: 'https://i.ytimg.com/vi/example3/mqdefault.jpg',
      duration: '1h 15m',
      views: '500K',
      likes: '28K'
    },
    {
      id: 'fallback4',
      title: `${courseName} Interview Questions & Answers for ${level.charAt(0).toUpperCase() + level.slice(1)}s`,
      channel: 'Tech With Tim',
      description: `Prepare for your next interview with these common ${courseName} questions and expert answers.`,
      thumbnail: 'https://i.ytimg.com/vi/example4/mqdefault.jpg',
      duration: '2h 00m',
      views: '350K',
      likes: '18K'
    }
  ];
};

// Export all functions
export default {
  generateLearningPath,
  getYouTubeSuggestions,
  searchYouTubeVideos
};