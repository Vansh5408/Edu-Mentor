import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import './index.css';
import App from './App.jsx';
import './i18n/config';

const sentryDsn = import.meta.env.VITE_SENTRY_DSN?.trim();
const isSentryEnabled = Boolean(
  sentryDsn && sentryDsn !== 'your_sentry_dsn_here' && sentryDsn.startsWith('http')
);

if (isSentryEnabled) {
  const traceTargets = ['localhost', /^https:\/\/edu-mentor-8ae3\.onrender\.com/];
  const envApiUrl = import.meta.env.VITE_API_URL?.trim();
  if (envApiUrl) {
    try {
      const apiOrigin = new URL(envApiUrl).origin;
      if (!traceTargets.includes(apiOrigin)) {
        traceTargets.push(apiOrigin);
      }
    } catch {
      // Relative VITE_API_URL is same-origin
    }
  }

  Sentry.init({
    dsn: sentryDsn,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    tracesSampleRate: 0.2,
    tracePropagationTargets: traceTargets,
    replaysSessionSampleRate: 0.05,
    replaysOnErrorSampleRate: 1.0,
  });
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled UI error:', error, errorInfo);
    if (isSentryEnabled) {
      Sentry.captureException(error, { extra: errorInfo });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl font-bold mb-4">
              !
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Something went wrong</h1>
            <p className="text-slate-600 text-sm mb-6">
              An unexpected error occurred while rendering this page. Please reload or return home.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-colors"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 font-semibold text-sm hover:bg-slate-200 transition-colors"
              >
                Back to Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  if (isSentryEnabled && event.reason) {
    Sentry.captureException(
      event.reason instanceof Error ? event.reason : new Error(String(event.reason))
    );
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
