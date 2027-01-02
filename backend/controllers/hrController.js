const mongoose = require('mongoose');
const hrManager = require('../services/hrManagementEngineService');
const attendanceEngine = require('../services/attendanceEngineService');
const performanceEngine = require('../services/performanceEngineService');
const EmployeeProfile = require('../models/hr/EmployeeProfile');
const LeaveRequest = require('../models/hr/LeaveRequest');
const PerformanceReview = require('../models/hr/PerformanceReview');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');

const requireOrgId = (req, res) => {
    const orgId = req.tenant?._id;
    if (!orgId) {
        res.status(403).json({ success: false, message: 'Tenant context is required' });
        return null;
    }
    return orgId;
};

const hydrateUserFields = async (docs, fields) => {
    const allIds = [];
    for (const doc of docs) {
        for (const field of fields) {
            if (doc && doc[field]) allIds.push(doc[field].toString());
        }
    }
    const validIds = [...new Set(allIds)].filter(id => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) return docs;

    const [students, teachers, admins, parents] = await Promise.all([
        Student.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Teacher.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Admin.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Parent.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean()
    ]);
    const userMap = new Map([...students, ...teachers, ...admins, ...parents].map(u => [u._id.toString(), u]));

    return docs.map(doc => {
        if (!doc) return doc;
        const copy = { ...doc };
        for (const field of fields) {
            if (copy[field]) {
                const matched = userMap.get(copy[field].toString());
                if (matched) copy[field] = matched;
            }
        }
        return copy;
    });
};

exports.createEmployee = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { userData, hrData, isTeacher, teacherData } = req.body || {};
        if (!userData || typeof userData !== 'object' || !hrData || typeof hrData !== 'object') {
            return res.status(400).json({ success: false, message: 'userData and hrData objects are required' });
        }

        const safeUserData = {
            fullName: userData.fullName,
            name: userData.name,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            password: userData.password,
            phoneNumber: userData.phoneNumber,
            role: userData.role,
            qualification: userData.qualification,
            experience: userData.experience,
            bio: userData.bio,
            subjects: userData.subjects
        };
        const safeHrData = {
            employeeId: hrData.employeeId,
            jobTitle: hrData.jobTitle,
            employmentType: hrData.employmentType,
            joiningDate: hrData.joiningDate,
            departmentId: hrData.departmentId,
            managerId: hrData.managerId,
            salaryBand: hrData.salaryBand,
            emergencyContact: hrData.emergencyContact
        };
        const safeTeacherData = teacherData && typeof teacherData === 'object' ? {
            qualifications: teacherData.qualifications,
            subjects: teacherData.subjects,
            yearsOfExperience: teacherData.yearsOfExperience,
            certifications: teacherData.certifications,
            professionalGoals: teacherData.professionalGoals
        } : null;

        const result = await hrManager.onboardEmployee(orgId, safeUserData, safeHrData, Boolean(isTeacher), safeTeacherData);
        res.status(201).json({ success: true, data: result });
    } catch (error) { next(error); }
};

exports.getEmployees = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const directory = await hrManager.getEmployeeDirectory(orgId);
        res.status(200).json({ success: true, data: directory });
    } catch (error) { next(error); }
};


exports.recordAttendance = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { action } = req.body || {};
        if (action !== 'clockIn' && action !== 'clockOut') {
            return res.status(400).json({ success: false, message: 'Invalid action. Must be clockIn or clockOut' });
        }

        const record = action === 'clockIn'
            ? await attendanceEngine.clockIn(orgId, req.user._id)
            : await attendanceEngine.clockOut(orgId, req.user._id);

        res.status(200).json({ success: true, data: record });
    } catch (error) { next(error); }
};

exports.createLeaveRequest = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const { leaveType, startDate, endDate, reason } = req.body || {};
        const leave = await attendanceEngine.submitLeaveRequest(orgId, req.user._id, {
            leaveType,
            startDate,
            endDate,
            reason
        });
        res.status(201).json({ success: true, data: leave });
    } catch (error) { next(error); }
};

exports.getLeaves = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const query = { organizationId: orgId };
        const role = (req.user?.role || '').toLowerCase();
        if (role !== 'admin' && role !== 'institute owner' && role !== 'super admin') {
            query.userId = req.user._id;
        }
        const leaves = await LeaveRequest.find(query).lean();
        const hydrated = await hydrateUserFields(leaves, ['userId']);
        res.status(200).json({ success: true, data: hydrated });
    } catch (error) { next(error); }
};


exports.getPerformanceReviews = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const reviews = await PerformanceReview.find({ organizationId: orgId }).lean();
        const hydrated = await hydrateUserFields(reviews, ['employeeId', 'reviewerId']);
        res.status(200).json({ success: true, data: hydrated });
    } catch (error) { next(error); }
};

exports.analyzeBurnout = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const targetUserId = req.params.userId;
        if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
            return res.status(400).json({ success: false, message: 'Invalid userId' });
        }
        const insight = await performanceEngine.analyzeTeacherBurnoutRisk(orgId, targetUserId);
        res.status(200).json({ success: true, data: insight });
    } catch (error) { next(error); }
};


exports.getDashboardData = async (req, res, next) => {
    try {
        const orgId = requireOrgId(req, res);
        if (!orgId) return;

        const totalEmployees = await EmployeeProfile.countDocuments({ organizationId: orgId, status: 'Active' });
        const pendingLeaves = await LeaveRequest.countDocuments({ organizationId: orgId, status: 'Pending' });

        res.status(200).json({
            success: true,
            data: { headcount: totalEmployees, pendingLeaves }
        });
    } catch (error) { next(error); }
};
