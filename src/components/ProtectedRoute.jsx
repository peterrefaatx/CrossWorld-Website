import { Navigate, useLocation, Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

export default function ProtectedRoute({
  children,
  allowedRoles = ['admin', 'editor', 'staff'],
  loginPath = '/islamworld/login',
}) {
  const { user, isAuthenticated, isLoadingAuth, wasExplicitLogout, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F0F4F9] dark:bg-[#202124] z-50">
        <div className="w-8 h-8 rounded-full border-2 border-[#1A73E8] border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (wasExplicitLogout) {
      return <Navigate to={loginPath} replace />;
    }
    const target = `${location.pathname}${location.search || ''}`;
    const qs = target && target !== '/' ? `?redirect=${encodeURIComponent(target)}` : '';
    return <Navigate to={`${loginPath}${qs}`} replace />;
  }

  const userRole = user?.role || 'staff';
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F4F9] dark:bg-[#202124] px-4 admin-scope">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#282A2C] p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
              Administrator Access Required
            </h1>
            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              Your account ({user?.email}) has Staff permissions, which allow access to the Data Center and Team Tasks portals.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
            <Link
              to="/datacenter"
              className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0]"
            >
              Open Data Center
            </Link>
            <Link
              to="/team/tasks"
              className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] text-xs font-medium"
            >
              Open Team Tasks
            </Link>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate(loginPath, { replace: true });
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#C5221F] dark:text-[#F28B82] hover:underline cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    );
  }

  return children;
}
