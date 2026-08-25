const PerformanceReview = require('../models/hr/PerformanceReview');
const TeacherProfile = require('../models/hr/TeacherProfile');
const EmployeeProfile = require('../models/hr/EmployeeProfile');

class PerformanceEngineService {
    
    async createReview(organizationId, data) {
        return await PerformanceReview.create({
            organizationId,
            ...data
        });
    }

        async analyzeTeacherBurnoutRisk(organizationId, userId) {
        const employee = await EmployeeProfile.findOne({ organizationId, userId });
        if (!employee) throw new Error("Employee not found");

        const teacher = await TeacherProfile.findOne({ employeeProfileId: employee._id });
        if (!teacher) return { riskScore: 0, recommendations: ["Not a teacher. N/A."] };

        let riskScore = 0;
        let recommendations = [];

        
        if (teacher.weeklyTeachingHours > 25) {
            riskScore += 40;
            recommendations.push("High weekly teaching hours detected. Consider reducing course load.");
        }

        
        if (teacher.totalStudentsAssigned > 150) {
            riskScore += 30;
            recommendations.push("High student-to-teacher ratio. Consider providing a Teaching Assistant.");
        }

        
        const insight = await PerformanceReview.create({
            organizationId,
            employeeId: userId,
            reviewerId: userId, 
            reviewPeriod: `Insight-${Date.now()}`,
            reviewType: 'AI Insight',
            burnoutRiskScore: riskScore,
            aiRecommendations: recommendations,
            status: 'Draft'
        });

        return insight;
    }
}

module.exports = new PerformanceEngineService();
