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

// Handle dynamic chunk import failures on slow or fluctuating networks
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      const hasReloaded = sessionStorage.getItem('cw_preload_reload');
      if (!hasReloaded && navigator.onLine) {
        sessionStorage.setItem('cw_preload_reload', 'true');
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)

// Smoothly dismiss the native app start intro once React mounts and paints
if (typeof window !== 'undefined') {
  requestAnimationFrame(() => {
    setTimeout(() => {
      const splash = document.getElementById('app-intro-splash');
      if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => {
          try { splash.remove(); } catch (e) {}
        }, 400);
      }
    }, 120);
  });
}

