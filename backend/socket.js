const socketIo = require('socket.io');
const { authenticateSocketUser } = require('./middlewares/authMiddleware');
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

  io.use(async (socket, next) => {
    try {
      socket.user = await authenticateSocketUser(socket);
      return next();
    } catch (_err) {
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
