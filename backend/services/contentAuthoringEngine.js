const { LessonDraft } = require('../models/LessonDraft');
const LessonVersion = require('../models/LessonVersion');
const logger = require('../utils/logger');
const aiProviderService = require('./aiProviderService'); 

class ContentAuthoringEngine {
  
  async saveDraft(draftId, updateData) {
    try {
      const draft = await LessonDraft.findByIdAndUpdate(
        draftId,
        { ...updateData, $currentDate: { updatedAt: true } },
        { returnDocument: 'after', runValidators: true }
      );
      return draft;
    } catch (err) {
      logger.error('Error saving draft:', err);
      throw err;
    }
  }

  async validateDraft(draftId) {
    const draft = await LessonDraft.findById(draftId);
    if (!draft) throw new Error('Draft not found');

    const errors = [];
    
    
    draft.blocks.forEach((block, index) => {
        if (!block.content || (typeof block.content === 'string' && block.content.trim() === '')) {
            errors.push({ blockId: block._id, message: `Block ${index + 1} (${block.type}) is empty.` });
        }
    });

    if (errors.length > 0) {
        draft.validationErrors = errors;
        await draft.save();
        return { isValid: false, errors };
    }

    draft.validationErrors = [];
    await draft.save();
    return { isValid: true };
  }

  async requestAIOutline(topic) {
      try {
          // AI prompt to generate block structure
          const promptData = {
             subject: 'Content Authoring',
             topic,
             instruction: 'Generate a lesson outline with JSON blocks. Types: heading, paragraph, image_placeholder, quiz_placeholder'
          };
          
          
          return [
              { type: 'heading', content: `Introduction to ${topic}` },
              { type: 'paragraph', content: 'Add your introductory text here.' },
              { type: 'heading', content: 'Core Concepts' },
              { type: 'paragraph', content: 'Explain the main ideas.' }
          ];
      } catch (e) {
          throw new Error('AI generation failed');
      }
  }
}

module.exports = new ContentAuthoringEngine();
