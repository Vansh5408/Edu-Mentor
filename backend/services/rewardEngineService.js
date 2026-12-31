const UserXP = require('../models/Gamification/UserXP');
const EngagementEvent = require('../models/Gamification/EngagementEvent');
const LearningStreak = require('../models/Gamification/LearningStreak');
const achievementEngine = require('./achievementEngineService');


const XP_RATES = {
    'QUIZ_COMPLETE': 50,
    'LESSON_COMPLETE': 20,
    'COURSE_COMPLETE': 500,
    'DAILY_LOGIN': 10
};

const DAILY_XP_LIMIT = 1000; 

class RewardEngineService {

    async processEvent(userId, tenantId, actionType, metadata = {}) {
        let xpToAward = XP_RATES[actionType] || 0;
        
        if (xpToAward === 0) return { success: false, reason: 'Invalid action type' };

        
        let profile = await UserXP.findOne({ userId });
        if (!profile) {
            profile = new UserXP({ userId, tenantId });
        }

        
        const today = new Date().setHours(0,0,0,0);
        const lastAward = new Date(profile.lastXPAwardDate).setHours(0,0,0,0);
        
        if (lastAward < today) {
            profile.dailyXPEarned = 0; 
        }

        if (profile.dailyXPEarned + xpToAward > DAILY_XP_LIMIT) {
            return { success: false, reason: 'Daily XP Limit Reached' };
        }

        
        const coinsToAward = Math.floor(xpToAward * 0.1);
        profile.totalXP += xpToAward;
        profile.dailyXPEarned += xpToAward;
        profile.coins += coinsToAward;
        profile.lastXPAwardDate = Date.now();

        
        const newLevel = Math.floor(Math.sqrt(profile.totalXP) / 10) + 1;
        let leveledUp = false;
        if (newLevel > profile.level) {
            profile.level = newLevel;
            leveledUp = true;
        }

        await profile.save();

        
        await EngagementEvent.create({
            userId, tenantId, actionType, metadata, xpAwarded: xpToAward, coinsAwarded: coinsToAward
        });

        
        if (actionType === 'DAILY_LOGIN') {
            await this.updateStreak(userId);
        }

        
        achievementEngine.checkAchievements(userId, tenantId, actionType).catch(console.error);

        return { success: true, xpAwarded: xpToAward, newTotal: profile.totalXP, leveledUp, level: profile.level };
    }

    async updateStreak(userId) {
        let streak = await LearningStreak.findOne({ userId });
        if (!streak) {
            streak = new LearningStreak({ userId, currentStreak: 1, longestStreak: 1, lastActivityDate: Date.now() });
            return streak.save();
        }

        const today = new Date().setHours(0,0,0,0);
        const lastActivity = new Date(streak.lastActivityDate).setHours(0,0,0,0);
        const diffDays = Math.round((today - lastActivity) / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            
            streak.currentStreak += 1;
            if (streak.currentStreak > streak.longestStreak) streak.longestStreak = streak.currentStreak;
        } else if (diffDays > 1) {
            
            streak.currentStreak = 1;
        }

        streak.lastActivityDate = Date.now();
        await streak.save();
    }
}

module.exports = new RewardEngineService();
