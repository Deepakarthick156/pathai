// server/utils/questionGenerator.js

// Question templates for different categories
const questionTemplates = {
  // Cybersecurity templates
  'Cybersecurity': {
    beginner: [
      {
        question: "What is the primary purpose of a firewall?",
        options: [
          "To monitor and control network traffic",
          "To store passwords",
          "To speed up internet connection",
          "To backup data"
        ],
        correct: 0,
        explanation: "A firewall acts as a barrier between trusted and untrusted networks.",
        topic: "Network Security"
      },
      {
        question: "What does VPN stand for?",
        options: [
          "Virtual Private Network",
          "Very Protected Network",
          "Virtual Public Network",
          "Verified Private Network"
        ],
        correct: 0,
        explanation: "VPN creates a secure, encrypted connection over a public network.",
        topic: "Network Security"
      },
      {
        question: "What is encryption?",
        options: [
          "Converting data into code to prevent unauthorized access",
          "Deleting sensitive files",
          "Making data larger",
          "Copying data to multiple servers"
        ],
        correct: 0,
        explanation: "Encryption scrambles data so only authorized parties can read it.",
        topic: "Cryptography"
      },
      {
        question: "What is malware?",
        options: [
          "Malicious software designed to harm computer systems",
          "A type of hardware firewall",
          "A programming language",
          "A security protocol"
        ],
        correct: 0,
        explanation: "Malware includes viruses, worms, trojans, and ransomware.",
        topic: "Threats"
      }
    ],
    intermediate: [
      {
        question: "What is a man-in-the-middle attack?",
        options: [
          "Intercepting communication between two parties",
          "Physically accessing a server",
          "Sending spam emails",
          "Creating fake websites"
        ],
        correct: 0,
        explanation: "MITM attacks allow attackers to eavesdrop or modify communications.",
        topic: "Network Attacks"
      },
      {
        question: "What is phishing?",
        options: [
          "Fraudulent attempt to obtain sensitive information",
          "A type of fishing sport",
          "Network scanning technique",
          "Encryption method"
        ],
        correct: 0,
        explanation: "Phishing uses deceptive emails/websites to trick users.",
        topic: "Social Engineering"
      }
    ],
    advanced: [
      {
        question: "What is a zero-day vulnerability?",
        options: [
          "Unknown security flaw with no patch available",
          "A bug that lasts one day",
          "A type of encryption",
          "A network protocol"
        ],
        correct: 0,
        explanation: "Zero-day vulnerabilities are unknown to vendors, leaving no time for patches.",
        topic: "Vulnerabilities"
      }
    ]
  },
  
  // Web Development templates
  'Web Development': {
    beginner: [
      {
        question: "What does HTML stand for?",
        options: [
          "Hyper Text Markup Language",
          "High Tech Modern Language",
          "Hyper Transfer Markup Language",
          "Home Tool Markup Language"
        ],
        correct: 0,
        explanation: "HTML is the standard markup language for creating web pages.",
        topic: "HTML"
      },
      {
        question: "What does CSS stand for?",
        options: [
          "Cascading Style Sheets",
          "Computer Style Sheets",
          "Creative Style Sheets",
          "Colorful Style Sheets"
        ],
        correct: 0,
        explanation: "CSS is used for styling web pages.",
        topic: "CSS"
      }
    ]
  }
};

// Default template for any topic
const defaultTemplate = {
  beginner: [
    {
      question: "What is the main purpose of {topic}?",
      options: [
        "To understand the core concepts",
        "To implement advanced features",
        "To replace other technologies",
        "To make systems more complex"
      ],
      correct: 0,
      topic: "General"
    },
    {
      question: "Which of the following best describes {topic}?",
      options: [
        "A fundamental concept",
        "An optional advanced topic",
        "A hardware component",
        "A programming language"
      ],
      correct: 0,
      topic: "General"
    }
  ],
  intermediate: [
    {
      question: "How do you implement {topic} in real-world scenarios?",
      options: [
        "Through practical application and best practices",
        "Only in theory",
        "Never in practice",
        "Only in exams"
      ],
      correct: 0,
      topic: "General"
    }
  ],
  advanced: [
    {
      question: "What are the performance implications of {topic}?",
      options: [
        "Affects system performance and scalability",
        "No impact on performance",
        "Only affects memory",
        "Only affects network"
      ],
      correct: 0,
      topic: "General"
    }
  ]
};

// Generate questions for a topic
const generateTopicQuestions = (topicName, category, count = 5, difficulty = 'mixed') => {
  const questions = [];
  
  // Get template for this category or use default
  const template = questionTemplates[category] || defaultTemplate;
  
  // Determine difficulty distribution
  let beginnerCount, intermediateCount, advancedCount;
  
  if (difficulty === 'beginner') {
    beginnerCount = count;
    intermediateCount = 0;
    advancedCount = 0;
  } else if (difficulty === 'intermediate') {
    beginnerCount = 0;
    intermediateCount = count;
    advancedCount = 0;
  } else if (difficulty === 'advanced') {
    beginnerCount = 0;
    intermediateCount = 0;
    advancedCount = count;
  } else {
    // Mixed: 40% beginner, 30% intermediate, 30% advanced
    beginnerCount = Math.floor(count * 0.4);
    intermediateCount = Math.floor(count * 0.3);
    advancedCount = count - beginnerCount - intermediateCount;
  }
  
  // Generate beginner questions
  for (let i = 0; i < beginnerCount; i++) {
    const templateQuestions = template.beginner || defaultTemplate.beginner;
    const baseQuestion = templateQuestions[i % templateQuestions.length];
    
    questions.push({
      id: questions.length + 1,
      question: baseQuestion.question.replace(/{topic}/g, topicName),
      options: [...baseQuestion.options],
      correct: baseQuestion.correct,
      difficulty: 'Beginner',
      topic: baseQuestion.topic || topicName,
      explanation: baseQuestion.explanation ? 
        baseQuestion.explanation.replace(/{topic}/g, topicName) : 
        `This is a fundamental concept in ${topicName}.`
    });
  }
  
  // Generate intermediate questions
  for (let i = 0; i < intermediateCount; i++) {
    const templateQuestions = template.intermediate || defaultTemplate.intermediate;
    const baseQuestion = templateQuestions[i % templateQuestions.length];
    
    questions.push({
      id: questions.length + 1,
      question: baseQuestion.question.replace(/{topic}/g, topicName),
      options: [...baseQuestion.options],
      correct: baseQuestion.correct,
      difficulty: 'Intermediate',
      topic: baseQuestion.topic || topicName,
      explanation: baseQuestion.explanation ? 
        baseQuestion.explanation.replace(/{topic}/g, topicName) : 
        `This is an intermediate concept in ${topicName}.`
    });
  }
  
  // Generate advanced questions
  for (let i = 0; i < advancedCount; i++) {
    const templateQuestions = template.advanced || defaultTemplate.advanced;
    const baseQuestion = templateQuestions[i % templateQuestions.length];
    
    questions.push({
      id: questions.length + 1,
      question: baseQuestion.question.replace(/{topic}/g, topicName),
      options: [...baseQuestion.options],
      correct: baseQuestion.correct,
      difficulty: 'Advanced',
      topic: baseQuestion.topic || topicName,
      explanation: baseQuestion.explanation ? 
        baseQuestion.explanation.replace(/{topic}/g, topicName) : 
        `This is an advanced concept in ${topicName}.`
    });
  }
  
  // Shuffle questions
  return shuffleArray(questions);
};

// Generate a complete 20-question final exam
const generateFinalExam = (courseTitle, category) => {
  const questions = [];
  const topics = ['Fundamentals', 'Concepts', 'Practice', 'Advanced', 'Mastery'];
  
  // Generate 4 questions per topic (total 20)
  topics.forEach(topic => {
    for (let i = 0; i < 4; i++) {
      const difficulty = i < 2 ? 'Beginner' : i < 3 ? 'Intermediate' : 'Advanced';
      questions.push({
        id: questions.length + 1,
        question: `${topic} Question ${i + 1}: Explain a key concept in ${courseTitle}.`,
        options: [
          `The fundamental principle of ${courseTitle}`,
          `An advanced implementation detail`,
          `A common misconception about ${courseTitle}`,
          `A future trend in ${courseTitle}`
        ],
        correct: 0,
        difficulty: difficulty,
        topic: topic,
        explanation: `This is an important concept in ${courseTitle} related to ${topic}.`
      });
    }
  });
  
  return shuffleArray(questions);
};

// Helper function to shuffle array
const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

module.exports = { 
  generateTopicQuestions, 
  generateFinalExam,
  questionTemplates 
};