const express = require('express');
const router = express.Router();
const gamificationController = require('../../controllers/gamificationController');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);


router.post('/xp', gamificationController.addXP);
router.get('/profile', gamificationController.getProfile);


router.get('/badges', gamificationController.getBadges);


router.get('/leaderboard', gamificationController.getLeaderboard);


router.get('/rewards', gamificationController.getRewards);
router.post('/rewards/redeem', gamificationController.redeemReward);

module.exports = router;
