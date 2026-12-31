const express = require('express');
const router = express.Router();
const workflowController = require('../controllers/workflowController');
const { verifyToken } = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Admin', 'Teacher', 'SuperAdmin']));

router.route('/')
  .post(roleMiddleware(['Admin', 'SuperAdmin']), workflowController.createWorkflow)
  .get(workflowController.getWorkflows);

router.route('/executions')
  .get(workflowController.getExecutionHistory);

router.route('/:id/execute')
  .post(workflowController.executeWorkflow);

router.route('/rules')
  .post(roleMiddleware(['Admin', 'SuperAdmin']), workflowController.createRule)
  .get(workflowController.getRules);

router.route('/analytics')
  .get(workflowController.getAnalytics);

router.route('/approval')
  .post(workflowController.createApproval)
  .get(workflowController.getApprovals);

router.route('/approval/:id')
  .post(workflowController.processApproval);

module.exports = router;
