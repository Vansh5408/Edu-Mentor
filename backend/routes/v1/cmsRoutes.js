const express = require('express');
const router = express.Router();
const pageController = require('../../controllers/pageController');
const navigationController = require('../../controllers/navigationController');
const { protect, authorize } = require('../../middlewares/authMiddleware');
const validate = require('../../middlewares/validationMiddleware');


router.get('/pages', pageController.getPages);
router.get('/pages/:slug', pageController.getPageBySlug);


router.get('/menus', navigationController.getMenus);
router.get('/menus/:name', navigationController.getMenuByName);


router.use(protect);
router.use(authorize('Admin'));

router.post('/pages', pageController.createPage);
router.put('/pages/:id', pageController.updatePage);
router.delete('/pages/:id', pageController.deletePage);

router.post('/menus', navigationController.createMenu);
router.put('/menus/:id', navigationController.updateMenu);
router.delete('/menus/:id', navigationController.deleteMenu);

module.exports = router;
