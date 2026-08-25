const Language = require('../../models/I18n/languageModel');
const TranslationService = require('../../services/I18n/translationService');
const AccessibilityService = require('../../services/I18n/accessibilityService');

exports.getLanguages = async (req, res, next) => {
  try {
    const languages = await Language.find({ status: { $in: ['Active', 'Beta'] } });
    res.status(200).json({ success: true, data: languages });
  } catch (error) {
    next(error);
  }
};

exports.getTranslations = async (req, res, next) => {
  try {
    const { language } = req.params;
    const { module = 'common' } = req.query;
    
    
    const dictionary = await TranslationService.getTranslationDictionary(language, module);
    res.status(200).json(dictionary);
  } catch (error) {
    next(error);
  }
};

exports.updateTranslation = async (req, res, next) => {
  try {
    const { key, language, value, module } = req.body;
    const translation = await TranslationService.updateTranslation(key, language, value, module, req.user.id, req.user.role);
    res.status(200).json({ success: true, data: translation });
  } catch (error) {
    next(error);
  }
};

exports.translateDynamicContent = async (req, res, next) => {
  try {
    const { entityId, entityType, field, language, originalText } = req.body;
    const localized = await TranslationService.translateDynamicContent(entityId, entityType, field, language, originalText, req.user.id);
    res.status(200).json({ success: true, data: localized });
  } catch (error) {
    next(error);
  }
};

exports.getUserPreferences = async (req, res, next) => {
  try {
    const preferences = await AccessibilityService.getUserPreferences(req.user.id);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    next(error);
  }
};

exports.updateUserPreferences = async (req, res, next) => {
  try {
    const preferences = await AccessibilityService.updateUserPreferences(req.user.id, req.user.role, req.body);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    next(error);
  }
};
