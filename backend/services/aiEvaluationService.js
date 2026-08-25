const EvaluationResult = require('../models/ai-teacher/EvaluationResult');
const AssessmentRubric = require('../models/ai-teacher/AssessmentRubric');
const rubricEngine = require('./rubricEngineService');

class AIEvaluationService {
    
        async evaluateSubmission(studentId, assignmentId, rubricId, tenantId, submissionText) {
        
        const rubric = await AssessmentRubric.findById(rubricId);
        if (!rubric) throw new Error('Rubric not found');

        
        await new Promise(resolve => setTimeout(resolve, 2000));

        
        const mockAiCriteriaScores = rubric.criteria.map(c => {
            
            const score = Math.floor(Math.random() * (95 - 60 + 1) + 60);
            return {
                criteriaName: c.name,
                score: score,
                aiFeedback: `The submission demonstrated reasonable competency in ${c.name}, though some areas lacked depth.`
            };
        });

        const suggestedScore = rubricEngine.calculateWeightedScore(rubric, mockAiCriteriaScores);

        
        const result = await EvaluationResult.create({
            studentId, assignmentId, rubricId, tenantId,
            aiSuggestedScore: suggestedScore,
            aiExplanation: 'The score was generated based on the weighted rubric criteria. The student showed strong technical accuracy but struggled slightly with grammatical structure.',
            criteriaScores: mockAiCriteriaScores,
            status: 'Pending Teacher Approval' 
        });

        return result;
    }
}

module.exports = new AIEvaluationService();
