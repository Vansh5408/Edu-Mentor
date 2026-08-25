const DataRetentionPolicy = require('../models/DataRetentionPolicy');
const DataClassification = require('../models/DataClassification');

class PolicyEngine {
    async getRetentionPolicy(dataType) {
    return await DataRetentionPolicy.findOne({ dataType });
  }

    async evaluateDataAccess(userRole, classificationLevelId) {
    const classification = await DataClassification.findById(classificationLevelId);
    
    if (!classification) return true; 

    if (classification.level === 'Public') return true;
    if (classification.level === 'Internal' && userRole !== 'Guest') return true;
    
    if (['Sensitive', 'Highly Sensitive'].includes(classification.level)) {
      if (userRole === 'Admin' || userRole === 'Super Admin') return true;
      return false; 
    }

    return true;
  }
}

module.exports = new PolicyEngine();
