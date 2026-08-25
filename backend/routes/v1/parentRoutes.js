const express = require('express');
const router = express.Router();
const parentController = require('../../controllers/parentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);
router.use(roleMiddleware(['Parent', 'Admin']));

router.post('/link-student', asyncWrapper(parentController.linkStudent));
router.get('/children', asyncWrapper(parentController.getChildren));
router.get('/children/:id/performance', asyncWrapper(parentController.getStudentPerformance));

module.exports = router;
