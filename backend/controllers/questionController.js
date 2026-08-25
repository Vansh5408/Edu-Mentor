const QuestionBank = require('../models/QuestionBank');
const aiProviderService = require('../services/aiProviderService');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const logger = require('../utils/logger');

exports.createQuestion = async (req, res, next) => {
  try {
    const question = new QuestionBank({
      ...req.body,
      createdBy: req.user._id,
      tenantId: req.tenant?._id
    });
    await question.save();
    res.status(201).json({ success: true, data: question });
  } catch (error) {
    logger.error('Error creating question:', error);
    next(error);
  }
};

exports.searchQuestions = async (req, res, next) => {
  try {
    const { subject, topic, difficulty, type } = req.query;
    const filter = { status: 'published' };
    
    
    if (subject) filter['metadata.subject'] = subject;
    if (topic) filter['metadata.topic'] = topic;
    if (difficulty) filter['metadata.difficulty'] = difficulty;
    if (type) filter.type = type;

    const questions = await QuestionBank.find(filter).limit(100);
    res.status(200).json({ success: true, count: questions.length, data: questions });
  } catch (error) {
    logger.error('Error searching questions:', error);
    next(error);
  }
};

exports.generateAIQuestions = async (req, res, next) => {
  try {
    const { subject, topic, bloomLevel, count = 5, difficulty, questionType } = req.body;
    
    if (!subject || !topic) {
        throw new BadRequestError('Subject and topic are required for AI generation');
    }

    const generated = await aiProviderService.generateQuestions({
        subject, topic, bloomLevel, count, difficulty, questionType
    });

    
    const savedDrafts = await QuestionBank.insertMany(
        generated.map(q => ({
            ...q,
            createdBy: req.user._id,
            tenantId: req.tenant?._id
        }))
    );

    res.status(201).json({ success: true, data: savedDrafts });
  } catch (error) {
    logger.error('Error in AI generation endpoint:', error);
    next(error);
  }
};

exports.importQuestions = async (req, res, next) => {
    
    res.status(200).json({ success: true, message: 'Import API prepared' });
};

exports.exportQuestions = async (req, res, next) => {
    
    res.status(200).json({ success: true, message: 'Export API prepared' });
};
