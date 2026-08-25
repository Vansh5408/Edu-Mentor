const AIModel = require('../models/AIModel');
const AIService = require('../models/AIService');
const PromptTemplate = require('../models/PromptTemplate');
const AIUsageMetric = require('../models/AIUsageMetric');
const AIEvaluation = require('../models/AIEvaluation');
const AIPolicy = require('../models/AIPolicy');

exports.registerModel = async (req, res) => {
  try {
    const model = new AIModel(req.body);
    await model.save();
    res.status(201).json({ success: true, data: model });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await AIService.find().populate('primaryModelId');
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createPrompt = async (req, res) => {
  try {
    const prompt = new PromptTemplate(req.body);
    await prompt.save();
    res.status(201).json({ success: true, data: prompt });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getUsageMetrics = async (req, res) => {
  try {
    const metrics = await AIUsageMetric.find().sort({ date: -1 }).limit(30);
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getEvaluations = async (req, res) => {
  try {
    const evals = await AIEvaluation.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: evals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const policy = new AIPolicy(req.body);
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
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
    res.status(500).json({ success: false, error: error.message });
  }
};
