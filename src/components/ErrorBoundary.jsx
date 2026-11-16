import React from 'react';
import { AlertTriangle, WifiOff, RefreshCw, Home, Loader2 } from 'lucide-react';

/**
 * Minimalist Error View Component:
 * - Pure white background with no container borders or shadows
 * - No logo
 * - 100% English messaging (no Arabic)
 * - Developer options completely disabled
 */
export function ErrorView({ isNetwork = false, onRetry, isRetrying = false }) {
  const copy = isNetwork
    ? {
        title: 'Connection Issue Detected',
        subtitle: 'NETWORK TIMEOUT OR UNSTABLE CONNECTION',
        desc: 'The page took too long to load due to a slow or interrupted internet connection. Please check your network and try again.',
        primaryBtn: 'Retry Connection',
        secondaryBtn: 'Back to Home',
      }
    : {
        title: 'Unable to display page',
        subtitle: 'PAGE TEMPORARILY UNAVAILABLE',
        desc: 'We ran into a problem loading the requested content. Please reload the page or return to the home page.',
        primaryBtn: 'Reload Page',
        secondaryBtn: 'Back to Home',
      };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-6 bg-white text-slate-800 font-sans select-none"
      dir="ltr"
      role="alert"
      aria-live="assertive"
    >
      {/* Content wrapper with no card container or borders */}
      <div className="max-w-[420px] w-full text-center animate-fadeIn">
        
        {/* Icon Graphic Container */}
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5 transition-all ${
            isNetwork
              ? 'bg-[#FFF3ED] text-[#F15F22]'
              : 'bg-[#EBF2F7] text-[#032C48]'
          }`}
        >
          {isNetwork ? (
            <WifiOff className="w-6 h-6 animate-pulse" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          )}
        </div>

        {/* Title & Subtitle */}
        <h1 className="text-2xl sm:text-[26px] font-bold text-slate-900 leading-snug tracking-tight">
          {copy.title}
        </h1>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1.5 mb-3 font-sans">
          {copy.subtitle}
        </p>

        {/* Descriptive Body */}
        <p className="text-sm text-slate-600 leading-relaxed mb-8 font-normal">
          {copy.desc}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <button
            type="button"
            onClick={onRetry || (() => window.location.reload())}
            disabled={isRetrying}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#032C48] hover:bg-[#05436E] active:bg-[#021F33] text-white font-medium text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#032C48] focus-visible:ring-offset-2 disabled:opacity-75"
          >
            {isRetrying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{copy.primaryBtn}</span>
              </>
            )}
          </button>

          <a
            href="/"
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            <Home className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span>{copy.secondaryBtn}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * Enterprise-grade ErrorBoundary with automated network resilience:
 * - Detects slow connections, dynamic chunk fetch timeouts, and offline states
 * - Listens for live browser `online` events to automatically recover when network returns
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      isRetrying: false,
    };
  }

  static getDerivedStateFromError(error) {
    if (typeof window !== 'undefined') {
      window.__CAUGHT_ERR__ = { message: error?.message, stack: error?.stack };
    }
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  componentDidMount() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline);
    }
  }

  componentWillUnmount() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.handleOnline);
    }
  }

  handleOnline = () => {
    // Automatically reload and recover the page as soon as internet connection is restored
    if (this.state.hasError) {
      this.handleReload();
    }
  };

  handleReload = () => {
    this.setState({ isRetrying: true });
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('cw_chunk_reload');
      }
    } catch {
      /* ignore */
    }
    setTimeout(() => {
      window.location.reload();
    }, 350);
  };

  isNetworkIssue(error) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return true;
    }
    const msg = (error?.message || '').toLowerCase();
    const name = (error?.name || '').toLowerCase();
    return (
      msg.includes('failed to fetch') ||
      msg.includes('dynamically imported module') ||
      msg.includes('networkerror') ||
      msg.includes('loading chunk') ||
      msg.includes('error loading') ||
      msg.includes('network request failed') ||
      name.includes('chunkloaderror')
    );
  }

  render() {
    if (this.state.hasError) {
      const isNetwork = this.isNetworkIssue(this.state.error);
      return (
        <ErrorView
          isNetwork={isNetwork}
          onRetry={this.handleReload}
          isRetrying={this.state.isRetrying}
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
