const axios = require('axios');

// API Keys from environment variables
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;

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
    
    if (GROQ_API_KEY) {
      questions = await generateWithGroq(prompt);
    } else if (GEMINI_API_KEY) {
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
    console.error('❌ Error generating quiz:', error.response?.data || error.message);
    return getFallbackQuestions(courseTitle, courseDescription, count);
  }
};

const generateAllQuizzesAtOnce = async (courseTitle, courseDescription) => {
  console.log(`🤖 Generating all 8 quizzes at once for: ${courseTitle}`);
  
  const prompt = `You are an expert technical quiz generator.

Generate 8 unique quizzes for the given course.

Course Name:
${courseTitle}

Course Description:
${courseDescription}

Requirements:

1. Create exactly 8 quizzes.
2. Each quiz should focus on different topics or increasing difficulty.
3. Every quiz must contain exactly:
   - Quiz Title
   - Description
   - Difficulty (Beginner / Intermediate / Advanced)
   - Passing Percentage
   - Time Limit
   - Questions
4. Each quiz should contain different questions.
5. DO NOT repeat any question across quizzes.
6. DO NOT rephrase the same question with different wording.
7. Cover different concepts from the course syllabus.
8. Mix theoretical and practical questions.
9. Shuffle concepts so quizzes feel completely different.
10. Each question must have:
      - Question
      - 4 Options
      - Correct Answer Index (0, 1, 2, or 3)
      - Explanation
11. Options should also be unique and not reused frequently.
12. Wrong answers should be realistic.
13. Explanations should be concise.
14. Questions should become progressively harder from Quiz 1 to Quiz 8.

Difficulty Distribution

Quiz 1 -> Beginner
Quiz 2 -> Beginner
Quiz 3 -> Intermediate
Quiz 4 -> Intermediate
Quiz 5 -> Intermediate
Quiz 6 -> Advanced
Quiz 7 -> Advanced
Quiz 8 -> Final Assessment (Mixed Difficulty)

Question Count

Quiz 1 -> 5 Questions
Quiz 2 -> 5 Questions
Quiz 3 -> 5 Questions
Quiz 4 -> 5 Questions
Quiz 5 -> 10 Questions
Quiz 6 -> 10 Questions
Quiz 7 -> 15 Questions
Quiz 8 -> 20 Questions

Anti-Duplication Rules

- Never generate duplicate questions.
- Never ask the same concept in consecutive quizzes.
- If a concept appears again, ask it from a completely different angle.
- Use different scenarios and examples.
- Change option order.
- Change correct option position randomly.
- Maintain at least 90% uniqueness across all quizzes.

Return ONLY valid JSON.

JSON Format:
{
  "quizzes":[
    {
      "title":"",
      "description":"",
      "difficulty":"",
      "passingPercentage":60,
      "timeLimit":300,
      "questions":[
        {
          "question":"",
          "options":[
            "",
            "",
            "",
            ""
          ],
          "correct":0,
          "explanation":""
        }
      ]
    }
  ]
}
Before returning the quizzes:
1. Compare every question with every other question.
2. If two questions test the same idea, regenerate one of them.
3. Ensure each quiz measures a different learning objective.
4. Do not reuse identical code snippets.
5. Do not reuse identical examples.
6. Do not reuse identical option sets.
7. Every quiz should feel like it was written independently.
8. Only return the final deduplicated quizzes. Return NO other text.`;

  try {
    let responseText;
    if (GROQ_API_KEY) {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama-3.1-8b-instant',
          messages: [{
            role: 'system',
            content: 'You are an expert educational AI. Return valid JSON only.'
          }, {
            role: 'user',
            content: prompt
          }],
          temperature: 0.7,
          max_tokens: 4500
        },
        {
          headers: {
            'Authorization': `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      responseText = response.data.choices[0].message.content;
    } else if (OPENAI_API_KEY) {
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
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      responseText = response.data.choices[0].message.content;
    } else {
      throw new Error("No API key available for bulk generation");
    }

    const cleanJson = responseText.replace(/```json\n?|\n?```/g, '').trim();
    try {
      return JSON.parse(cleanJson);
    } catch (e) {
      console.warn("⚠️ JSON was cut off due to rate limits. Attempting to salvage partial quizzes...");
      let salvaged = cleanJson;
      // Close any open objects/arrays
      while (salvaged.length > 0) {
        try {
          return JSON.parse(salvaged + ']}');
        } catch(e1) {
          try {
            return JSON.parse(salvaged + ']}'); // sometimes we need more brackets
          } catch(e2) {}
        }
        salvaged = salvaged.substring(0, salvaged.lastIndexOf('}'));
        if (salvaged.lastIndexOf('}') === -1) break;
      }
      
      // If we couldn't salvage, throw error
      throw new Error("Could not salvage truncated JSON");
    }
  } catch (error) {
    console.error('❌ Error generating bulk quizzes:', error.response?.data || error.message);
    throw error;
  }
};

const generateWithGroq = async (prompt) => {
  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: 'llama-3.1-8b-instant',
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
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  const content = response.data.choices[0].message.content;
  return JSON.parse(content.replace(/```json\n?|\n?```/g, '').trim());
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

module.exports = { generateQuizQuestions, generateAllQuizzesAtOnce, getFallbackQuestions };