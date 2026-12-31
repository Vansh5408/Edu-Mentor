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

if (!isTest) {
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
}

if (!isProd) {
  transports.push(
    new winston.transports.Console({
      level: isTest ? (process.env.LOG_LEVEL || 'error') : 'debug',
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
} else if (transports.length === 0) {
  transports.push(new winston.transports.Console({ format: logFormat }));
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (isProd ? 'info' : isTest ? 'error' : 'debug'),
  format: logFormat,
  defaultMeta: { service: 'edumentor-api' },
  transports,
});

module.exports = logger;
