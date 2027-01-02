const crypto = require('crypto');
const mongoose = require('mongoose');
const EmployeeProfile = require('../models/hr/EmployeeProfile');
const TeacherProfile = require('../models/hr/TeacherProfile');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Student = require('../models/Student/Student');
const Parent = require('../models/Parent/Parent');

class HRManagementEngineService {

    async onboardEmployee(organizationId, userData, hrData, isTeacher = false, teacherData = null) {
        if (!organizationId) throw new Error('Organization ID is required');
        if (!userData || typeof userData.email !== 'string' || !userData.email.trim()) {
            throw new Error('Valid email is required for employee onboarding');
        }
        if (!hrData || !hrData.jobTitle || !hrData.employmentType) {
            throw new Error('jobTitle and employmentType are required');
        }

        const requestedRole = isTeacher ? 'Teacher' : (userData.role || '').trim();
        const fullName = (
            userData.fullName ||
            userData.name ||
            [userData.firstName, userData.lastName].filter(Boolean).join(' ')
        ).trim();
        if (!fullName) {
            throw new Error('fullName (or name/firstName) is required');
        }

        const password = typeof userData.password === 'string' && userData.password.length >= 8
            ? userData.password
            : crypto.randomBytes(24).toString('hex');

        let user;
        if (requestedRole === 'Teacher') {
            user = await Teacher.create({
                fullName,
                name: fullName,
                email: userData.email.trim().toLowerCase(),
                password,
                phoneNumber: userData.phoneNumber,
                qualification: userData.qualification,
                experience: userData.experience,
                bio: userData.bio,
                subjects: Array.isArray(userData.subjects) ? userData.subjects : undefined,
                role: 'Teacher'
            });
        } else if (requestedRole === 'Admin') {
            user = await Admin.create({
                fullName,
                name: fullName,
                email: userData.email.trim().toLowerCase(),
                password,
                role: 'Admin'
            });
        } else {
            throw new Error(`Unsupported employee role "${requestedRole || 'Staff'}". Supported roles: Teacher, Admin.`);
        }

        const employee = await EmployeeProfile.create({
            organizationId,
            userId: user._id,
            employeeId: hrData.employeeId || `EMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            jobTitle: hrData.jobTitle,
            employmentType: hrData.employmentType,
            joiningDate: hrData.joiningDate || new Date(),
            departmentId: hrData.departmentId,
            managerId: hrData.managerId,
            salaryBand: hrData.salaryBand,
            emergencyContact: hrData.emergencyContact
        });

        let teacherProfile = null;
        if (requestedRole === 'Teacher' && teacherData) {
            teacherProfile = await TeacherProfile.create({
                employeeProfileId: employee._id,
                qualifications: teacherData.qualifications,
                subjects: teacherData.subjects,
                yearsOfExperience: teacherData.yearsOfExperience,
                certifications: teacherData.certifications,
                professionalGoals: teacherData.professionalGoals
            });
        }

        return { user, employee, teacherProfile };
    }

    async getEmployeeDirectory(organizationId) {
        const employees = await EmployeeProfile.find({ organizationId })
            .populate('departmentId', 'name')
            .lean();

        const userIds = [...new Set(
            employees.map(e => e.userId).filter(Boolean).map(id => id.toString())
        )].filter(id => mongoose.Types.ObjectId.isValid(id));

        if (userIds.length === 0) return employees;

        const [teachers, admins, students, parents] = await Promise.all([
            Teacher.find({ _id: { $in: userIds } }).select('fullName name email profileImage role').lean(),
            Admin.find({ _id: { $in: userIds } }).select('fullName name email profileImage role').lean(),
            Student.find({ _id: { $in: userIds } }).select('fullName name email profileImage role').lean(),
            Parent.find({ _id: { $in: userIds } }).select('fullName name email profileImage role').lean()
        ]);
        const userMap = new Map([...teachers, ...admins, ...students, ...parents].map(u => [u._id.toString(), u]));

        return employees.map(emp => ({
            ...emp,
            userId: emp.userId ? (userMap.get(emp.userId.toString()) || emp.userId) : null
        }));
    }
}

module.exports = new HRManagementEngineService();
