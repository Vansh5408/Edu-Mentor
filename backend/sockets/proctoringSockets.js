const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const ExamSession = require('../models/ExamSession');
const proctoringEngine = require('../services/proctoringEngine');
const logger = require('../utils/logger');
const { authenticateSocketUser } = require('../middlewares/authMiddleware');

module.exports = function initProctoringSockets(io) {
  const proctorIo = io.of('/proctoring');

  proctorIo.use(async (socket, next) => {
    try {
      socket.user = await authenticateSocketUser(socket);
      return next();
    } catch (_err) {
      return next(new Error('Authentication error'));
    }
  });

  proctorIo.on('connection', (socket) => {
    logger.info(`Socket connected to /proctoring: ${socket.id}`);

    socket.on('join_session', async (sessionId) => {
      try {
        if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
          return socket.emit('proctor_error', { message: 'Invalid session ID' });
        }
        const session = await ExamSession.findById(sessionId).select('studentId examId');
        if (!session) {
          return socket.emit('proctor_error', { message: 'Session not found' });
        }
        const role = String(socket.user.role || '').toLowerCase();
        const isOwner = String(session.studentId) === String(socket.user.id);
        const isStaff = role === 'teacher' || role === 'admin' || role === 'superadmin' || role === 'institute owner';
        if (!isOwner && !isStaff) {
          return socket.emit('proctor_error', { message: 'Forbidden: not session owner' });
        }
        socket.join(`session_${sessionId}`);
        socket.sessionId = sessionId;
        socket.examId = session.examId ? String(session.examId) : null;
        logger.info(`User ${socket.user.id} joined proctoring session ${sessionId}`);
      } catch (err) {
        logger.error('Error joining proctoring session', err);
        socket.emit('proctor_error', { message: 'Failed to join session' });
      }
    });

    socket.on('monitor_exam', async (examId) => {
      try {
        if (!examId || !mongoose.Types.ObjectId.isValid(examId)) {
          return socket.emit('proctor_error', { message: 'Invalid exam ID' });
        }
        const role = String(socket.user.role || '').toLowerCase();
        const isAdmin = role === 'admin' || role === 'superadmin' || role === 'institute owner';
        if (role !== 'teacher' && !isAdmin) {
          return socket.emit('proctor_error', { message: 'Forbidden: insufficient permissions' });
        }

        const exam = await Exam.findById(examId).select('createdBy');
        if (!exam) {
          return socket.emit('proctor_error', { message: 'Exam not found' });
        }
        if (!isAdmin && String(exam.createdBy || '') !== String(socket.user.id)) {
          return socket.emit('proctor_error', { message: 'Forbidden: not exam owner' });
        }

        socket.join(`monitor_${examId}`);
        logger.info(`Staff ${socket.user.id} monitoring exam ${examId}`);
      } catch (err) {
        logger.error('Error monitoring exam', err);
        socket.emit('proctor_error', { message: 'Failed to monitor exam' });
      }
    });

    socket.on('proctor_event', async (data = {}) => {
      try {
        if (!socket.sessionId) return;

        const payload = {
          sessionId: socket.sessionId,
          eventType: data.eventType,
          metadata: data.metadata,
        };

        const event = await proctoringEngine.recordEvent(payload);

        // Emit only to the exam room bound to the verified session, never client-supplied data.examId.
        if (socket.examId) {
          proctorIo.to(`monitor_${socket.examId}`).emit('student_event', {
            studentId: socket.user.id,
            sessionId: socket.sessionId,
            event,
          });
        }
      } catch (err) {
        logger.error('Error processing socket proctor event', err);
      }
    });

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected from /proctoring: ${socket.id}`);
      if (socket.sessionId) {
        try {
          await proctoringEngine.recordEvent({
            sessionId: socket.sessionId,
            eventType: 'network_offline',
            metadata: { reason: 'socket_disconnect' },
          });
        } catch (e) {
          logger.error('Failed to log disconnect event', e);
        }
      }
    });
  });
};
