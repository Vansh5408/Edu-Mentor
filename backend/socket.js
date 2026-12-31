const socketIo = require('socket.io');
const { verifyAccessToken } = require('./middlewares/authMiddleware');
const { isOriginAllowed } = require('./config');
const logger = require('./utils/logger');
const initProctoringSockets = require('./sockets/proctoringSockets');

let io;

const initSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST'],
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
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

  io.on('connection', (socket) => {
    logger.info(`User connected: ${socket.user.id} (${socket.user.role})`);

    socket.join(`user_${socket.user.id}`);
    if (socket.user.role) {
      socket.join(`role_${socket.user.role}`);
    }

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.user.id}`);
    });
  });

  initProctoringSockets(io);

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

module.exports = {
  initSocket,
  getIo,
};
