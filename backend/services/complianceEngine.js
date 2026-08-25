const ComplianceRule = require('../models/ComplianceRule');
const DataAsset = require('../models/DataAsset');

class ComplianceEngine {
    async calculateComplianceScore() {
    const rules = await ComplianceRule.find({ isActive: true });
    if (rules.length === 0) return 100; 

    let totalPoints = 0;
    let earnedPoints = 0;

    
    for (const rule of rules) {
      const weight = rule.severity === 'Critical' ? 4 : rule.severity === 'High' ? 3 : rule.severity === 'Medium' ? 2 : 1;
      totalPoints += weight;
      
      const isCompliant = await this.evaluateRule(rule);
      if (isCompliant) {
        earnedPoints += weight;
      }
    }

    const score = (earnedPoints / totalPoints) * 100;
    return Math.round(score * 10) / 10;
  }

  async evaluateRule(rule) {
    
    
    if (rule.framework === 'GDPR') {
        
        const assetsWithoutRetention = await DataAsset.countDocuments({ category: 'Student Data', retentionPolicyId: { $exists: false } });
        return assetsWithoutRetention === 0;
    }
    return true; 
  }

  async getDashboardMetrics() {
    const score = await this.calculateComplianceScore();
    const activeRules = await ComplianceRule.countDocuments({ isActive: true });
    
    return {
      complianceScore: score,
      activeRulesCount: activeRules,
      recentViolations: 0, 
      pendingRequests: 0 
    };
  }
}

module.exports = new ComplianceEngine();
