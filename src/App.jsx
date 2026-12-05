import { BrowserRouter as Router, Route, Routes, Navigate, useParams, useNavigate, useLocation } from 'react-router-dom';
import { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { trackPageView } from '@/lib/analytics';
import { initTrafficTracker } from './utils/trafficTracker';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';
import PageTransition from './components/PageTransition';
import './i18n/config'; // Initialize i18n
import { useTranslation } from 'react-i18next';

// Lazy load non-critical toaster
const Toaster = lazyWithRetry(() => import("@/components/ui/toaster").then(m => ({ default: m.Toaster })));
import { Toaster as SonnerToaster } from "sonner";

// Statically import Home for instant initial render without round-trip delay
import Home from './pages/Home';
const Contact = lazyWithRetry(() => import('./pages/Contact'));
const NomadasDigitales = lazyWithRetry(() => import('./pages/NomadasDigitales'));
const NonLucrativa = lazyWithRetry(() => import('./pages/NonLucrativa'));
const ArraigoSociolaboral = lazyWithRetry(() => import('./pages/ArraigoSociolaboral'));
const ArraigoSocioformativo = lazyWithRetry(() => import('./pages/ArraigoSocioformativo'));
const ArraigoSegundaOportunidad = lazyWithRetry(() => import('./pages/ArraigoSegundaOportunidad'));
const EstudiosEspana = lazyWithRetry(() => import('./pages/EstudiosEspana'));
const FormacionProfesional = lazyWithRetry(() => import('./pages/FormacionProfesional'));
const SchengenVisa = lazyWithRetry(() => import('./pages/SchengenVisa'));
const TraduccionLegalizacion = lazyWithRetry(() => import('./pages/TraduccionLegalizacion'));

const Article = lazyWithRetry(() => import('./pages/Article'));
const ArticlesList = lazyWithRetry(() => import('./pages/ArticlesList'));
const ShareExperience = lazyWithRetry(() => import('./pages/ShareExperience'));
const Linktree = lazyWithRetry(() => import('./pages/Linktree'));
const PrivacyPolicy = lazyWithRetry(() => import('./pages/PrivacyPolicy'));
const RefundPolicy = lazyWithRetry(() => import('./pages/RefundPolicy'));

// Admin pages - separate chunk
const AdminLayout = lazyWithRetry(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazyWithRetry(() => import('./pages/admin/Dashboard'));
const Articles = lazyWithRetry(() => import('./pages/admin/Articles'));
const Testimonials = lazyWithRetry(() => import('./pages/admin/Testimonials'));
const Submissions = lazyWithRetry(() => import('./pages/admin/Submissions'));
const AdminSettings = lazyWithRetry(() => import('./pages/admin/AdminSettings'));
const InvoiceGenerator = lazyWithRetry(() => import('./pages/admin/InvoiceGenerator'));
const EmailCampaigns = lazyWithRetry(() => import('./pages/admin/EmailCampaigns'));
const Login = lazyWithRetry(() => import('./pages/admin/Login'));

// Mobile-first iOS Team App (Expedientes & Tasks)
const TeamLayout = lazyWithRetry(() => import('./pages/team/TeamLayout'));
const TeamFiles = lazyWithRetry(() => import('./pages/team/TeamFiles'));
const TeamTasks = lazyWithRetry(() => import('./pages/team/TeamTasks'));
const TeamReminders = lazyWithRetry(() => import('./pages/team/TeamReminders'));
const TeamSettings = lazyWithRetry(() => import('./pages/team/TeamSettings'));

// Study & Equivalency Data Center PWA (Open internal consultant tool, noindex, no GA4)
const DataCenterLayout = lazyWithRetry(() => import('./pages/datacenter/DataCenterLayout'));
const GlobalResearchWorkspace = lazyWithRetry(() => import('./pages/datacenter/GlobalResearchWorkspace'));
const UniversityExplorer = lazyWithRetry(() => import('./pages/datacenter/UniversityExplorer'));
const FpExplorer = lazyWithRetry(() => import('./pages/datacenter/FpExplorer'));
const EquivalencyCenter = lazyWithRetry(() => import('./pages/datacenter/EquivalencyCenter'));
const AdmissionsHub = lazyWithRetry(() => import('./pages/datacenter/AdmissionsHub'));
const EligibilityAssistant = lazyWithRetry(() => import('./pages/datacenter/EligibilityAssistant'));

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

// Redirect /services and /:lang/services to home page #services section
const ServicesRedirect = () => {
  const { lang } = useParams();
  const targetLang = (lang === 'en' || lang === 'ar') ? lang : 'ar';
  return <Navigate to={`/${targetLang}/#services`} replace />;
};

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
      navigate('/ar/', { replace: true });
    }
  }, [lang, i18n, navigate]);

  return children;
};

const AuthenticatedApp = () => {
  const { i18n } = useTranslation();

  // Render the main app
  return (
    <>
      <NavbarFriendlySuspense fallback={<RouteLoader />}>
        <Routes>
          {/* Redirect root to default language */}
          <Route path="/" element={<Navigate to={`/${(i18n.language === 'ar' || i18n.language === 'en') ? i18n.language : 'ar'}/`} replace />} />

          {/* Standalone linktree page (no layout - for QR code scanning) */}
          <Route path="/linktree" element={<Linktree />} />
          <Route path="/services" element={<Navigate to="/ar/#services" replace />} />

          {/* Admin routes (Admins & Editors only) */}
          <Route path="/islamworld/login" element={<Login />} />
          <Route path="/islamworld" element={<ProtectedRoute allowedRoles={['admin', 'editor']}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="articles" element={<Articles />} />
            <Route path="testimonials" element={<Testimonials />} />
            <Route path="submissions" element={<Submissions />} />
            <Route path="campaigns" element={<EmailCampaigns />} />
            <Route path="invoices" element={<InvoiceGenerator />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Unified SSO Team Portal (/team & /tasks shorthand -> Admin, Editor, Staff) */}
          <Route path="/team/login" element={<Login defaultPortal="team" />} />
          <Route path="/tasks" element={<Navigate to="/team/tasks" replace />} />
          <Route path="/tasks/*" element={<Navigate to="/team/tasks" replace />} />
          <Route path="/team" element={<ProtectedRoute allowedRoles={['admin', 'editor', 'staff']} loginPath="/team/login"><TeamLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/team/files" replace />} />
            <Route path="files" element={<TeamFiles />} />
            <Route path="tasks" element={<TeamTasks />} />
            <Route path="reminders" element={<TeamReminders />} />
            <Route path="calendar" element={<Navigate to="/team/tasks" replace />} />
            <Route path="settings" element={<TeamSettings />} />
          </Route>

          {/* Study & Equivalency Data Center PWA (Protected by unified SSO auth) */}
          <Route path="/datacenter" element={<ProtectedRoute allowedRoles={['admin', 'editor', 'staff']} loginPath="/islamworld/login"><DataCenterLayout /></ProtectedRoute>}>
            <Route index element={<GlobalResearchWorkspace />} />
            <Route path="universities" element={<UniversityExplorer sector="all" />} />
            <Route path="public-universities" element={<UniversityExplorer sector="public" />} />
            <Route path="private-universities" element={<UniversityExplorer sector="private" />} />
            <Route path="fp" element={<FpExplorer sector="all" />} />
            <Route path="public-fp" element={<FpExplorer sector="public" />} />
            <Route path="private-fp" element={<FpExplorer sector="private" />} />
            <Route path="equivalency" element={<EquivalencyCenter />} />
            <Route path="admissions" element={<AdmissionsHub />} />
            <Route path="eligibility" element={<EligibilityAssistant />} />
          </Route>

          {/* Language-prefixed routes */}
          <Route path="/:lang" element={<LanguageWrapper><Layout /></LanguageWrapper>}>
            <Route index element={<Home />} />
            <Route path="about" element={<Navigate to=".." replace />} />
            <Route path="services" element={<ServicesRedirect />} />
            <Route path="contact" element={<Contact />} />
            <Route path="nomadas-digitales" element={<NomadasDigitales />} />
            <Route path="non-lucrativa" element={<NonLucrativa />} />
            <Route path="arraigo-sociolaboral" element={<ArraigoSociolaboral />} />
            <Route path="arraigo-socioformativo" element={<ArraigoSocioformativo />} />
            <Route path="arraigo-segunda-oportunidad" element={<ArraigoSegundaOportunidad />} />
            <Route path="estudiar-en-espana" element={<EstudiosEspana />} />
            <Route path="schengen-visa-egypt" element={<SchengenVisa />} />
            <Route path="formacion-profesional" element={<FormacionProfesional />} />
            <Route path="fp-spain" element={<Navigate to="../formacion-profesional" replace />} />
            <Route path="traduccion-jurada-legalizacion" element={<TraduccionLegalizacion />} />
            <Route path="certified-translation-legalization" element={<Navigate to="../traduccion-jurada-legalizacion" replace />} />
            <Route path="traduccion-jurada" element={<Navigate to="../traduccion-jurada-legalizacion" replace />} />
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

// Track SPA route changes in Google Analytics & capture traffic attribution
const AnalyticsRouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    const p = (location.pathname || '').toLowerCase();
    if (p.startsWith('/team') || p.startsWith('/islamworld') || p.startsWith('/datacenter')) {
      window['ga-disable-G-4J9QP61N4W'] = true;
      return;
    }
    window['ga-disable-G-4J9QP61N4W'] = false;
    initTrafficTracker();
  }, []);

  useEffect(() => {
    const p = (location.pathname || '').toLowerCase();
    if (p.startsWith('/team') || p.startsWith('/islamworld') || p.startsWith('/datacenter')) {
      window['ga-disable-G-4J9QP61N4W'] = true;
      return;
    }
    window['ga-disable-G-4J9QP61N4W'] = false;
    trackPageView(location.pathname + location.search, document.title);
  }, [location]);

  return null;
};

// Automatically syncs browser address bar to canonical trailing slash on client route changes
const TrailingSlashEnforcer = () => {
  const location = useLocation();

  useEffect(() => {
    const p = location.pathname;
    if (p && p.length > 1 && !p.endsWith('/') && !p.includes('.') && (p.startsWith('/ar') || p.startsWith('/en'))) {
      window.history.replaceState(null, '', p + '/' + location.search + location.hash);
    }
  }, [location]);

  return null;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AnalyticsRouteTracker />
          <TrailingSlashEnforcer />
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
        <Suspense fallback={null}>
          <Toaster />
        </Suspense>
        <SonnerToaster
          position="bottom-right"
          dir="ltr"
          closeButton
          offset="24px"
          toastOptions={{
            className: "google-toast-item font-gsc",
            duration: 3500,
            style: {
              direction: "ltr",
              textAlign: "left",
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App