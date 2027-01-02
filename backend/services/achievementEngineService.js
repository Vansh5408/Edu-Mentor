const Badge = require('../models/Gamification/Badge');
const Achievement = require('../models/Gamification/Achievement');
const EngagementEvent = require('../models/Gamification/EngagementEvent');
const UserXP = require('../models/Gamification/UserXP');
const logger = require('../utils/logger');

class AchievementEngineService {
  async checkAchievements(userId, tenantId, actionType) {
    const userAchievements = await Achievement.find({ userId }).select('badgeId').lean();
    const earnedBadgeIds = userAchievements.map(a => a.badgeId);

    const potentialBadges = await Badge.find({
      $or: [{ tenantId }, { tenantId: null }],
      'rules.actionType': actionType,
      _id: { $nin: earnedBadgeIds }
    }).lean();

    if (potentialBadges.length === 0) return;

    const actionCount = await EngagementEvent.countDocuments({ userId, actionType });

    for (const badge of potentialBadges) {
      const requiredCount = badge?.rules?.requiredCount;
      if (typeof requiredCount !== 'number' || actionCount < requiredCount) continue;

      try {
        // Atomic upsert prevents concurrent duplicate badge unlocks and double XP awards.
        const existingBefore = await Achievement.findOneAndUpdate(
          { userId, badgeId: badge._id },
          { $setOnInsert: { userId, badgeId: badge._id } },
          { upsert: true, returnDocument: 'before' }
        );

        if (!existingBefore) {
          await UserXP.findOneAndUpdate(
            { userId },
            { $inc: { totalXP: 500 } },
            { returnDocument: 'after' }
          );
          logger.info('[Gamification] User %s unlocked badge: %s', userId, badge.name);
        }
      } catch (err) {
        if (err && err.code === 11000) {
          continue;
        }
        throw err;
      }
    }
  }
}

module.exports = new AchievementEngineService();
