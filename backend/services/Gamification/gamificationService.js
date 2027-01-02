const StudentGamificationProfile = require('../../models/Gamification/StudentGamificationProfile');
const RewardTransaction = require('../../models/Gamification/RewardTransaction');
const EngagementEvent = require('../../models/Gamification/EngagementEvent');
const GamificationRule = require('../../models/Gamification/GamificationRule');
const StudentLevel = require('../../models/Gamification/StudentLevel');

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

const awardXP = async (studentId, actionType, referenceId = null, tenantId = null) => {
  const rule = await GamificationRule.findOne({ actionType, isActive: true });
  if (!rule) return null;

  let transaction = null;
  if (tenantId) {
    if (referenceId) {
      const existing = await EngagementEvent.findOne({
        userId: studentId,
        tenantId,
        actionType,
        'metadata.referenceId': referenceId
      });
      if (existing) return null;
    }

    // Log XP awards in EngagementEvent (RewardTransaction is strictly for coin redemptions).
    transaction = await EngagementEvent.create({
      userId: studentId,
      tenantId,
      actionType,
      metadata: {
        referenceId,
        description: rule.description
      },
      xpAwarded: rule.xpReward,
      coinsAwarded: rule.pointReward
    });
  }

  const profile = await StudentGamificationProfile.findOneAndUpdate(
    { studentRef: studentId },
    {
      $inc: {
        totalXP: rule.xpReward,
        rewardPoints: rule.pointReward
      },
      $setOnInsert: {
        studentRef: studentId
      }
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  const nextLevel = await StudentLevel.findOne({ levelNumber: profile.currentLevel + 1 });
  let leveledUp = false;
  let newLevel = profile.currentLevel;
  if (nextLevel && profile.totalXP >= nextLevel.xpRequired) {
    const promoted = await StudentGamificationProfile.findOneAndUpdate(
      { _id: profile._id, currentLevel: { $lt: nextLevel.levelNumber } },
      { $set: { currentLevel: nextLevel.levelNumber } },
      { returnDocument: 'after' }
    );
    if (promoted) {
      leveledUp = true;
      newLevel = promoted.currentLevel;
    }
  }

  return { transaction, newTotalXP: profile.totalXP, leveledUp, newLevel };
};

const getTransactions = async (studentId) => {
  return await RewardTransaction.find({ userId: studentId }).sort({ createdAt: -1 }).limit(50);
};

// Invoke explicitly from a bootstrap/seed script after DB connection; never at module import time.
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

module.exports = {
  getProfile,
  awardXP,
  getTransactions,
  seedRulesAndLevels
};
