import React from 'react';
import { AlertTriangle, RefreshCw, Home, MessageCircle } from 'lucide-react';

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
              {/* Brand Logo */}
              <div className="flex justify-center mb-5">
                <img
                  src="/images/logo last.svg"
                  alt="CrossWorld Spain"
                  className="h-14 sm:h-16 w-auto object-contain pointer-events-none"
                />
              </div>

              {/* Status Badge */}
              <div className="flex justify-center mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-none bg-[#F15F22] text-white shadow-xs tracking-wide">
                  إشعار نظام • System Notice
                </span>
              </div>

              {/* Warning Icon Container */}
              <div className="w-14 h-14 bg-[#EEF4F8] border border-[#032C48]/10 rounded-none flex items-center justify-center mx-auto mb-4 text-[#F15F22] shadow-xs">
                <AlertTriangle className="w-7 h-7" />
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

              {/* Quick Legal Assistance Bar */}
              <div className="mt-8 pt-5 border-t border-[#032C48]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#032C48]/70">
                <span>بحاجة لدعم قانوني فوري؟</span>
                <a
                  href="https://wa.me/34624783598"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#032C48] hover:text-[#F15F22] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>تحدث مباشرة مع مستشارك القانوني</span>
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
