import React from 'react';
import { AlertTriangle } from 'lucide-react';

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
    // You can log to error tracking service here (Sentry, etc.)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-6" dir="rtl">
            <div className="max-w-md w-full bg-card text-card-foreground rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-heading font-bold text-primary mb-2">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-muted-foreground mb-6">
              نعتذر عن الإزعاج. يرجى تحديث الصفحة أو المحاولة مرة أخرى لاحقاً.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent/90 transition"
              >
                إعادة تحميل الصفحة
              </button>
              <a
                href="/"
                className="px-6 py-3 bg-secondary text-primary font-semibold rounded-xl hover:bg-secondary/80 transition"
              >
                العودة للرئيسية
              </a>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-sm text-muted-foreground cursor-pointer hover:text-primary">
                  تفاصيل الخطأ (للمطورين)
                </summary>
                <pre className="mt-2 p-4 bg-muted/80 rounded text-xs overflow-auto">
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
