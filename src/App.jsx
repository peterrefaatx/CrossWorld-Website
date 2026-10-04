import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useParams, useNavigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect, useState } from 'react';
import { trackPageView } from '@/lib/analytics';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import PageTransition from './components/PageTransition';
import './i18n/config'; // Initialize i18n
import { useTranslation } from 'react-i18next';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home'));
const Contact = lazy(() => import('./pages/Contact'));
const NomadasDigitales = lazy(() => import('./pages/NomadasDigitales'));
const NonLucrativa = lazy(() => import('./pages/NonLucrativa'));
const ArraigoSociolaboral = lazy(() => import('./pages/ArraigoSociolaboral'));
const ArraigoSocioformativo = lazy(() => import('./pages/ArraigoSocioformativo'));
const ArraigoSegundaOportunidad = lazy(() => import('./pages/ArraigoSegundaOportunidad'));
const EstudiosEspana = lazy(() => import('./pages/EstudiosEspana'));
const SchengenVisa = lazy(() => import('./pages/SchengenVisa'));

const Article = lazy(() => import('./pages/Article'));
const ArticlesList = lazy(() => import('./pages/ArticlesList'));
const ShareExperience = lazy(() => import('./pages/ShareExperience'));
const Linktree = lazy(() => import('./pages/Linktree'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));

// New Home & Navbar Sandbox
const HomeNew = lazy(() => import('./pages/HomeNew'));
const LayoutNew = lazy(() => import('./components/layout/LayoutNew'));

// Admin pages - separate chunk
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Articles = lazy(() => import('./pages/admin/Articles'));
const Testimonials = lazy(() => import('./pages/admin/Testimonials'));
const Submissions = lazy(() => import('./pages/admin/Submissions'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const InvoiceGenerator = lazy(() => import('./pages/admin/InvoiceGenerator'));
const Login = lazy(() => import('./pages/admin/Login'));

// Custom Suspense wrapper that doesn't interfere with navbar state
const NavbarFriendlySuspense = ({ children, fallback }) => {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
};

// No nested loader under PageLoader
const RouteLoader = () => <div data-page-loading="true" className="hidden" />;

// Language wrapper component that syncs URL with i18n
const LanguageWrapper = ({ children }) => {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    // Validate language parameter
    const validLangs = ['ar', 'en'];
    if (lang && validLangs.includes(lang)) {
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    } else if (lang && !validLangs.includes(lang)) {
      // Invalid language, redirect to default
      navigate('/ar', { replace: true });
    }
  }, [lang, i18n, navigate]);

  return children;
};

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();
  const { i18n } = useTranslation();

  // Show loading spinner while checking auth
  if (isLoadingAuth) {
    return <RouteLoader />;
  }

  // Render the main app
  return (
    <>
      <NavbarFriendlySuspense fallback={<RouteLoader />}>
        <Routes>
          {/* Redirect root to default language */}
          <Route path="/" element={<Navigate to={`/${(i18n.language === 'ar' || i18n.language === 'en') ? i18n.language : 'ar'}`} replace />} />

          {/* Standalone linktree page (no layout - for QR code scanning) */}
          <Route path="/linktree" element={<Linktree />} />


          {/* Admin routes (no language prefix) - must come before :lang to avoid conflicts */}
          <Route path="/islamworld/login" element={<Login />} />
          <Route path="/islamworld" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="articles" element={<Articles />} />
            <Route path="testimonials" element={<Testimonials />} />
            <Route path="submissions" element={<Submissions />} />
            <Route path="invoices" element={<InvoiceGenerator />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Redirect home-new to default home */}
          <Route path="/:lang/home-new" element={<Navigate to=".." replace />} />

          {/* Language-prefixed routes */}
          <Route path="/:lang" element={<LanguageWrapper><Layout /></LanguageWrapper>}>
            <Route index element={<HomeNew />} />
            <Route path="about" element={<Navigate to=".." replace />} />
            <Route path="contact" element={<Contact />} />
            <Route path="nomadas-digitales" element={<NomadasDigitales />} />
            <Route path="non-lucrativa" element={<NonLucrativa />} />
            <Route path="arraigo-sociolaboral" element={<ArraigoSociolaboral />} />
            <Route path="arraigo-socioformativo" element={<ArraigoSocioformativo />} />
            <Route path="arraigo-segunda-oportunidad" element={<ArraigoSegundaOportunidad />} />
            <Route path="estudiar-en-espana" element={<EstudiosEspana />} />
            <Route path="schengen-visa-egypt" element={<SchengenVisa />} />
            <Route path="estudios" element={<Navigate to="../estudiar-en-espana" replace />} />
            <Route path="study-spain" element={<Navigate to="../estudiar-en-espana" replace />} />

            <Route path="article/:id" element={<Article />} />
            <Route path="articles" element={<ArticlesList />} />
            <Route path="share-experience" element={<ShareExperience />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="privacy" element={<Navigate to="../privacy-policy" replace />} />
            <Route path="refund-policy" element={<RefundPolicy />} />
            <Route path="refund" element={<Navigate to="../refund-policy" replace />} />
          </Route>

          {/* 404 for unmatched routes */}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </NavbarFriendlySuspense>
    </>
  );
};

// Track SPA route changes in Google Analytics
const AnalyticsRouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    trackPageView(location.pathname + location.search, document.title);
  }, [location]);

  return null;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AnalyticsRouteTracker />
            {/* Skip to main content link for accessibility */}
            <a 
              href="#main-content" 
              className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-foreground focus:rounded-md focus:shadow-lg"
              aria-label="تخطي إلى المحتوى الرئيسي"
            >
              تخطي إلى المحتوى الرئيسي
            </a>
            <PageTransition />
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App