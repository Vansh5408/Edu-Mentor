const UserXP = require('../models/Gamification/UserXP');
const Student = require('../models/Student/Student');

class LeaderboardService {
    async getGlobalLeaderboard(tenantId, limit = 10) {
        const query = tenantId ? { tenantId } : {};
        const topUsers = await UserXP.find(query)
            .sort({ totalXP: -1 })
            .limit(limit)
            .populate({ path: 'userId', model: Student, select: 'fullName name profileImage' })
            .lean();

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
