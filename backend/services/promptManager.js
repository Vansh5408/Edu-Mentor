const PromptTemplate = require('../models/PromptTemplate');

class PromptManager {
    async getTemplate(serviceId) {
    const prompt = await PromptTemplate.findOne({ serviceId, status: 'Approved' }).sort({ version: -1 });
    if (!prompt) return null;
    return prompt;
  }

    compilePrompt(templateString, variables = {}) {
    let compiled = templateString;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      compiled = compiled.replace(regex, value);
    }
    return compiled;
  }

  async createTemplate(templateData) {
    const template = new PromptTemplate(templateData);
    await template.save();
    return template;
  }
}

module.exports = new PromptManager();
