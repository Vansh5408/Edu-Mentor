const express = require('express');
const router = express.Router();
const mediaController = require('../../controllers/mediaController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.use(protect);
router.use(authorize('Admin'));

router.post('/upload', mediaController.uploadMedia);
router.get('/', mediaController.getMediaAssets);
router.delete('/:id', mediaController.deleteMediaAsset);

module.exports = router;
