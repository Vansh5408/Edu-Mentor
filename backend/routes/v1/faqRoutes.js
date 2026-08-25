const express = require('express');
const router = express.Router();
const faqController = require('../../controllers/faqController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.get('/', faqController.getFAQs);


router.use(protect);
router.use(authorize('Admin'));
router.post('/', faqController.createFAQ);
router.put('/:id', faqController.updateFAQ);
router.delete('/:id', faqController.deleteFAQ);

module.exports = router;
