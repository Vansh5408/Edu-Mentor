const express = require('express');
const router = express.Router();
const blogController = require('../../controllers/blogController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.get('/', blogController.getPosts);
router.get('/post/:slug', blogController.getPostBySlug);
router.get('/categories', blogController.getCategories);
router.get('/tags', blogController.getTags);


router.use(protect);
router.use(authorize('Admin', 'Teacher')); 

router.post('/', blogController.createPost);
router.put('/:id', blogController.updatePost);
router.delete('/:id', blogController.deletePost);

module.exports = router;
