const mongoose = require('mongoose');
const Conversation = require('../models/communication/Conversation');
const Message = require('../models/communication/Message');
const VirtualClassroom = require('../models/communication/VirtualClassroom');
const MeetingSession = require('../models/communication/MeetingSession');
const Recording = require('../models/communication/Recording');
const WhiteboardSession = require('../models/communication/WhiteboardSession');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');
const socketManager = require('../services/socketManagerService');

const requireTenantId = (req, res) => {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
        res.status(403).json({ success: false, message: 'Tenant context is required' });
        return null;
    }
    return tenantId;
};

const buildUserMap = async (ids) => {
    const validIds = [...new Set(ids.filter(Boolean).map(id => id.toString()))]
        .filter(id => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) return new Map();

    const [students, teachers, admins, parents] = await Promise.all([
        Student.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Teacher.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Admin.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean(),
        Parent.find({ _id: { $in: validIds } }).select('fullName name email profileImage role').lean()
    ]);
    return new Map([...students, ...teachers, ...admins, ...parents].map(u => [u._id.toString(), u]));
};

exports.createConversation = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { type, participants, title, description, avatarUrl, courseId } = req.body || {};
        if (!Array.isArray(participants) || participants.length === 0) {
            return res.status(400).json({ success: false, message: 'participants must be a non-empty array' });
        }

        const uniqueParticipants = [...new Set(participants.map(p => String(p)))];
        if (!uniqueParticipants.every(id => mongoose.Types.ObjectId.isValid(id))) {
            return res.status(400).json({ success: false, message: 'All participant IDs must be valid ObjectIds' });
        }

        if (!uniqueParticipants.includes(String(req.user._id))) {
            return res.status(403).json({ success: false, message: 'Caller must be included in participants' });
        }

        if (type === 'Direct' && uniqueParticipants.length === 2) {
            const existing = await Conversation.findOne({
                tenantId,
                type: 'Direct',
                participants: { $all: uniqueParticipants, $size: 2 }
            });
            if (existing) return res.status(200).json({ success: true, data: existing });
        }

        const convo = new Conversation({
            type,
            participants: uniqueParticipants,
            title,
            description,
            avatarUrl,
            courseId,
            tenantId
        });
        await convo.save();
        res.status(201).json({ success: true, data: convo });
    } catch (error) { next(error); }
};

exports.getConversations = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const convos = await Conversation.find({ participants: req.user._id, tenantId })
            .sort({ lastMessageAt: -1 })
            .lean();

        const userMap = await buildUserMap(convos.flatMap(c => c.participants || []));
        const hydrated = convos.map(c => ({
            ...c,
            participants: (c.participants || []).map(pid => userMap.get(pid.toString()) || pid)
        }));
        res.status(200).json({ success: true, data: hydrated });
    } catch (error) { next(error); }
};

exports.sendMessage = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { conversationId, content, type, attachments, replyTo } = req.body || {};
        if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({ success: false, message: 'Valid conversationId is required' });
        }
        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({ success: false, message: 'content must be a non-empty string' });
        }

        const convo = await Conversation.findOne({ _id: conversationId, tenantId });
        if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const isParticipant = (convo.participants || []).some(p => p.toString() === req.user._id.toString());
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const message = new Message({
            conversationId,
            senderId: req.user._id,
            content,
            type,
            attachments: Array.isArray(attachments) ? attachments : undefined,
            replyTo
        });
        await message.save();

        await Conversation.findOneAndUpdate({ _id: conversationId, tenantId }, { lastMessageAt: Date.now() });

        socketManager.broadcastMessage(conversationId, message);

        res.status(201).json({ success: true, data: message });
    } catch (error) { next(error); }
};

exports.getMessageHistory = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid conversation ID' });
        }

        const convo = await Conversation.findOne({ _id: id, tenantId });
        if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const isParticipant = (convo.participants || []).some(p => p.toString() === req.user._id.toString());
        if (!isParticipant) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const messages = await Message.find({ conversationId: id })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        const userMap = await buildUserMap(messages.map(m => m.senderId));
        const hydrated = messages.map(m => ({
            ...m,
            senderId: m.senderId ? (userMap.get(m.senderId.toString()) || m.senderId) : null
        }));

        res.status(200).json({ success: true, data: hydrated });
    } catch (error) { next(error); }
};



exports.createClassroom = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { title, description, courseId, settings, isActive } = req.body || {};
        const classroom = new VirtualClassroom({
            title,
            description,
            courseId,
            settings,
            isActive: isActive !== undefined ? Boolean(isActive) : true,
            hostId: req.user._id,
            tenantId
        });
        await classroom.save();
        res.status(201).json({ success: true, data: classroom });
    } catch (error) { next(error); }
};

exports.startMeeting = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { classroomId } = req.body || {};
        if (!classroomId || !mongoose.Types.ObjectId.isValid(classroomId)) {
            return res.status(400).json({ success: false, message: 'Valid classroomId is required' });
        }

        const classroom = await VirtualClassroom.findOne({ _id: classroomId, tenantId });
        if (!classroom) return res.status(404).json({ success: false, message: 'Classroom not found' });

        const role = (req.user?.role || '').toLowerCase();
        if (String(classroom.hostId) !== String(req.user._id) && role !== 'admin' && role !== 'super admin') {
            return res.status(403).json({ success: false, message: 'Only the classroom host or Admin can start a meeting' });
        }

        const session = new MeetingSession({ classroomId });
        await session.save();
        res.status(201).json({ success: true, data: session });
    } catch (error) { next(error); }
};

exports.getRecordings = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const classroomIds = await VirtualClassroom.find({ tenantId }).distinct('_id');
        const sessionIds = await MeetingSession.find({ classroomId: { $in: classroomIds } }).distinct('_id');
        const recordings = await Recording.find({ sessionId: { $in: sessionIds } }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: recordings });
    } catch (error) { next(error); }
};



exports.createWhiteboardSession = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { sessionId } = req.body || {};
        if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({ success: false, message: 'Valid sessionId is required' });
        }

        const session = await MeetingSession.findById(sessionId);
        if (!session) return res.status(404).json({ success: false, message: 'Meeting session not found' });

        const classroom = await VirtualClassroom.findOne({ _id: session.classroomId, tenantId });
        if (!classroom) return res.status(404).json({ success: false, message: 'Meeting session not found' });

        const whiteboard = new WhiteboardSession({ sessionId });
        await whiteboard.save();
        res.status(201).json({ success: true, data: whiteboard });
    } catch (error) { next(error); }
};
