// server/utils/achievements.js

const achievements = {
  quickLearner: {
    name: 'Quick Learner',
    badge: '⚡',
    description: 'Score 90%+ on Week 1 quiz',
    check: (progress) => {
      const week1Quiz = progress.quizResults?.find(q => q.quizType === 'week1');
      return week1Quiz && week1Quiz.score >= 90;
    }
  },
  
  perfectScore: {
    name: 'Perfect Score',
    badge: '🏆',
    description: 'Get 100% on any quiz',
    check: (progress) => {
      return progress.quizResults?.some(q => q.score === 100);
    }
  },
  
  speedDemon: {
    name: 'Speed Demon',
    badge: '⚡',
    description: 'Finish a quiz in under 2 minutes',
    check: (progress) => {
      return progress.quizResults?.some(q => q.timeSpent < 120);
    }
  },
  
  consistent: {
    name: 'Consistent Achiever',
    badge: '🌟',
    description: 'Score 70%+ on all weekly quizzes',
    check: (progress) => {
      const weeklyQuizzes = progress.quizResults?.filter(q => 
        q.quizType === 'week1' || q.quizType === 'week2' || q.quizType === 'week3'
      ) || [];
      return weeklyQuizzes.length === 4 && weeklyQuizzes.every(q => q.score >= 70);
    }
  },
  
  master: {
    name: 'Master Learner',
    badge: '👑',
    description: 'Complete course with 85%+ average',
    check: (progress) => {
      if (progress.status !== 'completed') return false;
      const allQuizzes = progress.quizResults || [];
      const avgScore = allQuizzes.reduce((sum, q) => sum + q.score, 0) / allQuizzes.length;
      return avgScore >= 85;
    }
  },
  
  persistence: {
    name: 'Never Give Up',
    badge: '💪',
    description: 'Pass a quiz on second attempt',
    check: (progress) => {
      return progress.quizResults?.some(q => q.attemptNumber > 1 && q.passed);
    }
  },
  
  earlyBird: {
    name: 'Early Bird',
    badge: '🐦',
    description: 'Complete course in under 2 weeks',
    check: (progress) => {
      if (!progress.completedAt || !progress.startedAt) return false;
      const daysToComplete = (new Date(progress.completedAt) - new Date(progress.startedAt)) / (1000 * 60 * 60 * 24);
      return daysToComplete <= 14;
    }
  },
  
  weekWarrior: {
    name: 'Week Warrior',
    badge: '🛡️',
    description: 'Complete Week 1',
    check: (progress) => {
      const week1Quiz = progress.quizResults?.find(q => q.quizType === 'week1');
      return week1Quiz && week1Quiz.passed;
    }
  },
  
  courseConqueror: {
    name: 'Course Conqueror',
    badge: '🏁',
    description: 'Complete the entire course',
    check: (progress) => {
      return progress.status === 'completed';
    }
  },

  finalExamMaster: {
    name: 'Final Exam Master',
    badge: '🏆',
    description: 'Score 90%+ on the 20-question final exam',
    check: (progress) => {
      const finalExam = progress.quizResults?.find(q => q.quizNumber === 8);
      return finalExam && finalExam.score >= 90;
    }
  },

  perfectFinal: {
    name: 'Perfect Final',
    badge: '💯',
    description: 'Get 100% on the 20-question final exam',
    check: (progress) => {
      const finalExam = progress.quizResults?.find(q => q.quizNumber === 8);
      return finalExam && finalExam.score === 100;
    }
  }
};

const checkAndAwardAchievements = (user, progress) => {
  const newAchievements = [];
  
  Object.values(achievements).forEach(achievement => {
    // Check if user already has this achievement
    const hasAchievement = user.achievements?.some(a => a.name === achievement.name);
    
    if (!hasAchievement && achievement.check(progress)) {
      newAchievements.push({
        name: achievement.name,
        badge: achievement.badge,
        description: achievement.description,
        earnedAt: new Date()
      });
    }
  });
  
  return newAchievements;
};

const calculateXP = (score, timeSpent, passed, isFinalExam = false) => {
  let xp = Math.round(score * 10); // Base XP: 10x score
  
  // Final exam bonus
  if (isFinalExam) {
    xp *= 2; // Double XP for final exam
  }
  
  // Speed bonus
  if (timeSpent < 120) xp += 50;
  else if (timeSpent < 180) xp += 25;
  else if (timeSpent < 240) xp += 10;
  
  // Pass bonus
  if (passed) {
    xp += isFinalExam ? 200 : 100;
  }
  
  // Perfect score bonus
  if (score === 100) {
    xp += isFinalExam ? 200 : 100;
  }
  
  return xp;
};

module.exports = { achievements, checkAndAwardAchievements, calculateXP };