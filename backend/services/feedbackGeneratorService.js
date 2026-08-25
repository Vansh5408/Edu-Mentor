const TeacherFeedback = require('../models/ai-teacher/TeacherFeedback');

class FeedbackGeneratorService {
    
        async generateFeedback(evaluationId, teacherId, tenantId, evaluationScore) {
        
        
        await new Promise(resolve => setTimeout(resolve, 1500));

        let draft = "";
        if (evaluationScore >= 90) {
            draft = "Excellent work on this assignment! You clearly understood the core concepts and articulated your thoughts well. Keep up the fantastic effort.";
        } else if (evaluationScore >= 70) {
            draft = "Good job on this submission. You grasped the main ideas, but there are a few areas where you could provide more detail and structure. Review the rubric criteria for specific improvements.";
        } else {
            draft = "Thank you for your submission. It looks like you struggled with some of the core concepts here. Let's schedule some time to review this together so we can clear up any confusion.";
        }

        const feedback = await TeacherFeedback.create({
            teacherId, evaluationId, tenantId,
            aiDraftedContent: draft,
            finalContent: draft, 
            isApproved: false
        });

        return feedback;
    }
}

module.exports = new FeedbackGeneratorService();
