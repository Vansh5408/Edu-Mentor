const AIUsageMetric = require('../models/AIUsageMetric');
const AIModel = require('../models/AIModel');

class CostTracker {
    async trackUsage(serviceId, modelId, tokensPrompt, tokensCompletion, latencyMs) {
    try {
      const model = await AIModel.findById(modelId);
      if (!model) return;

      const costPrompt = (tokensPrompt / 1000) * model.costPer1kTokensPrompt;
      const costCompletion = (tokensCompletion / 1000) * model.costPer1kTokensCompletion;
      const totalCost = costPrompt + costCompletion;

      
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await AIUsageMetric.findOneAndUpdate(
        { date: today, aggregationLevel: 'System' },
        {
          $inc: {
            totalRequests: 1,
            successfulRequests: 1,
            totalTokens: tokensPrompt + tokensCompletion,
            totalCost: totalCost
          }
        },
        { upsert: true, new: true }
      );
      
    } catch (err) {
      console.error('Failed to track AI usage cost', err);
    }
  }
}

module.exports = new CostTracker();
