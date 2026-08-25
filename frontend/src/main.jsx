import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Sentry from "@sentry/react";
import './index.css'
import App from './App.jsx'
import './i18n/config'

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ["localhost", /^https:\/\/yourserver\.io\/api/],
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}

window.onerror = function(message, source, lineno, colno, error) {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:red;color:white;z-index:9999;padding:20px;font-family:monospace;white-space:pre-wrap;overflow:auto;';
  errorDiv.textContent = `ERROR:\n${message}\n\nSTACK:\n${error?.stack || ''}\n\nSOURCE: ${source}:${lineno}:${colno}`;
  document.body.appendChild(errorDiv);
};

window.addEventListener("unhandledrejection", (event) => {
  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:darkred;color:white;z-index:9999;padding:20px;font-family:monospace;white-space:pre-wrap;overflow:auto;';
  errorDiv.textContent = `PROMISE REJECTION:\n${event.reason?.message || event.reason}\n\nSTACK:\n${event.reason?.stack || ''}`;
  document.body.appendChild(errorDiv);
});

try {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (err) {
  window.onerror(err.message, '', 0, 0, err);
}
