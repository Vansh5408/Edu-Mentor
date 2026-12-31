const UserXP = require('../models/Gamification/UserXP');
const Achievement = require('../models/Gamification/Achievement');
require('../models/Gamification/Badge');
const Challenge = require('../models/Gamification/Challenge');
const Reward = require('../models/Gamification/Reward');
const RewardTransaction = require('../models/Gamification/RewardTransaction');
const LearningStreak = require('../models/Gamification/LearningStreak');
const rewardEngine = require('../services/rewardEngineService');
const leaderboardService = require('../services/leaderboardService');



exports.addXP = async (req, res, next) => {
    try {
        const { actionType, metadata } = req.body;
        
        
        
        const result = await rewardEngine.processEvent(req.user._id, req.tenant?._id, actionType, metadata);
        
        if (!result.success) return res.status(400).json(result);
        res.status(200).json(result);
    } catch (error) { next(error); }
};

exports.getProfile = async (req, res, next) => {
    try {
        let profile = await UserXP.findOne({ userId: req.user._id });
        if (!profile) profile = await UserXP.create({ userId: req.user._id, tenantId: req.tenant?._id });
        
        let streak = await LearningStreak.findOne({ userId: req.user._id });
        
        res.status(200).json({ success: true, data: { profile, streak } });
    } catch (error) { next(error); }
};



exports.getBadges = async (req, res, next) => {
    try {
        const achievements = await Achievement.find({ userId: req.user._id })
            .populate('badgeId')
            .sort({ unlockedAt: -1 });
        res.status(200).json({ success: true, data: achievements });
    } catch (error) { next(error); }
};



exports.getLeaderboard = async (req, res, next) => {
    try {
        const type = req.query.type || 'global';
        const rawLimit = Number(req.query.limit);
        const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 100) : 10;
        let leaderboard;

        if (type === 'weekly') {
            leaderboard = await leaderboardService.getWeeklyLeaderboard(req.tenant?._id, limit);
        } else {
            leaderboard = await leaderboardService.getGlobalLeaderboard(req.tenant?._id, limit);
        }

        res.status(200).json({ success: true, data: leaderboard });
    } catch (error) { next(error); }
};



exports.getRewards = async (req, res, next) => {
    try {
        const rewards = await Reward.find({ tenantId: req.tenant?._id, isActive: true });
        res.status(200).json({ success: true, data: rewards });
    } catch (error) { next(error); }
};

exports.redeemReward = async (req, res, next) => {
    try {
        const { rewardId } = req.body;
        const reward = await Reward.findById(rewardId);
        if (!reward) return res.status(404).json({ success: false, message: 'Reward not found' });
        
        const profile = await UserXP.findOne({ userId: req.user._id });
        if (!profile || profile.coins < reward.costCoins) {
            return res.status(400).json({ success: false, message: 'Insufficient coins' });
        }
        
        
        profile.coins -= reward.costCoins;
        await profile.save();
        
        
        const transaction = await RewardTransaction.create({
            userId: req.user._id,
            rewardId,
            tenantId: req.tenant?._id,
            coinsSpent: reward.costCoins
        });
        
        res.status(200).json({ success: true, data: transaction });
    } catch (error) { next(error); }
};
