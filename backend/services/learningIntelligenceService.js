const StudentLearningProfile = require('../models/personalization/StudentLearningProfile');
const KnowledgeGap = require('../models/personalization/KnowledgeGap');
const PersonalizationEvent = require('../models/personalization/PersonalizationEvent');

class LearningIntelligenceService {
    
        async analyzePerformanceEvent(userId, tenantId, subject, topic, score) {
        
        await PersonalizationEvent.create({
            userId, tenantId,
            eventType: 'ASSESSMENT_COMPLETED',
            subject, topic,
            successMetric: score
        });

        
        let profile = await StudentLearningProfile.findOne({ userId });
        if (!profile) {
            profile = new StudentLearningProfile({ userId, tenantId });
        }

        
        const skillIndex = profile.skillProficiency.findIndex(s => s.subject === subject && s.topic === topic);
        if (skillIndex > -1) {
            
            profile.skillProficiency[skillIndex].masteryScore = 
                (profile.skillProficiency[skillIndex].masteryScore * 0.7) + (score * 0.3);
            profile.skillProficiency[skillIndex].lastAssessed = Date.now();
        } else {
            profile.skillProficiency.push({ subject, topic, masteryScore: score, lastAssessed: Date.now() });
        }

        
        
        const avgMastery = profile.skillProficiency.reduce((acc, curr) => acc + curr.masteryScore, 0) / (profile.skillProficiency.length || 1);
        if (avgMastery > 90) profile.globalDifficultyModifier = 1.2; 
        else if (avgMastery < 50) profile.globalDifficultyModifier = 0.8; 
        else profile.globalDifficultyModifier = 1.0; 

        profile.lastUpdatedByAI = Date.now();
        await profile.save();

        
        if (score < 60) {
            
            const existingGap = await KnowledgeGap.findOne({ userId, subject, topic, status: { $ne: 'Resolved' } });
            if (!existingGap) {
                await KnowledgeGap.create({
                    userId, tenantId, subject, topic,
                    confidenceScore: score,
                    identifiedFrom: 'Quiz Failures'
                });
            }
        }
    }
}

module.exports = new LearningIntelligenceService();
