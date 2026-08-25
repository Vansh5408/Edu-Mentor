const Career = require('../models/Career');
const CareerRecommendation = require('../models/CareerRecommendation');
const CareerRoadmap = require('../models/CareerRoadmap');
const aiProviderService = require('./aiProviderService');
const logger = require('../utils/logger');

class CareerRecommendationEngine {

  async generateRecommendations(assessment) {
    try {
      
      const allCareers = await Career.find({ isActive: true });
      
      
      const promptData = {
          scores: assessment.scores,
          preferences: assessment.learningPreferences,
          availableCareers: allCareers.map(c => ({ id: c._id, title: c.title, category: c.category }))
      };

      
      
      
      
      const recommendationsList = this._mockAIMatching(promptData);

      
      const recommendation = new CareerRecommendation({
          studentId: assessment.studentId,
          assessmentId: assessment._id,
          tenantId: assessment.tenantId,
          recommendations: recommendationsList
      });

      await recommendation.save();
      
      
      if (recommendationsList.length > 0) {
          await this.generateRoadmap(assessment.studentId, recommendationsList[0].careerId, assessment.tenantId);
      }

      return recommendation;
    } catch (error) {
      logger.error('Error in CareerRecommendationEngine:', error);
      throw error;
    }
  }

  async generateRoadmap(studentId, careerId, tenantId) {
      const career = await Career.findById(careerId);
      if (!career) return null;

      
      let roadmap = await CareerRoadmap.findOne({ studentId, careerId });
      if (roadmap) return roadmap;

      
      const milestones = [
          {
              title: `Complete foundational subjects for ${career.title}`,
              type: 'academic',
              description: `Focus on ${career.recommendedSubjects.join(', ')}`,
              timeline: 'Current Year'
          }
      ];

      career.requiredSkills.forEach((skill, index) => {
          milestones.push({
              title: `Acquire skill: ${skill}`,
              type: 'skill',
              description: `Take courses or do projects related to ${skill}`,
              timeline: `Year +${index + 1}`
          });
      });

      if (career.requiredExams.length > 0) {
          milestones.push({
              title: `Clear Competitive Exams`,
              type: 'exam',
              description: `Prepare for ${career.requiredExams.join(', ')}`,
              timeline: `Graduation Year`
          });
      }

      roadmap = new CareerRoadmap({
          studentId,
          careerId,
          tenantId,
          currentClass: '10th', 
          targetYear: new Date().getFullYear() + 4,
          milestones,
          overallProgress: 0
      });

      await roadmap.save();
      return roadmap;
  }

  _mockAIMatching(promptData) {
      
      const shuffled = promptData.availableCareers.sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 3).map((c, index) => ({
          careerId: c.id,
          matchPercentage: 95 - (index * 10),
          rationale: `Based on your high scores in ${Object.keys(promptData.scores)[0]}, ${c.title} is a great fit.`
      }));
  }
}

module.exports = new CareerRecommendationEngine();
