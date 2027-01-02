const logger = require('./logger');

let Sentry = null;
let sentryEnabled = false;

const loadSentry = () => {
  if (Sentry) return Sentry;
  try {
    Sentry = require('@sentry/node');
  } catch (err) {
    logger.warn(`@sentry/node unavailable: ${err.message}`);
    Sentry = null;
  }
  return Sentry;
};

const initSentry = () => {
  const dsn = (process.env.SENTRY_DSN || '').trim();
  if (!dsn || process.env.NODE_ENV === 'test') {
    return false;
  }

  const sentryClient = loadSentry();
  if (!sentryClient) return false;

  const integrations = [];
  if (typeof sentryClient.httpIntegration === 'function') {
    integrations.push(sentryClient.httpIntegration({ tracing: true }));
  }

  try {
    const { nodeProfilingIntegration } = require('@sentry/profiling-node');
    if (typeof nodeProfilingIntegration === 'function') {
      integrations.push(nodeProfilingIntegration());
    }
  } catch (err) {
    logger.warn(`@sentry/profiling-node unavailable; continuing without profiling: ${err.message}`);
  }

  try {
    sentryClient.init({
      dsn,
      environment: process.env.NODE_ENV || 'development',
      integrations,
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
      profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    });
    sentryEnabled = true;
    logger.info('Sentry error tracking initialized');
    return true;
  } catch (err) {
    logger.warn(`Failed to initialize Sentry: ${err.message}`);
    sentryEnabled = false;
    return false;
  }
};

const isSentryEnabled = () => sentryEnabled;

const sentryProxy = new Proxy(
  {
    setupExpressErrorHandler: () => {},
    captureException: () => {},
    captureMessage: () => {},
  },
  {
    get(target, prop) {
      if (sentryEnabled && Sentry && prop in Sentry) {
        const value = Sentry[prop];
        return typeof value === 'function' ? value.bind(Sentry) : value;
      }
      return target[prop];
    },
  }
);

module.exports = {
  Sentry: sentryProxy,
  initSentry,
  isSentryEnabled,
};
