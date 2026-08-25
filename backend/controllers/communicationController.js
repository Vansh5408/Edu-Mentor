const Conversation = require('../models/communication/Conversation');
const Message = require('../models/communication/Message');
const VirtualClassroom = require('../models/communication/VirtualClassroom');
const MeetingSession = require('../models/communication/MeetingSession');
const Recording = require('../models/communication/Recording');
const WhiteboardSession = require('../models/communication/WhiteboardSession');
const socketManager = require('../services/socketManagerService');



exports.createConversation = async (req, res, next) => {
    try {
        const { type, participants, title } = req.body;
        
        
        if (type === 'Direct' && participants.length === 2) {
            const existing = await Conversation.findOne({
                type: 'Direct',
                participants: { $all: participants }
            });
            if (existing) return res.status(200).json({ success: true, data: existing });
        }

        const convo = new Conversation({
            type,
            participants,
            title,
            tenantId: req.tenant?._id
        });
        await convo.save();
        res.status(201).json({ success: true, data: convo });
    } catch (error) { next(error); }
};

exports.getConversations = async (req, res, next) => {
    try {
        const convos = await Conversation.find({ participants: req.user._id })
            .sort({ lastMessageAt: -1 })
            .populate('participants', 'firstName lastName profilePictureUrl');
        res.status(200).json({ success: true, data: convos });
    } catch (error) { next(error); }
};

exports.sendMessage = async (req, res, next) => {
    try {
        const { conversationId, content, type, attachments } = req.body;
        
        const message = new Message({
            conversationId,
            senderId: req.user._id,
            content,
            type,
            attachments
        });
        await message.save();

        await Conversation.findByIdAndUpdate(conversationId, { lastMessageAt: Date.now() });
        
        
        socketManager.broadcastMessage(conversationId, message);

        res.status(201).json({ success: true, data: message });
    } catch (error) { next(error); }
};

exports.getMessageHistory = async (req, res, next) => {
    try {
        const { id } = req.params; 
        const messages = await Message.find({ conversationId: id })
            .sort({ createdAt: -1 })
            .limit(50) 
            .populate('senderId', 'firstName lastName avatar');
            
        res.status(200).json({ success: true, data: messages });
    } catch (error) { next(error); }
};



exports.createClassroom = async (req, res, next) => {
    try {
        const classroom = new VirtualClassroom({
            ...req.body,
            hostId: req.user._id,
            tenantId: req.tenant?._id
        });
        await classroom.save();
        res.status(201).json({ success: true, data: classroom });
    } catch (error) { next(error); }
};

exports.startMeeting = async (req, res, next) => {
    try {
        const { classroomId } = req.body;
        const session = new MeetingSession({ classroomId });
        await session.save();
        res.status(201).json({ success: true, data: session });
    } catch (error) { next(error); }
};

exports.getRecordings = async (req, res, next) => {
    try {
        const recordings = await Recording.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: recordings });
    } catch (error) { next(error); }
};



exports.createWhiteboardSession = async (req, res, next) => {
    try {
        const { sessionId } = req.body;
        const whiteboard = new WhiteboardSession({ sessionId });
        await whiteboard.save();
        res.status(201).json({ success: true, data: whiteboard });
    } catch (error) { next(error); }
};
