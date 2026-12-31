const Badge = require('../models/Gamification/Badge');
const Achievement = require('../models/Gamification/Achievement');
const EngagementEvent = require('../models/Gamification/EngagementEvent');
const UserXP = require('../models/Gamification/UserXP');

class AchievementEngineService {
    
        async checkAchievements(userId, tenantId, actionType) {
        
        const userAchievements = await Achievement.find({ userId }).select('badgeId');
        const earnedBadgeIds = userAchievements.map(a => a.badgeId.toString());

        const potentialBadges = await Badge.find({
            $or: [{ tenantId }, { tenantId: null }],
            'rules.actionType': actionType,
            _id: { $nin: earnedBadgeIds }
        });

        if (potentialBadges.length === 0) return;

        
        const actionCount = await EngagementEvent.countDocuments({ userId, actionType });

        
        for (const badge of potentialBadges) {
            if (actionCount >= badge.rules.requiredCount) {
                
                await Achievement.create({ userId, badgeId: badge._id });
                
                
                const xpProfile = await UserXP.findOne({ userId });
                if (xpProfile) {
                    xpProfile.totalXP += 500; 
                    await xpProfile.save();
                }
                
                
                console.log(`[Gamification] User ${userId} unlocked badge: ${badge.name}`);
            }
        }
    }
}

module.exports = new AchievementEngineService();
