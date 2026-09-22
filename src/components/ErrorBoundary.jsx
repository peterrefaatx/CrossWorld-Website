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
          className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-[#F8FAFB] text-[#032C48] font-baloo overflow-hidden select-none"
          dir="rtl"
        >
          {/* Top Brand Stripe */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#032C48] via-[#F15F22] to-[#032C48] absolute top-0 left-0 z-20" />

          {/* Background Stencil Watermark */}
          <div
            className="absolute -bottom-16 -right-16 w-80 h-80 sm:w-96 sm:h-96 pointer-events-none select-none z-0 opacity-15"
            aria-hidden="true"
          >
            <img
              src="/images/logostencil.svg"
              alt=""
              className="w-full h-full object-contain"
            />
          </div>

          {/* Main Error Box - Sharp Executive Bento Container */}
          <div className="max-w-lg w-full bg-white border border-[#032C48]/10 rounded-none shadow-xl p-6 sm:p-10 text-center relative z-10 overflow-hidden">
            {/* Interior subtle stencil accent */}
            <div
              className="absolute -top-12 -left-12 w-36 h-36 pointer-events-none select-none z-0 opacity-10"
              aria-hidden="true"
            >
              <img
                src="/images/logostencil.svg"
                alt=""
                className="w-full h-full object-contain"
              />
            </div>

            <div className="relative z-10">
              {/* Warning Icon Container */}
              <div className="w-16 h-16 bg-[#EEF4F8] border border-[#032C48]/10 rounded-none flex items-center justify-center mx-auto mb-5 text-[#F15F22] shadow-xs">
                <AlertTriangle className="w-8 h-8" />
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-black text-[#032C48] font-cairo leading-snug mb-1">
                حدث خطأ غير متوقع
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#032C48]/50 font-roboto uppercase tracking-wider mb-4">
                An Unexpected Error Occurred
              </p>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed mb-6 font-medium max-w-md mx-auto">
                نعتذر عن هذا الخطأ المؤقت. بياناتك ومعاملاتك القانونية في أمان تام. يمكنك إعادة تحميل الصفحة، أو العودة إلى الصفحة الرئيسية لمتابعة التصفح.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-[#032C48] hover:bg-[#F15F22] text-white font-bold text-sm rounded-none shadow-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>إعادة تحميل الصفحة</span>
                </button>
                <a
                  href="/"
                  className="px-6 py-3 border border-[#032C48]/20 bg-transparent hover:bg-[#032C48]/5 text-[#032C48] font-bold text-sm rounded-none transition-all duration-200 flex items-center justify-center gap-2 hover:border-[#032C48]"
                >
                  <Home className="w-4 h-4" />
                  <span>العودة للرئيسية</span>
                </a>
              </div>

              {/* Developer Details in Development Mode */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-6 text-left" dir="ltr">
                  <summary className="text-xs text-[#032C48]/60 cursor-pointer hover:text-[#032C48] font-mono">
                    Developer Error Log
                  </summary>
                  <pre className="mt-2 p-3 bg-[#032C48]/5 border border-[#032C48]/10 text-[11px] text-[#032C48] font-mono overflow-auto max-h-40 rounded-none text-left">
                    {this.state.error.toString()}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
