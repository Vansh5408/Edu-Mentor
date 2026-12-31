const express = require('express');
const router = express.Router();
const iamController = require('../../controllers/iamController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const requireIAM = require('../../middlewares/iamMiddleware');

router.use(authMiddleware);

router.post('/organizations', roleMiddleware(['Admin', 'SuperAdmin']), iamController.createOrganization);
router.get('/organizations', roleMiddleware(['Admin', 'SuperAdmin']), iamController.getOrganizations);

router.post('/roles', requireIAM('role:create'), iamController.createRole);
router.get('/roles', requireIAM('role:read'), iamController.getRoles);

router.post('/permissions', requireIAM('permission:create'), iamController.createPermission);
router.get('/permissions', requireIAM('permission:read'), iamController.getPermissions);

router.post('/access-policy', requireIAM('policy:create'), iamController.createAccessPolicy);
router.get('/audit', requireIAM('audit:read'), iamController.getAuditLogs);

module.exports = router;
