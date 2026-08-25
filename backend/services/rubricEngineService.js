const AssessmentRubric = require('../models/ai-teacher/AssessmentRubric');

class RubricEngineService {
    
        calculateWeightedScore(rubric, criteriaScores) {
        let finalScore = 0;
        let totalWeight = 0;
        
        for (const criteria of rubric.criteria) {
            const scoreObj = criteriaScores.find(c => c.criteriaName === criteria.name);
            if (scoreObj) {
                
                finalScore += (scoreObj.score * (criteria.weightage / 100));
                totalWeight += criteria.weightage;
            }
        }
        
        if (totalWeight === 0) return 0;
        
        
        return Math.round((finalScore / totalWeight) * 100);
    }
}

module.exports = new RubricEngineService();
