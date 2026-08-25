const express = require('express');
const router = express.Router();
const testimonialController = require('../../controllers/testimonialController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.get('/', testimonialController.getTestimonials);


router.use(protect);
router.use(authorize('Admin'));
router.post('/', testimonialController.createTestimonial);
router.put('/:id', testimonialController.updateTestimonial);
router.delete('/:id', testimonialController.deleteTestimonial);

module.exports = router;
