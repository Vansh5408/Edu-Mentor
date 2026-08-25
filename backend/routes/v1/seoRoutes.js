const express = require('express');
const router = express.Router();
const seoController = require('../../controllers/seoController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.get('/config', seoController.getSEOSettingByRoute);


router.use(protect);
router.use(authorize('Admin'));
router.get('/', seoController.getSEOSettings);
router.post('/', seoController.createSEOSetting);
router.put('/:id', seoController.updateSEOSetting);
router.delete('/:id', seoController.deleteSEOSetting);

module.exports = router;
