const env = process.env.NODE_ENV || 'development';

const envMap = {
  development: require('./development'),
  production: require('./production'),
  testing: require('./testing'),
  test: require('./testing'),
};

const activeConfig = envMap[env] || envMap.development;

const DEFAULT_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:5177',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  'http://127.0.0.1:5176',
  'http://127.0.0.1:5177',
];

const getAllowedOrigins = () => {
  const configured = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  const origins =
    process.env.NODE_ENV === 'production'
      ? configured.length > 0
        ? configured
        : (activeConfig.frontendUrl || '')
            .split(',')
            .map((origin) => origin.trim().replace(/\/+$/, ''))
            .filter(Boolean)
      : [...configured, ...DEFAULT_DEV_ORIGINS];

  return Array.from(new Set(origins));
};

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, '');
  return getAllowedOrigins().includes(normalized);
};

module.exports = {
  ...activeConfig,
  getAllowedOrigins,
  isOriginAllowed,
};
