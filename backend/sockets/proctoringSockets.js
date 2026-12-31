const mongoose = require('mongoose');
const ExamSession = require('../models/ExamSession');
const proctoringEngine = require('../services/proctoringEngine');
const logger = require('../utils/logger');
const { verifyAccessToken } = require('../middlewares/authMiddleware');

module.exports = function initProctoringSockets(io) {
  const proctorIo = io.of('/proctoring');

  proctorIo.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = verifyAccessToken(token);
      socket.user = {
        ...decoded,
        id: decoded.id || decoded._id || decoded.userId,
        role: String(decoded.role || '').toLowerCase(),
      };
      return next();
    } catch (err) {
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
        const isStaff = role === 'teacher' || role === 'admin';
        if (!isOwner && !isStaff) {
          return socket.emit('proctor_error', { message: 'Forbidden: not session owner' });
        }
        socket.join(`session_${sessionId}`);
        socket.sessionId = sessionId;
        logger.info(`User ${socket.user.id} joined proctoring session ${sessionId}`);
      } catch (err) {
        logger.error('Error joining proctoring session', err);
        socket.emit('proctor_error', { message: 'Failed to join session' });
      }
    });

    socket.on('monitor_exam', (examId) => {
      const role = String(socket.user.role || '').toLowerCase();
      if (role === 'teacher' || role === 'admin') {
        socket.join(`monitor_${examId}`);
        logger.info(`Staff ${socket.user.id} monitoring exam ${examId}`);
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

        if (data.examId) {
          proctorIo.to(`monitor_${data.examId}`).emit('student_event', {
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
