const Sentry = require('@sentry/node');
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

const initSentry = () => {
  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      integrations: [
        Sentry.httpIntegration({ tracing: true }),
        nodeProfilingIntegration(),
      ],
      tracesSampleRate: 1.0, 
      profilesSampleRate: 1.0, 
    });
  }
};

module.exports = {
  Sentry,
  initSentry
};
