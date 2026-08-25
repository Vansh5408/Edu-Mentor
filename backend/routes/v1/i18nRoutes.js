const express = require('express');
const router = express.Router();
const i18nController = require('../../controllers/I18n/i18nController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleGuard = require('../../middlewares/roleMiddleware');


router.get('/languages', i18nController.getLanguages);
router.get('/translations/:language', i18nController.getTranslations);


router.use(authMiddleware);


router.get('/preferences', i18nController.getUserPreferences);
router.put('/preferences', i18nController.updateUserPreferences);


router.post('/translations', roleGuard(['Admin', 'Teacher']), i18nController.updateTranslation);
router.post('/content/translate', roleGuard(['Admin', 'Teacher']), i18nController.translateDynamicContent);

module.exports = router;
