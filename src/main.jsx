import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import ErrorBoundary from '@/components/ErrorBoundary'
import '@/index.css'

// Silence all browser console methods (including console.error)
if (typeof window !== 'undefined' && window.console) {
  const noop = () => {};
  const methods = [
    'log', 'info', 'debug', 'warn', 'error', 'trace', 'table',
    'dir', 'dirxml', 'group', 'groupCollapsed', 'groupEnd',
    'assert', 'clear', 'count', 'countReset', 'time', 'timeEnd',
    'timeLog', 'profile', 'profileEnd', 'timeStamp'
  ];
  for (const method of methods) {
    try { window.console[method] = noop; } catch { /* ignore read-only props */ }
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)

