const mongoose = require('mongoose');
const Language = require('../../models/I18n/languageModel');
const TranslationService = require('../../services/I18n/translationService');
const AccessibilityService = require('../../services/I18n/accessibilityService');
const { BadRequestError, UnauthorizedError } = require('../../utils/AppError');

const ALLOWED_ENTITY_TYPES = ['Course', 'Lesson', 'Assignment', 'QuizQuestion', 'Announcement'];

const getUserId = (req) => {
  const id = req.user && (req.user.id || req.user._id);
  if (!id) throw new UnauthorizedError('Authentication required');
  return id;
};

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

    if (typeof language !== 'string' || !language.trim()) {
      throw new BadRequestError('Valid language parameter is required');
    }
    if (typeof module !== 'string' || !module.trim()) {
      throw new BadRequestError('Valid module parameter is required');
    }
    
    
    const dictionary = await TranslationService.getTranslationDictionary(language.trim(), module.trim());
    res.status(200).json(dictionary);
  } catch (error) {
    next(error);
  }
};

exports.updateTranslation = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { key, language, value, module } = req.body || {};
    if (typeof key !== 'string' || !key.trim()) {
      throw new BadRequestError('key must be a non-empty string');
    }
    if (typeof language !== 'string' || !language.trim()) {
      throw new BadRequestError('language must be a non-empty string');
    }
    if (typeof value !== 'string') {
      throw new BadRequestError('value must be a string');
    }
    if (typeof module !== 'string' || !module.trim()) {
      throw new BadRequestError('module must be a non-empty string');
    }
    const translation = await TranslationService.updateTranslation(
      key.trim(),
      language.trim(),
      value,
      module.trim(),
      userId,
      req.user.role === 'Teacher' ? 'Teacher' : 'Admin'
    );
    res.status(200).json({ success: true, data: translation });
  } catch (error) {
    next(error);
  }
};

exports.translateDynamicContent = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { entityId, entityType, field, language, originalText } = req.body || {};
    if (typeof entityId !== 'string' || !mongoose.Types.ObjectId.isValid(entityId)) {
      throw new BadRequestError('Valid entityId is required');
    }
    if (typeof entityType !== 'string' || !ALLOWED_ENTITY_TYPES.includes(entityType)) {
      throw new BadRequestError('Invalid entityType');
    }
    if (typeof field !== 'string' || !field.trim()) {
      throw new BadRequestError('field must be a non-empty string');
    }
    if (typeof language !== 'string' || !language.trim()) {
      throw new BadRequestError('language must be a non-empty string');
    }
    if (typeof originalText !== 'string') {
      throw new BadRequestError('originalText must be a string');
    }
    const localized = await TranslationService.translateDynamicContent(
      entityId,
      entityType,
      field.trim(),
      language.trim(),
      originalText,
      userId
    );
    res.status(200).json({ success: true, data: localized });
  } catch (error) {
    next(error);
  }
};

exports.getUserPreferences = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const preferences = await AccessibilityService.getUserPreferences(userId);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    next(error);
  }
};

exports.updateUserPreferences = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const allowedPayload = {};
    if (body.preferredLanguage !== undefined) allowedPayload.preferredLanguage = body.preferredLanguage;
    if (body.accessibility !== undefined) allowedPayload.accessibility = body.accessibility;
    if (body.captionSettings !== undefined) allowedPayload.captionSettings = body.captionSettings;

    const preferences = await AccessibilityService.updateUserPreferences(userId, req.user.role, allowedPayload);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    next(error);
  }
};
