const express = require('express');
const router = express.Router();
const workflowController = require('../controllers/workflowController');




router.route('/')
  .post(workflowController.createWorkflow)
  .get(workflowController.getWorkflows);

router.route('/executions')
  .get(workflowController.getExecutionHistory);

router.route('/:id/execute')
  .post(workflowController.executeWorkflow);

router.route('/rules')
  .post(workflowController.createRule)
  .get(workflowController.getRules);

router.route('/analytics')
  .get(workflowController.getAnalytics);

router.route('/approval')
  .post(workflowController.createApproval)
  .get(workflowController.getApprovals);

router.route('/approval/:id')
  .post(workflowController.processApproval);

module.exports = router;
