const StudentProfile = require('../models/StudentProfile');
const AttendanceSession = require('../models/AttendanceSession');
const AttendanceRecord = require('../models/AttendanceRecord');
const ClassSchedule = require('../models/ClassSchedule');
const SchoolCalendar = require('../models/SchoolCalendar');
const LeaveRequest = require('../models/LeaveRequest');
const FeeRecord = require('../models/FeeRecord');
const ParentTeacherMeeting = require('../models/ParentTeacherMeeting');
const SchoolAnnouncement = require('../models/SchoolAnnouncement');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

exports.getStudentProfile = async (req, res, next) => {
    try {
        let profile = await StudentProfile.findOne({ userId: req.params.id });
        if (!profile) {
            
            profile = new StudentProfile({
                userId: req.params.id,
                tenantId: req.tenant?._id,
                admissionNumber: `ADM-${Date.now()}`,
                class: "10",
                section: "A",
                academicSession: "2026-2027"
            });
            await profile.save();
        }
        res.status(200).json({ success: true, data: profile });
    } catch (error) { next(error); }
};

exports.markAttendance = async (req, res, next) => {
    try {
        const { date, class: className, section, records } = req.body;
        
        let session = await AttendanceSession.findOne({ date, class: className, section });
        if (!session) {
            session = new AttendanceSession({
                date,
                class: className,
                section,
                markedBy: req.user._id,
                tenantId: req.tenant?._id
            });
            await session.save();
        }

        const formattedRecords = records.map(r => ({
            sessionId: session._id,
            studentId: r.studentId,
            status: r.status,
            date,
            tenantId: req.tenant?._id
        }));

        await AttendanceRecord.insertMany(formattedRecords);

        res.status(201).json({ success: true, data: session });
    } catch (error) { next(error); }
};

exports.getAttendanceReport = async (req, res, next) => {
    try {
        const records = await AttendanceRecord.find({ studentId: req.query.studentId });
        res.status(200).json({ success: true, data: records });
    } catch (error) { next(error); }
};

exports.getTimetable = async (req, res, next) => {
    try {
        const schedule = await ClassSchedule.find({ class: req.query.class, section: req.query.section });
        res.status(200).json({ success: true, data: schedule });
    } catch (error) { next(error); }
};

exports.getCalendar = async (req, res, next) => {
    try {
        const events = await SchoolCalendar.find({ tenantId: req.tenant?._id });
        res.status(200).json({ success: true, data: events });
    } catch (error) { next(error); }
};

exports.submitLeaveRequest = async (req, res, next) => {
    try {
        const leave = new LeaveRequest({
            ...req.body,
            requesterId: req.user._id,
            role: req.user.role,
            tenantId: req.tenant?._id
        });
        await leave.save();
        res.status(201).json({ success: true, data: leave });
    } catch (error) { next(error); }
};

exports.getFees = async (req, res, next) => {
    try {
        const fees = await FeeRecord.find({ studentId: req.user._id });
        res.status(200).json({ success: true, data: fees });
    } catch (error) { next(error); }
};

exports.scheduleMeeting = async (req, res, next) => {
    try {
        const meeting = new ParentTeacherMeeting({
            ...req.body,
            parentId: req.user.role === 'Parent' ? req.user._id : req.body.parentId,
            tenantId: req.tenant?._id
        });
        await meeting.save();
        res.status(201).json({ success: true, data: meeting });
    } catch (error) { next(error); }
};

exports.getAnnouncements = async (req, res, next) => {
    try {
        const notices = await SchoolAnnouncement.find({ tenantId: req.tenant?._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: notices });
    } catch (error) { next(error); }
};
