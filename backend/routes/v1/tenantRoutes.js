const express = require('express');
const router = express.Router();
const tenantController = require('../../controllers/tenantController');
const { protect, authorize } = require('../../middlewares/authMiddleware');

const authorizeSuperAdmin = authorize('SuperAdmin', 'Admin'); 




router.post('/', protect, authorizeSuperAdmin, tenantController.createTenant);
router.get('/', protect, authorizeSuperAdmin, tenantController.getTenants);





router.get('/settings', tenantController.getTenantSettings);


router.use(protect);
router.use(authorize('Admin'));

router.put('/settings', tenantController.updateTenantSettings);
router.put('/theme', tenantController.updateTenantTheme);
router.post('/domain', tenantController.configureDomain);
router.get('/dashboard', tenantController.getTenantDashboard);

module.exports = router;
