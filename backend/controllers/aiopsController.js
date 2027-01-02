const AIModel = require('../models/AIModel');
const AIService = require('../models/AIService');
const PromptTemplate = require('../models/PromptTemplate');
const AIUsageMetric = require('../models/AIUsageMetric');
const AIEvaluation = require('../models/AIEvaluation');
const AIPolicy = require('../models/AIPolicy');
const logger = require('../utils/logger');

exports.registerModel = async (req, res) => {
  try {
    const {
      name,
      provider,
      version,
      status,
      capabilities,
      costPer1kTokensPrompt,
      costPer1kTokensCompletion,
      contextWindowSize,
      metadata
    } = req.body || {};

    const model = new AIModel({
      name,
      provider,
      version,
      status,
      capabilities,
      costPer1kTokensPrompt,
      costPer1kTokensCompletion,
      contextWindowSize,
      metadata
    });
    await model.save();
    res.status(201).json({ success: true, data: model });
  } catch (error) {
    logger.error('registerModel error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await AIService.find().populate('primaryModelId');
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    logger.error('getServices error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch AI services' });
  }
};

exports.createPrompt = async (req, res) => {
  try {
    const { name, serviceId, description, templateString, systemPrompt, version, status } = req.body || {};
    const prompt = new PromptTemplate({
      name,
      serviceId,
      description,
      templateString,
      systemPrompt,
      version,
      status: status === 'Approved' ? 'Draft' : status,
      authorId: req.user?._id
    });
    await prompt.save();
    res.status(201).json({ success: true, data: prompt });
  } catch (error) {
    logger.error('createPrompt error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getUsageMetrics = async (req, res) => {
  try {
    const metrics = await AIUsageMetric.find().sort({ date: -1 }).limit(30);
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    logger.error('getUsageMetrics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch usage metrics' });
  }
};

exports.getEvaluations = async (req, res) => {
  try {
    const evals = await AIEvaluation.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: evals });
  } catch (error) {
    logger.error('getEvaluations error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch evaluations' });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const {
      name,
      type,
      description,
      rules,
      targetScope,
      targetId,
      enforcementAction,
      isActive
    } = req.body || {};

    const policy = new AIPolicy({
      name,
      type,
      description,
      rules,
      targetScope,
      targetId,
      enforcementAction,
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    logger.error('createPolicy error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const activeModels = await AIModel.countDocuments({ status: 'Active' });
    const activeServices = await AIService.countDocuments({ status: 'Operational' });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dailyUsage = await AIUsageMetric.findOne({ date: today, aggregationLevel: 'System' });

    res.status(200).json({
      success: true,
      data: {
        activeModels,
        activeServices,
        totalRequestsToday: dailyUsage ? dailyUsage.totalRequests : 0,
        estimatedCostToday: dailyUsage ? dailyUsage.totalCost : 0,
        avgLatencyMs: dailyUsage ? dailyUsage.averageLatencyMs : 0
      }
    });
  } catch (error) {
    logger.error('getDashboard error:', error);
    res.status(500).json({ success: false, error: 'Failed to load AIOPS dashboard' });
  }
};
