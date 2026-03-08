// Quiz Generator Service - Auto generates questions based on course title

const generateQuizForCourse = (courseTitle, courseDescription = '') => {
  const title = courseTitle.toLowerCase();
  
  // Web Development courses
  if (title.includes('web') || title.includes('development') || title.includes('html') || title.includes('css') || title.includes('javascript') || title.includes('react')) {
    return [
      {
        question: 'What does HTML stand for?',
        options: [
          'Hyper Text Markup Language',
          'High Tech Modern Language',
          'Hyper Transfer Markup Language',
          'Home Tool Markup Language'
        ],
        correct: 0,
        explanation: 'HTML (HyperText Markup Language) is the standard markup language for creating web pages.'
      },
      {
        question: 'Which CSS property is used to change the text color?',
        options: ['text-color', 'font-color', 'color', 'text-style'],
        correct: 2,
        explanation: 'The "color" property in CSS is used to set the text color of an element.'
      },
      {
        question: 'What is React?',
        options: [
          'A JavaScript library for building UIs',
          'A programming language',
          'A database management system',
          'A CSS framework'
        ],
        correct: 0,
        explanation: 'React is a JavaScript library developed by Facebook for building user interfaces.'
      },
      {
        question: 'Which method is used to add an element at the end of an array in JavaScript?',
        options: ['push()', 'pop()', 'shift()', 'unshift()'],
        correct: 0,
        explanation: 'push() adds one or more elements to the end of an array and returns the new length.'
      },
      {
        question: 'What does CSS stand for?',
        options: [
          'Computer Style Sheets',
          'Cascading Style Sheets',
          'Creative Style System',
          'Colorful Style Sheets'
        ],
        correct: 1,
        explanation: 'CSS (Cascading Style Sheets) is used to style and layout web pages.'
      }
    ];
  }
  
  // Data Science courses
  if (title.includes('data') || title.includes('science') || title.includes('python') || title.includes('machine learning') || title.includes('ai')) {
    return [
      {
        question: 'Which Python library is primarily used for data manipulation?',
        options: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
        correct: 1,
        explanation: 'Pandas is the go-to library for data manipulation and analysis in Python.'
      },
      {
        question: 'What is the purpose of train-test split in machine learning?',
        options: [
          'To increase model accuracy',
          'To evaluate model performance on unseen data',
          'To reduce training time',
          'To visualize data better'
        ],
        correct: 1,
        explanation: 'Train-test split helps evaluate how well your model performs on unseen data, preventing overfitting.'
      },
      {
        question: 'What is Machine Learning?',
        options: [
          'A subset of AI that enables systems to learn from data',
          'A programming language',
          'A database system',
          'A web framework'
        ],
        correct: 0,
        explanation: 'Machine Learning is a subset of AI that allows systems to automatically learn and improve from experience.'
      },
      {
        question: 'Which library is used for numerical computations in Python?',
        options: ['Pandas', 'Matplotlib', 'NumPy', 'Seaborn'],
        correct: 2,
        explanation: 'NumPy is the fundamental package for numerical computing in Python.'
      },
      {
        question: 'What is a neural network?',
        options: [
          'A type of database',
          'A computing system inspired by biological neural networks',
          'A programming language',
          'A web server'
        ],
        correct: 1,
        explanation: 'Neural networks are computing systems inspired by the biological neural networks that constitute animal brains.'
      }
    ];
  }
  
  // Mobile Development
  if (title.includes('mobile') || title.includes('android') || title.includes('ios') || title.includes('flutter') || title.includes('react native')) {
    return [
      {
        question: 'Which language is primarily used for Android app development?',
        options: ['Swift', 'Kotlin', 'C#', 'JavaScript'],
        correct: 1,
        explanation: 'Kotlin is the preferred language for Android development, though Java is also used.'
      },
      {
        question: 'What is Flutter?',
        options: [
          'A programming language',
          'A UI framework for building native apps',
          'A database',
          'A cloud service'
        ],
        correct: 1,
        explanation: 'Flutter is Google\'s UI framework for building natively compiled applications.'
      },
      {
        question: 'Which language is used for iOS development?',
        options: ['Kotlin', 'Java', 'Swift', 'Python'],
        correct: 2,
        explanation: 'Swift is Apple\'s programming language for developing iOS applications.'
      },
      {
        question: 'What is React Native?',
        options: [
          'A framework for building native apps using React',
          'A programming language',
          'A database',
          'A cloud platform'
        ],
        correct: 0,
        explanation: 'React Native lets you build native mobile apps using JavaScript and React.'
      },
      {
        question: 'What is an APK?',
        options: [
          'Android Package Kit',
          'Apple Package Kit',
          'Application Programming Kit',
          'Android Programming Kit'
        ],
        correct: 0,
        explanation: 'APK (Android Package Kit) is the package file format for Android applications.'
      }
    ];
  }
  
  // Cybersecurity
  if (title.includes('cyber') || title.includes('security') || title.includes('hacking') || title.includes('network')) {
    return [
      {
        question: 'What is phishing?',
        options: [
          'A type of fishing',
          'A cyber attack using disguised emails',
          'A programming technique',
          'A security software'
        ],
        correct: 1,
        explanation: 'Phishing is a cyber attack where attackers send fraudulent emails pretending to be from legitimate sources.'
      },
      {
        question: 'What does VPN stand for?',
        options: [
          'Virtual Private Network',
          'Very Protected Network',
          'Virtual Public Network',
          'Verified Private Network'
        ],
        correct: 0,
        explanation: 'VPN (Virtual Private Network) creates a secure, encrypted connection over a less secure network.'
      },
      {
        question: 'What is a firewall?',
        options: [
          'A physical wall',
          'A network security system',
          'A type of virus',
          'A programming language'
        ],
        correct: 1,
        explanation: 'A firewall is a network security system that monitors and controls incoming and outgoing network traffic.'
      },
      {
        question: 'What is encryption?',
        options: [
          'Deleting data',
          'Converting data into code to prevent unauthorized access',
          'Copying data',
          'Sharing data'
        ],
        correct: 1,
        explanation: 'Encryption is the process of converting data into a coded form to prevent unauthorized access.'
      },
      {
        question: 'What is malware?',
        options: [
          'Good software',
          'Malicious software',
          'Hardware',
          'Network device'
        ],
        correct: 1,
        explanation: 'Malware (malicious software) is software intentionally designed to cause damage to a computer system.'
      }
    ];
  }
  
  // Cloud Computing
  if (title.includes('cloud') || title.includes('aws') || title.includes('azure') || title.includes('devops')) {
    return [
      {
        question: 'What does IaaS stand for?',
        options: [
          'Internet as a Service',
          'Infrastructure as a Service',
          'Integration as a Service',
          'Interface as a Service'
        ],
        correct: 1,
        explanation: 'IaaS (Infrastructure as a Service) provides virtualized computing resources over the internet.'
      },
      {
        question: 'What is AWS?',
        options: [
          'Amazon Web Services',
          'Advanced Web System',
          'Automated Web Service',
          'Application Web Server'
        ],
        correct: 0,
        explanation: 'AWS (Amazon Web Services) is Amazon\'s comprehensive cloud computing platform.'
      },
      {
        question: 'What is cloud computing?',
        options: [
          'Computing in the weather',
          'On-demand availability of computer resources',
          'A type of hardware',
          'A programming language'
        ],
        correct: 1,
        explanation: 'Cloud computing is the on-demand availability of computer system resources, especially data storage and computing power.'
      },
      {
        question: 'What is Docker?',
        options: [
          'A shipping company',
          'A platform for containerization',
          'A programming language',
          'A database'
        ],
        correct: 1,
        explanation: 'Docker is a platform for developing, shipping, and running applications in containers.'
      },
      {
        question: 'What is a container?',
        options: [
          'A physical box',
          'A standard unit of software that packages up code and dependencies',
          'A type of cloud',
          'A network device'
        ],
        correct: 1,
        explanation: 'A container is a standard unit of software that packages up code and all its dependencies.'
      }
    ];
  }
  
  // Artificial Intelligence
  if (title.includes('artificial') || title.includes('intelligence') || title.includes('ai') || title.includes('ml')) {
    return [
      {
        question: 'What is Artificial Intelligence?',
        options: [
          'A programming language',
          'The simulation of human intelligence in machines',
          'A type of database',
          'A web framework'
        ],
        correct: 1,
        explanation: 'AI is the simulation of human intelligence processes by computer systems.'
      },
      {
        question: 'What is machine learning?',
        options: [
          'A subset of AI that enables systems to learn from data',
          'A programming language',
          'A database system',
          'A web server'
        ],
        correct: 0,
        explanation: 'Machine learning is a subset of AI that allows systems to learn and improve from experience.'
      },
      {
        question: 'What is deep learning?',
        options: [
          'Learning deeply about a topic',
          'A subset of machine learning using neural networks',
          'A programming paradigm',
          'A database design'
        ],
        correct: 1,
        explanation: 'Deep learning is a subset of machine learning based on artificial neural networks.'
      },
      {
        question: 'What is a neural network?',
        options: [
          'A network of neurons in the brain',
          'A computing system inspired by biological neural networks',
          'A type of computer network',
          'A database structure'
        ],
        correct: 1,
        explanation: 'Artificial neural networks are computing systems inspired by biological neural networks.'
      },
      {
        question: 'What is NLP?',
        options: [
          'Natural Language Processing',
          'Neural Language Programming',
          'Network Link Protocol',
          'Node Learning Process'
        ],
        correct: 0,
        explanation: 'NLP (Natural Language Processing) is a field of AI that helps computers understand human language.'
      }
    ];
  }
  
  // Default questions for any other course
  return [
    {
      question: `What is the main focus of ${courseTitle}?`,
      options: [
        'Theory and concepts',
        'Practical applications',
        'Both theory and practice',
        'History and evolution'
      ],
      correct: 2,
      explanation: `${courseTitle} typically covers both theoretical concepts and practical applications.`
    },
    {
      question: `Which skill is most important for ${courseTitle}?`,
      options: [
        'Problem solving',
        'Memorization',
        'Speed reading',
        'Typing'
      ],
      correct: 0,
      explanation: 'Problem solving is crucial in most technical fields.'
    },
    {
      question: `What is a key concept in ${courseTitle}?`,
      options: [
        'Fundamentals',
        'Advanced topics',
        'Best practices',
        'All of the above'
      ],
      correct: 3,
      explanation: `${courseTitle} covers fundamentals, advanced topics, and best practices.`
    },
    {
      question: `How is ${courseTitle} applied in real-world scenarios?`,
      options: [
        'Through practical projects',
        'Through theoretical study only',
        'Through memorization',
        'It is not applied'
      ],
      correct: 0,
      explanation: `${courseTitle} is applied through practical projects and real-world applications.`
    },
    {
      question: `What is the best way to learn ${courseTitle}?`,
      options: [
        'Hands-on practice',
        'Reading only',
        'Watching videos only',
        'Memorizing concepts'
      ],
      correct: 0,
      explanation: 'Hands-on practice is the most effective way to learn technical skills.'
    }
  ];
};

module.exports = { generateQuizForCourse };