const AIEvaluation = require('../models/AIEvaluation');

class EvaluationEngine {
    async submitFeedback(evaluationData) {
    const evaluation = new AIEvaluation(evaluationData);
    await evaluation.save();
    
    
    if (evaluation.rating <= 2 || evaluation.safetyScore < 50) {
      this.flagForReview(evaluation);
    }
    return evaluation;
  }

  async getRecentEvaluations(serviceId, limit = 50) {
    const query = serviceId ? { serviceId } : {};
    return await AIEvaluation.find(query).sort({ createdAt: -1 }).limit(limit);
  }

  async flagForReview(evaluation) {
    
    const AIIncident = require('../models/AIIncident');
    await AIIncident.create({
      title: 'Low Quality AI Response Flagged',
      serviceId: evaluation.serviceId,
      requestId: evaluation.requestId,
      severity: 'High',
      incidentType: 'Performance Degradation',
      status: 'Open'
    });
  }
}

module.exports = new EvaluationEngine();
