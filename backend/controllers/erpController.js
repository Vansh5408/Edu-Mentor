const mongoose = require('mongoose');
const StudentProfile = require('../models/StudentProfile');
const AttendanceSession = require('../models/AttendanceSession');
const AttendanceRecord = require('../models/AttendanceRecord');
const ClassSchedule = require('../models/ClassSchedule');
const SchoolCalendar = require('../models/SchoolCalendar');
const LeaveRequest = require('../models/LeaveRequest');
const FeeRecord = require('../models/FeeRecord');
const ParentTeacherMeeting = require('../models/ParentTeacherMeeting');
const SchoolAnnouncement = require('../models/SchoolAnnouncement');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/AppError');

const requireTenantId = (req) => {
    const tenantId = req.tenant?._id;
    if (!tenantId) throw new ForbiddenError('Tenant context is required');
    return tenantId;
};

const isStaff = (role) => {
    const r = (role || '').toLowerCase();
    return r === 'admin' || r === 'super admin' || r === 'teacher' || r === 'institute owner';
};

const isValidHttpUrl = (value) => {
    if (typeof value !== 'string') return false;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
};

exports.getStudentProfile = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const targetId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(targetId)) {
            throw new BadRequestError('Invalid student ID');
        }
        if (!isStaff(req.user?.role) && String(targetId) !== String(req.user._id)) {
            throw new ForbiddenError('Forbidden');
        }

        const profile = await StudentProfile.findOne({ userId: targetId, tenantId });
        if (!profile) {
            throw new NotFoundError('Student profile not found');
        }
        res.status(200).json({ success: true, data: profile });
    } catch (error) { next(error); }
};

exports.markAttendance = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        if (!isStaff(req.user?.role)) {
            throw new ForbiddenError('Only staff can mark attendance');
        }

        const { date, class: className, section, records } = req.body || {};
        if (typeof className !== 'string' || !className.trim() || typeof section !== 'string' || !section.trim()) {
            throw new BadRequestError('class and section must be non-empty strings');
        }
        if (!Array.isArray(records) || records.length === 0) {
            throw new BadRequestError('records must be a non-empty array');
        }

        let session = await AttendanceSession.findOne({ date, class: className, section, tenantId });
        if (!session) {
            session = new AttendanceSession({
                date,
                class: className,
                section,
                markedBy: req.user._id,
                tenantId
            });
            await session.save();
        }

        const formattedRecords = records.map(r => {
            if (!r || !r.studentId || !mongoose.Types.ObjectId.isValid(r.studentId)) {
                throw new BadRequestError('Each attendance record must include a valid studentId');
            }
            return {
                sessionId: session._id,
                studentId: r.studentId,
                status: r.status,
                date,
                tenantId
            };
        });

        await AttendanceRecord.insertMany(formattedRecords);

        res.status(201).json({ success: true, data: session });
    } catch (error) { next(error); }
};

exports.getAttendanceReport = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const studentId = req.query.studentId;
        if (typeof studentId !== 'string' || !mongoose.Types.ObjectId.isValid(studentId)) {
            throw new BadRequestError('Valid studentId query parameter is required');
        }
        if (!isStaff(req.user?.role) && String(studentId) !== String(req.user._id)) {
            throw new ForbiddenError('Forbidden');
        }

        const records = await AttendanceRecord.find({ studentId, tenantId });
        res.status(200).json({ success: true, data: records });
    } catch (error) { next(error); }
};

exports.getTimetable = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const className = req.query.class;
        const section = req.query.section;
        if (typeof className !== 'string' || typeof section !== 'string') {
            throw new BadRequestError('class and section query parameters must be strings');
        }
        const schedule = await ClassSchedule.find({ class: className, section, tenantId });
        res.status(200).json({ success: true, data: schedule });
    } catch (error) { next(error); }
};

exports.getCalendar = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const events = await SchoolCalendar.find({ tenantId });
        res.status(200).json({ success: true, data: events });
    } catch (error) { next(error); }
};

exports.submitLeaveRequest = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const { startDate, endDate, reason, documentUrl } = req.body || {};
        if (documentUrl !== undefined && documentUrl !== '' && !isValidHttpUrl(documentUrl)) {
            throw new BadRequestError('documentUrl must be a valid http or https URL');
        }

        const leave = new LeaveRequest({
            startDate,
            endDate,
            reason,
            documentUrl,
            status: 'Pending',
            requesterId: req.user._id,
            role: req.user.role,
            tenantId
        });
        await leave.save();
        res.status(201).json({ success: true, data: leave });
    } catch (error) { next(error); }
};

exports.getFees = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const fees = await FeeRecord.find({ studentId: req.user._id, tenantId });
        res.status(200).json({ success: true, data: fees });
    } catch (error) { next(error); }
};

exports.scheduleMeeting = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const { studentId, teacherId, parentId, date, timeSlot, mode, meetingLink, agenda } = req.body || {};
        if (meetingLink !== undefined && meetingLink !== '' && !isValidHttpUrl(meetingLink)) {
            throw new BadRequestError('meetingLink must be a valid http or https URL');
        }

        const resolvedParentId = (req.user.role || '').toLowerCase() === 'parent'
            ? req.user._id
            : (isStaff(req.user.role) ? parentId : undefined);

        const meeting = new ParentTeacherMeeting({
            studentId,
            teacherId,
            parentId: resolvedParentId,
            date,
            timeSlot,
            mode,
            meetingLink,
            agenda,
            status: 'Requested',
            tenantId
        });
        await meeting.save();
        res.status(201).json({ success: true, data: meeting });
    } catch (error) { next(error); }
};

exports.getAnnouncements = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req);
        const notices = await SchoolAnnouncement.find({ tenantId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: notices });
    } catch (error) { next(error); }
};
