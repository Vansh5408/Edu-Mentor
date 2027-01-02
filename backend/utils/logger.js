const path = require('path');
const fs = require('fs');
const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');

const isTest = process.env.NODE_ENV === 'test';
const isProd = process.env.NODE_ENV === 'production';
const logsDir = path.join(__dirname, '..', 'logs');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const transports = [];
const enableFileLogs = !isTest && (!isProd || process.env.ENABLE_FILE_LOGS === 'true');

if (enableFileLogs) {
  try {
    fs.mkdirSync(logsDir, { recursive: true });

    transports.push(
      new DailyRotateFile({
        filename: path.join(logsDir, 'application-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
      }),
      new DailyRotateFile({
        filename: path.join(logsDir, 'error-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
      })
    );
  } catch (err) {
    console.warn(`File logging disabled (${err.message}); falling back to console logging.`);
  }
}

if (isProd) {
  transports.push(
    new winston.transports.Console({
      level: process.env.LOG_LEVEL || 'info',
      format: logFormat,
    })
  );
} else {
  transports.push(
    new winston.transports.Console({
      level: isTest ? (process.env.LOG_LEVEL || 'error') : 'debug',
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isProd ? 'info' : isTest ? 'error' : 'debug'),
  format: logFormat,
  defaultMeta: { service: 'edumentor-api' },
  transports,
});

module.exports = logger;
