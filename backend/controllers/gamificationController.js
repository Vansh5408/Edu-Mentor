const mongoose = require('mongoose');
const UserXP = require('../models/Gamification/UserXP');
const Achievement = require('../models/Gamification/Achievement');
require('../models/Gamification/Badge');
const Reward = require('../models/Gamification/Reward');
const RewardTransaction = require('../models/Gamification/RewardTransaction');
const EngagementEvent = require('../models/Gamification/EngagementEvent');
const LearningStreak = require('../models/Gamification/LearningStreak');
const rewardEngine = require('../services/rewardEngineService');
const leaderboardService = require('../services/leaderboardService');

// Restrict direct client XP triggers to prevent farming of server-verified rewards.
const CLIENT_ALLOWED_ACTIONS = new Set(['DAILY_LOGIN']);
const SERVER_ONLY_ACTIONS = new Set(['QUIZ_COMPLETE', 'LESSON_COMPLETE', 'COURSE_COMPLETE']);

exports.addXP = async (req, res, next) => {
  try {
    const { actionType } = req.body;
    if (!req.tenant?._id) {
      return res.status(400).json({ success: false, message: 'Tenant context is required' });
    }
    if (typeof actionType !== 'string' || !actionType.trim()) {
      return res.status(400).json({ success: false, message: 'Valid actionType is required' });
    }

    const normalizedAction = actionType.trim().toUpperCase();
    if (SERVER_ONLY_ACTIONS.has(normalizedAction)) {
      return res.status(403).json({
        success: false,
        message: 'This XP action can only be awarded by the server upon completion'
      });
    }
    if (!CLIENT_ALLOWED_ACTIONS.has(normalizedAction)) {
      return res.status(400).json({ success: false, message: 'Unsupported action type' });
    }

    if (normalizedAction === 'DAILY_LOGIN') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const alreadyClaimed = await EngagementEvent.exists({
        userId: req.user._id,
        tenantId: req.tenant._id,
        actionType: 'DAILY_LOGIN',
        timestamp: { $gte: startOfDay }
      });
      if (alreadyClaimed) {
        return res.status(200).json({ success: false, message: 'Daily login XP already awarded today' });
      }
    }

    const result = await rewardEngine.processEvent(req.user._id, req.tenant._id, normalizedAction, {});
    if (!result.success) return res.status(400).json(result);
    res.status(200).json(result);
  } catch (error) { next(error); }
};

exports.getProfile = async (req, res, next) => {
  try {
    let profile = await UserXP.findOne({ userId: req.user._id });
    if (!profile) {
      if (!req.tenant?._id) {
        return res.status(400).json({ success: false, message: 'Tenant context is required' });
      }
      profile = await UserXP.create({ userId: req.user._id, tenantId: req.tenant._id });
    }

    const streak = await LearningStreak.findOne({ userId: req.user._id });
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
    const type = typeof req.query.type === 'string' ? req.query.type : 'global';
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
    if (!req.tenant?._id) {
      return res.status(400).json({ success: false, message: 'Tenant context is required' });
    }
    const rewards = await Reward.find({ tenantId: req.tenant._id, isActive: true });
    res.status(200).json({ success: true, data: rewards });
  } catch (error) { next(error); }
};

exports.redeemReward = async (req, res, next) => {
  let stockDecremented = false;
  let coinsDeducted = false;
  let reward = null;

  try {
    const { rewardId } = req.body;
    if (!req.tenant?._id) {
      return res.status(400).json({ success: false, message: 'Tenant context is required' });
    }
    if (typeof rewardId !== 'string' || !mongoose.Types.ObjectId.isValid(rewardId)) {
      return res.status(400).json({ success: false, message: 'Valid rewardId is required' });
    }

    reward = await Reward.findOne({ _id: rewardId, tenantId: req.tenant._id, isActive: true });
    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found or inactive' });
    }

    if (reward.costCoins < 0) {
      return res.status(400).json({ success: false, message: 'Invalid reward cost' });
    }

    if (reward.stockAvailable >= 0) {
      const reserved = await Reward.findOneAndUpdate(
        { _id: reward._id, tenantId: req.tenant._id, isActive: true, stockAvailable: { $gt: 0 } },
        { $inc: { stockAvailable: -1 } },
        { returnDocument: 'after' }
      );
      if (!reserved) {
        return res.status(409).json({ success: false, message: 'Reward is out of stock' });
      }
      stockDecremented = true;
    }

    const updatedProfile = await UserXP.findOneAndUpdate(
      { userId: req.user._id, tenantId: req.tenant._id, coins: { $gte: reward.costCoins } },
      { $inc: { coins: -reward.costCoins } },
      { returnDocument: 'after' }
    );

    if (!updatedProfile) {
      if (stockDecremented) {
        await Reward.findByIdAndUpdate(reward._id, { $inc: { stockAvailable: 1 } });
        stockDecremented = false;
      }
      return res.status(400).json({ success: false, message: 'Insufficient coins' });
    }
    coinsDeducted = true;

    const transaction = await RewardTransaction.create({
      userId: req.user._id,
      rewardId: reward._id,
      tenantId: req.tenant._id,
      coinsSpent: reward.costCoins
    });

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    if (coinsDeducted && reward) {
      await UserXP.findOneAndUpdate(
        { userId: req.user._id, tenantId: req.tenant._id },
        { $inc: { coins: reward.costCoins } }
      ).catch(() => {});
    }
    if (stockDecremented && reward) {
      await Reward.findByIdAndUpdate(reward._id, { $inc: { stockAvailable: 1 } }).catch(() => {});
    }
    next(error);
  }
};
