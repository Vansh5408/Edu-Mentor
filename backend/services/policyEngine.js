const mongoose = require('mongoose');
const DataRetentionPolicy = require('../models/DataRetentionPolicy');
const DataClassification = require('../models/DataClassification');

class PolicyEngine {
  async getRetentionPolicy(dataType) {
    return await DataRetentionPolicy.findOne({ dataType });
  }

  async evaluateDataAccess(userRole, classificationLevelId) {
    if (!classificationLevelId || !mongoose.Types.ObjectId.isValid(classificationLevelId)) {
      return false;
    }

    const classification = await DataClassification.findById(classificationLevelId);
    if (!classification) return false;

    if (classification.level === 'Public') return true;
    if (classification.level === 'Internal') return Boolean(userRole && userRole !== 'Guest');

    if (['Sensitive', 'Highly Sensitive'].includes(classification.level)) {
      return userRole === 'Admin' || userRole === 'Super Admin';
    }

    return false;
  }
}

module.exports = new PolicyEngine();
