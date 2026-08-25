const hrManager = require('../services/hrManagementEngineService');
const attendanceEngine = require('../services/attendanceEngineService');
const performanceEngine = require('../services/performanceEngineService');
const EmployeeProfile = require('../models/hr/EmployeeProfile');
const LeaveRequest = require('../models/hr/LeaveRequest');
const PerformanceReview = require('../models/hr/PerformanceReview');


exports.createEmployee = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const { userData, hrData, isTeacher, teacherData } = req.body;
        
        const result = await hrManager.onboardEmployee(orgId, userData, hrData, isTeacher, teacherData);
        res.status(201).json({ success: true, data: result });
    } catch (error) { next(error); }
};

exports.getEmployees = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const directory = await hrManager.getEmployeeDirectory(orgId);
        res.status(200).json({ success: true, data: directory });
    } catch (error) { next(error); }
};


exports.recordAttendance = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const { action } = req.body; 
        
        let record;
        if (action === 'clockIn') record = await attendanceEngine.clockIn(orgId, req.user._id);
        else if (action === 'clockOut') record = await attendanceEngine.clockOut(orgId, req.user._id);
        
        res.status(200).json({ success: true, data: record });
    } catch (error) { next(error); }
};

exports.createLeaveRequest = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const leave = await attendanceEngine.submitLeaveRequest(orgId, req.user._id, req.body);
        res.status(201).json({ success: true, data: leave });
    } catch (error) { next(error); }
};

exports.getLeaves = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        
        const query = { organizationId: orgId };
        if (req.user.role !== 'Admin' && req.user.role !== 'Institute Owner') {
            query.userId = req.user._id;
        }
        const leaves = await LeaveRequest.find(query).populate('userId', 'firstName lastName');
        res.status(200).json({ success: true, data: leaves });
    } catch (error) { next(error); }
};


exports.getPerformanceReviews = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const reviews = await PerformanceReview.find({ organizationId: orgId }).populate('employeeId reviewerId', 'firstName lastName');
        res.status(200).json({ success: true, data: reviews });
    } catch (error) { next(error); }
};

exports.analyzeBurnout = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const targetUserId = req.params.userId;
        const insight = await performanceEngine.analyzeTeacherBurnoutRisk(orgId, targetUserId);
        res.status(200).json({ success: true, data: insight });
    } catch (error) { next(error); }
};


exports.getDashboardData = async (req, res, next) => {
    try {
        const orgId = req.tenant?._id || req.body.organizationId;
        const totalEmployees = await EmployeeProfile.countDocuments({ organizationId: orgId, status: 'Active' });
        const pendingLeaves = await LeaveRequest.countDocuments({ organizationId: orgId, status: 'Pending' });
        
        res.status(200).json({ 
            success: true, 
            data: { headcount: totalEmployees, pendingLeaves } 
        });
    } catch (error) { next(error); }
};
