const Translation = require('../../models/I18n/translationModel');
const LocalizedContent = require('../../models/I18n/localizedContentModel');
const Language = require('../../models/I18n/languageModel');

class TranslationService {
    static async getTranslationDictionary(language, module) {
    
    const translations = await Translation.find({ language, module, status: 'Approved' });
    const dictionary = {};
    translations.forEach(t => {
      dictionary[t.key] = t.value;
    });
    return dictionary;
  }

    static async updateTranslation(key, language, value, module, userId, userModel) {
    const existing = await Translation.findOne({ key, language });
    if (existing) {
      existing.value = value;
      existing.updatedBy = userId;
      existing.userModel = userModel;
      await existing.save();
      return existing;
    }
    
    return Translation.create({
      key, language, value, module, updatedBy: userId, userModel
    });
  }

    static async translateDynamicContent(entityId, entityType, field, language, originalText, userId) {
    
    
    const mockTranslation = `[${language.toUpperCase()}] ${originalText}`;
    
    const localized = await LocalizedContent.findOneAndUpdate(
      { entityId, entityType, language, field },
      { translatedValue: mockTranslation, status: 'Auto', updatedBy: userId },
      { upsert: true, new: true }
    );
    
    return localized;
  }
}

module.exports = TranslationService;
