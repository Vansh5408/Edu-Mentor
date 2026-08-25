const UserXP = require('../models/gamification/UserXP');

class LeaderboardService {
    
        async getGlobalLeaderboard(tenantId, limit = 10) {
        const topUsers = await UserXP.find({ tenantId })
            .sort({ totalXP: -1 })
            .limit(limit)
            .populate('userId', 'firstName lastName profilePictureUrl');
            
        return topUsers.map((uxp, index) => ({
            rank: index + 1,
            user: uxp.userId,
            level: uxp.level,
            xp: uxp.totalXP
        }));
    }

        async getWeeklyLeaderboard(tenantId, limit = 10) {
        
        
        return this.getGlobalLeaderboard(tenantId, limit);
    }
}

module.exports = new LeaderboardService();
