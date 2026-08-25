const proctoringEngine = require('../services/proctoringEngine');
const logger = require('../utils/logger');
const { verifyToken } = require('../utils/jwt');

module.exports = function initProctoringSockets(io) {
  const proctorIo = io.of('/proctoring');

  
  proctorIo.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      
      const decoded = verifyToken(token); 
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  proctorIo.on('connection', (socket) => {
    logger.info(`Socket connected to /proctoring: ${socket.id}`);

    
    socket.on('join_session', (sessionId) => {
       socket.join(`session_${sessionId}`);
       socket.sessionId = sessionId;
       logger.info(`User ${socket.user.id} joined proctoring session ${sessionId}`);
    });

    
    socket.on('monitor_exam', (examId) => {
        if (socket.user.role === 'Teacher' || socket.user.role === 'Admin') {
            socket.join(`monitor_${examId}`);
            logger.info(`Teacher ${socket.user.id} monitoring exam ${examId}`);
        }
    });

    
    socket.on('proctor_event', async (data) => {
        try {
            
            
            if (!socket.sessionId) return;

            const payload = {
                sessionId: socket.sessionId,
                eventType: data.eventType,
                metadata: data.metadata
            };

            const event = await proctoringEngine.recordEvent(payload);

            
            
            
            
            if (data.examId) {
                proctorIo.to(`monitor_${data.examId}`).emit('student_event', {
                    studentId: socket.user.id,
                    sessionId: socket.sessionId,
                    event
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
                    metadata: { reason: 'socket_disconnect' }
                });
             } catch (e) {
                logger.error('Failed to log disconnect event', e);
             }
        }
    });
  });
};
