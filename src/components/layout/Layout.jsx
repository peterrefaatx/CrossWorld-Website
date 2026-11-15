import { Suspense, useMemo } from "react";
import { lazyWithRetry } from "@/utils/lazyWithRetry";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Lazy-load non-critical components to remove them from the critical request chain
const NavbarServices = lazyWithRetry(() => import("./NavbarServices"));
const WhatsAppButton = lazyWithRetry(() => import("../WhatsAppButton"));
const CookieConsent = lazyWithRetry(() => import("../CookieConsent"));

// No nested loader under the main page loader
const PageContentLoader = () => null;

export default function Layout() {
  const location = useLocation();

  const isPlainLegalPage = useMemo(() => {
    const p = location.pathname.toLowerCase();
    return p.includes("privacy") || p.includes("refund");
  }, [location.pathname]);

  const isServicePage = useMemo(() => {
    const p = location.pathname.toLowerCase();
    return (
      p.includes("nomadas-digitales") ||
      p.includes("non-lucrativa") ||
      p.includes("arraigo-") ||
      p.includes("estudiar-en-espana") ||
      p.includes("schengen-visa-egypt") ||
      p.includes("formacion-profesional") ||
      p.includes("traduccion-jurada-legalizacion") ||
      p.includes("estudios") ||
      p.includes("contact") ||
      p.includes("articles") ||
      p.includes("article") ||
      p.includes("share-experience")
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {!isPlainLegalPage && (
        isServicePage ? (
          <Suspense fallback={null}>
            <NavbarServices />
          </Suspense>
        ) : (
          <Navbar />
        )
      )}
      <main id="main-content" className="flex-1 min-h-screen" role="main">
        <Suspense fallback={<div data-page-loading="true" className="min-h-screen bg-transparent" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <WhatsAppButton />
      </Suspense>
      <Suspense fallback={null}>
        <CookieConsent />
      </Suspense>
    </div>
  );
}