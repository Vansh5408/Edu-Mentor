const SkillProfile = require('../models/hr/SkillProfile');
const TrainingProgram = require('../models/hr/TrainingProgram');

class TrainingEngineService {
    
    async updateSkillProfile(organizationId, userId, technicalSkills, teachingSkills) {
        return await SkillProfile.findOneAndUpdate(
            { organizationId, userId },
            { technicalSkills, teachingSkills },
            { upsert: true, new: true }
        );
    }

    async createTrainingProgram(organizationId, data) {
        return await TrainingProgram.create({
            organizationId, ...data
        });
    }

    async enrollEmployee(programId, userId) {
        const program = await TrainingProgram.findById(programId);
        if (!program) throw new Error("Program not found");

        
        const isEnrolled = program.enrolledEmployees.some(e => e.employeeId.toString() === userId.toString());
        if (!isEnrolled) {
            program.enrolledEmployees.push({ employeeId: userId, status: 'Enrolled' });
            await program.save();
        }
        return program;
    }
}

module.exports = new TrainingEngineService();
