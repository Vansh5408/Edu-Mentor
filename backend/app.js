const mongoose = require('mongoose');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./docs/swagger');
const errorHandler = require('./middlewares/errorHandler');
const v1Routes = require('./routes/v1');
const ApiError = require('./utils/ApiError');
const logger = require('./utils/logger');
const { Sentry, isSentryEnabled } = require('./utils/sentry');
const { resolveTenant } = require('./middlewares/tenantMiddleware');
const { getAllowedOrigins, isOriginAllowed } = require('./config');

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

if (isProd) {
  app.set('trust proxy', 1);
}

const backendOrigins = [];
const configuredBackendUrl = (process.env.BACKEND_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
if (configuredBackendUrl) {
  backendOrigins.push(configuredBackendUrl);
  if (configuredBackendUrl.startsWith('https://')) {
    backendOrigins.push(configuredBackendUrl.replace(/^https:\/\//, 'wss://'));
  } else if (configuredBackendUrl.startsWith('http://')) {
    backendOrigins.push(configuredBackendUrl.replace(/^http:\/\//, 'ws://'));
  }
}

const allowedOrigins = getAllowedOrigins();
const connectSrc = Array.from(
  new Set([
    "'self'",
    ...allowedOrigins,
    ...backendOrigins,
    ...(isProd ? [] : ['ws://localhost:*', 'ws://127.0.0.1:*', 'http://localhost:5000', 'http://127.0.0.1:5000']),
  ])
);

const cspDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com'],
  imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com', 'blob:'],
  connectSrc,
  frameSrc: ["'self'", 'https://www.youtube.com'],
  objectSrc: ["'none'"],
};

if (isProd) {
  cspDirectives.upgradeInsecureRequests = [];
}

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: cspDirectives,
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: isProd
      ? {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true,
        }
      : false,
    frameguard: { action: 'deny' },
    dnsPrefetchControl: { allow: false },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      logger.warn(`Blocked CORS request from disallowed origin: ${origin}`);
      return callback(new ApiError(403, 'Not allowed by CORS'));
    },
    credentials: true,
    optionsSuccessStatus: 204,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'x-tenant-id', 'x-api-key'],
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProd ? 200 : 1000,
  skip: (req) => isTest || req.path.startsWith('/v1/health') || req.path.startsWith('/v1/metrics'),
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again after 15 minutes',
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(compression());

morgan.token('safe-url', (req) => {
  const raw = req.originalUrl || req.url || '';
  return raw.replace(/([?&](?:token|otp)=)[^&]+/gi, '$1[REDACTED]');
});

if (!isTest) {
  app.use(
    morgan(
      isProd
        ? ':remote-addr - :remote-user [:date[clf]] ":method :safe-url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"'
        : ':method :safe-url :status :response-time ms - :res[content-length]',
      {
        stream: { write: (message) => logger.info(message.trim()) },
      }
    )
  );
}

app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'), {
    dotfiles: 'deny',
    index: false,
  })
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'EduMentor API is running',
    data: {
      version: 'v1',
      health: '/api/v1/health',
      docs: '/api-docs',
    },
  });
});

app.get('/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    message: 'EduMentor API is healthy',
    status: 'UP',
    db: dbReady ? 'connected' : 'connecting',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/ready', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    message: dbReady ? 'EduMentor API is ready' : 'Database connection is not ready',
    status: dbReady ? 'READY' : 'DEGRADED',
    dbState: mongoose.connection.readyState,
    timestamp: new Date().toISOString(),
  });
});

app.use(resolveTenant);

app.use('/api/v1', v1Routes);

// Express 5-safe 404 handler (no '*' wildcard)
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

if (isSentryEnabled() && typeof Sentry.setupExpressErrorHandler === 'function') {
  Sentry.setupExpressErrorHandler(app);
}

app.use(errorHandler);

module.exports = app;
