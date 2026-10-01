import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-50 text-slate-800 font-sans"
          dir="rtl"
        >
          {/* Main Error Box - Minimal and Clean */}
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-xs p-6 sm:p-8 text-center">
            {/* Warning Icon Container */}
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4 text-slate-700">
              <AlertTriangle className="w-6 h-6" />
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 font-cairo">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 font-sans">
              An Unexpected Error Occurred
            </p>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
              نعتذر عن هذا الخطأ المؤقت. يمكنك إعادة تحميل الصفحة، أو العودة إلى الصفحة الرئيسية لمتابعة التصفح.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#032C48] hover:bg-[#05436E] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>إعادة تحميل الصفحة</span>
              </button>
              <a
                href="/"
                className="px-5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Home className="w-3.5 h-3.5 text-slate-400" />
                <span>العودة للرئيسية</span>
              </a>
            </div>

            {/* Developer Details in Development Mode */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left" dir="ltr">
                <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600 font-mono">
                  Developer Error Log
                </summary>
                <pre className="mt-2 p-3 bg-slate-50 border border-slate-200 text-[11px] text-slate-600 font-mono overflow-auto max-h-40 rounded-xl text-left">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
