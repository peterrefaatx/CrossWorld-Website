import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { LumaSpin } from '@/components/ui/luma-spin';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <LumaSpin size="md" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
