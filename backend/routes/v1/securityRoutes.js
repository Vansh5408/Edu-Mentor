const express = require('express');
const {
  getActiveSessions,
  terminateSession,
  getTrustedDevices,
  removeDevice,
  getAuditLogs,
  getActivityHistory,
  requestDataExport,
  requestAccountDeletion,
  prepare2FA,
  verify2FA
} = require('../../controllers/securityController');
const authMiddleware = require('../../middlewares/authMiddleware');
const { requirePermission } = require('../../middlewares/permissionMiddleware');

const router = express.Router();

router.use(authMiddleware);


router.route('/sessions')
  .get(getActiveSessions);
router.route('/sessions/:id')
  .delete(terminateSession);


router.route('/devices')
  .get(getTrustedDevices);
router.route('/devices/:id')
  .delete(removeDevice);


router.get('/activity', getActivityHistory);


router.get('/audit', requirePermission('systemConfiguration', 'Read'), getAuditLogs);


router.post('/export', requestDataExport);
router.post('/delete-account', requestAccountDeletion);


router.post('/2fa/setup', prepare2FA);
router.post('/2fa/verify', verify2FA);

module.exports = router;
