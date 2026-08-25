const AIModel = require('../models/AIModel');
const AIService = require('../models/AIService');

class AIRegistry {
  async registerModel(modelData) {
    const model = new AIModel(modelData);
    await model.save();
    return model;
  }

  async getActiveServices() {
    return await AIService.find({ status: 'Operational' }).populate('primaryModelId');
  }

  async getServiceConfiguration(serviceName) {
    const service = await AIService.findOne({ serviceName }).populate('primaryModelId').populate('fallbackModelId');
    if (!service) throw new Error(`Service ${serviceName} not found`);
    return service;
  }

  async updateServiceStatus(serviceId, status) {
    return await AIService.findByIdAndUpdate(serviceId, { status }, { new: true });
  }
}

module.exports = new AIRegistry();
