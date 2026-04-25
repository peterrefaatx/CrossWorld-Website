import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import Layout from './components/layout/Layout';
import PageLoader from './components/PageLoader';
import './i18n/config'; // Initialize i18n
import { useTranslation } from 'react-i18next';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const NomadasDigitales = lazy(() => import('./pages/NomadasDigitales'));
const NonLucrativa = lazy(() => import('./pages/NonLucrativa'));
const ArraigoSociolaboral = lazy(() => import('./pages/ArraigoSociolaboral'));
const ArraigoSocioformativo = lazy(() => import('./pages/ArraigoSocioformativo'));
const ArraigoSegundaOportunidad = lazy(() => import('./pages/ArraigoSegundaOportunidad'));
const RegularizacionExcepcional = lazy(() => import('./pages/RegularizacionExcepcional'));
const Article = lazy(() => import('./pages/Article'));

// Admin pages - separate chunk
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Articles = lazy(() => import('./pages/admin/Articles'));
const Testimonials = lazy(() => import('./pages/admin/Testimonials'));
const Submissions = lazy(() => import('./pages/admin/Submissions'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const Login = lazy(() => import('./pages/admin/Login'));

// Custom Suspense wrapper that doesn't interfere with navbar state
const NavbarFriendlySuspense = ({ children, fallback }) => {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
};

// Simple loading component for route transitions
const RouteLoader = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background z-30">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
        <p className="text-sm text-muted-foreground animate-pulse">جاري التحميل...</p>
      </div>
    </div>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();

  // Show loading spinner while checking auth
  if (isLoadingAuth) {
    return <RouteLoader />;
  }

  // Render the main app
  return (
    <>
      <ScrollToTop />
      <NavbarFriendlySuspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/nomadas-digitales" element={<NomadasDigitales />} />
            <Route path="/non-lucrativa" element={<NonLucrativa />} />
            <Route path="/arraigo-sociolaboral" element={<ArraigoSociolaboral />} />
            <Route path="/arraigo-socioformativo" element={<ArraigoSocioformativo />} />
            <Route path="/arraigo-segunda-oportunidad" element={<ArraigoSegundaOportunidad />} />
            <Route path="/regularizacion-excepcional" element={<RegularizacionExcepcional />} />
            <Route path="/article/:id" element={<Article />} />
            <Route path="*" element={<PageNotFound />} />
          </Route>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="articles" element={<Articles />} />
            <Route path="testimonials" element={<Testimonials />} />
            <Route path="submissions" element={<Submissions />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </NavbarFriendlySuspense>
    </>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            {/* Skip to main content link for accessibility */}
            <a 
              href="#main-content" 
              className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-foreground focus:rounded-md focus:shadow-lg"
              aria-label="تخطي إلى المحتوى الرئيسي"
            >
              تخطي إلى المحتوى الرئيسي
            </a>
            <PageLoader />
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App