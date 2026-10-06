import { Suspense, useMemo, lazy } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import NavbarServices from "./NavbarServices";
import Footer from "./Footer";
import CookieConsent from "../CookieConsent";

// Lazy-load WhatsApp floating widget to eliminate 31 KiB of unused CSS from critical path
const WhatsAppButton = lazy(() => import("../WhatsAppButton"));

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
      p.includes("estudios") ||
      p.includes("contact") ||
      p.includes("articles") ||
      p.includes("article") ||
      p.includes("share-experience")
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col relative">
      {!isPlainLegalPage && (isServicePage ? <NavbarServices /> : <Navbar />)}
      <main id="main-content" className="flex-1 min-h-screen" role="main">
        <Suspense fallback={<div data-page-loading="true" className="min-h-screen bg-[#F8FAFB]" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Suspense fallback={null}>
        <WhatsAppButton />
      </Suspense>
      <CookieConsent />
    </div>
  );
}