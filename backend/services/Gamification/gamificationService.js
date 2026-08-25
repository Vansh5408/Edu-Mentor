const StudentGamificationProfile = require('../../models/Gamification/StudentGamificationProfile');
const RewardTransaction = require('../../models/Gamification/RewardTransaction');
const GamificationRule = require('../../models/Gamification/GamificationRule');
const StudentLevel = require('../../models/Gamification/StudentLevel');
const AppError = require('../../utils/AppError');

const getProfile = async (studentId) => {
  let profile = await StudentGamificationProfile.findOne({ studentRef: studentId });
  if (!profile) {
    profile = await StudentGamificationProfile.create({ studentRef: studentId });
  }
  
  
  const nextLevel = await StudentLevel.findOne({ levelNumber: profile.currentLevel + 1 });
  const xpForNextLevel = nextLevel ? nextLevel.xpRequired : null;
  
  return {
    ...profile.toObject(),
    xpForNextLevel
  };
};

const awardXP = async (studentId, actionType, referenceId = null) => {
  
  const rule = await GamificationRule.findOne({ actionType, isActive: true });
  if (!rule) return null; 

  let profile = await StudentGamificationProfile.findOne({ studentRef: studentId });
  if (!profile) {
    profile = await StudentGamificationProfile.create({ studentRef: studentId });
  }

  
  if (referenceId) {
    const existing = await RewardTransaction.findOne({ studentRef: studentId, actionType, referenceId });
    if (existing) return null; 
  }

  
  const transaction = await RewardTransaction.create({
    studentRef: studentId,
    actionType,
    referenceId,
    xpAwarded: rule.xpReward,
    pointsAwarded: rule.pointReward,
    description: rule.description
  });

  
  profile.totalXP += rule.xpReward;
  profile.rewardPoints += rule.pointReward;

  
  const nextLevel = await StudentLevel.findOne({ levelNumber: profile.currentLevel + 1 });
  let leveledUp = false;
  if (nextLevel && profile.totalXP >= nextLevel.xpRequired) {
    profile.currentLevel = nextLevel.levelNumber;
    leveledUp = true;
  }

  await profile.save();

  return { transaction, newTotalXP: profile.totalXP, leveledUp, newLevel: profile.currentLevel };
};

const getTransactions = async (studentId) => {
  return await RewardTransaction.find({ studentRef: studentId }).sort({ createdAt: -1 }).limit(50);
};


const seedRulesAndLevels = async () => {
  const count = await StudentLevel.countDocuments();
  if (count === 0) {
    await StudentLevel.insertMany([
      { levelNumber: 1, name: 'Novice', xpRequired: 0 },
      { levelNumber: 2, name: 'Learner', xpRequired: 100 },
      { levelNumber: 3, name: 'Scholar', xpRequired: 300 },
      { levelNumber: 4, name: 'Master', xpRequired: 600 }
    ]);
    
    await GamificationRule.insertMany([
      { actionType: 'DAILY_LOGIN', description: 'Logged in for the day', xpReward: 10, pointReward: 5 },
      { actionType: 'QUIZ_COMPLETED', description: 'Completed a quiz', xpReward: 50, pointReward: 20 },
      { actionType: 'COURSE_COMPLETED', description: 'Finished a full course', xpReward: 500, pointReward: 100 }
    ]);
  }
};

seedRulesAndLevels().catch(console.error);

module.exports = {
  getProfile,
  awardXP,
  getTransactions
};
