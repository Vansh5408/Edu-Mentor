const EmployeeProfile = require('../models/hr/EmployeeProfile');
const TeacherProfile = require('../models/hr/TeacherProfile');
const User = require('../models/Student/Student');

class HRManagementEngineService {
    
    async onboardEmployee(organizationId, userData, hrData, isTeacher = false, teacherData = null) {
        
        const user = await User.create({
            ...userData,
            role: isTeacher ? 'Teacher' : 'Staff',
            tenantId: organizationId 
        });

        
        const employee = await EmployeeProfile.create({
            organizationId,
            userId: user._id,
            employeeId: hrData.employeeId || `EMP-${Date.now()}`,
            jobTitle: hrData.jobTitle,
            employmentType: hrData.employmentType,
            joiningDate: hrData.joiningDate || new Date(),
            departmentId: hrData.departmentId
        });

        
        let teacherProfile = null;
        if (isTeacher && teacherData) {
            teacherProfile = await TeacherProfile.create({
                employeeProfileId: employee._id,
                qualifications: teacherData.qualifications,
                subjects: teacherData.subjects,
                yearsOfExperience: teacherData.yearsOfExperience
            });
        }

        return { user, employee, teacherProfile };
    }

    async getEmployeeDirectory(organizationId) {
        return await EmployeeProfile.find({ organizationId })
            .populate('userId', 'firstName lastName email profilePicture')
            .populate('departmentId', 'name');
    }
}

module.exports = new HRManagementEngineService();
