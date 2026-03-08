const axios = require('axios');

// API Keys from environment variables
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

/**
 * Generate quiz questions using AI based on course title and description
 * @param {string} courseTitle - Title of the course
 * @param {string} courseDescription - Description of the course
 * @param {number} count - Number of questions to generate (default: 5)
 * @returns {Array} - Array of question objects
 */
const generateQuizQuestions = async (courseTitle, courseDescription, count = 5) => {
  console.log(`🤖 Generating ${count} quiz questions for: ${courseTitle}`);
  
  try {
    const prompt = `Create ${count} multiple-choice quiz questions for a course titled "${courseTitle}" with this description: "${courseDescription}".
    
    Return a JSON array with exactly ${count} questions. Each question must have this exact structure:
    {
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct": 0,
      "explanation": "Brief explanation why this answer is correct"
    }
    
    Requirements:
    - Questions should be relevant to ${courseTitle}
    - Mix of easy, medium, and hard questions
    - All options should be plausible
    - Correct answer should be well-explained
    - Return ONLY valid JSON array, no other text`;
    
    let questions;
    
    if (GEMINI_API_KEY) {
      questions = await generateWithGemini(prompt);
    } else if (OPENAI_API_KEY) {
      questions = await generateWithOpenAI(prompt);
    } else {
      questions = getFallbackQuestions(courseTitle, courseDescription, count);
    }
    
    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      throw new Error('No questions generated');
    }
    
    while (questions.length < count) {
      questions.push(createDefaultQuestion(courseTitle, questions.length + 1));
    }
    
    if (questions.length > count) {
      questions = questions.slice(0, count);
    }
    
    return questions;
    
  } catch (error) {
    console.error('❌ Error generating quiz:', error);
    return getFallbackQuestions(courseTitle, courseDescription, count);
  }
};

const generateWithGemini = async (prompt) => {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      contents: [{
        parts: [{
          text: `You are an expert educational AI. Return ONLY valid JSON array.\n\n${prompt}`
        }]
      }]
    }
  );
  
  let content = response.data.candidates[0].content.parts[0].text;
  content = content.replace(/```json\n?|\n?```/g, '').trim();
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
};

const generateWithOpenAI = async (prompt) => {
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'system',
        content: 'You are an expert educational AI. Return valid JSON only.'
      }, {
        role: 'user',
        content: prompt
      }],
      temperature: 0.8
    },
    {
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  const content = response.data.choices[0].message.content;
  return JSON.parse(content.replace(/```json\n?|\n?```/g, '').trim());
};

const createDefaultQuestion = (courseTitle, index) => {
  const questions = [
    {
      question: `What is the main concept of ${courseTitle}?`,
      options: ['Fundamentals', 'Advanced concepts', 'Applications', 'All of the above'],
      correct: 0,
      explanation: `The main concept focuses on fundamentals.`
    },
    {
      question: `Which skill is most important for ${courseTitle}?`,
      options: ['Problem solving', 'Memorization', 'Speed', 'Creativity'],
      correct: 0,
      explanation: 'Problem solving is crucial.'
    }
  ];
  return questions[(index - 1) % questions.length];
};

const getFallbackQuestions = (courseTitle, courseDescription, count) => {
  const questions = [];
  for (let i = 0; i < count; i++) {
    questions.push(createDefaultQuestion(courseTitle, i + 1));
  }
  return questions;
};

module.exports = { generateQuizQuestions, getFallbackQuestions };