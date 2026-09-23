import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import NavbarNew from "./NavbarNew";
import Footer from "./Footer";
import WhatsAppButton from "../WhatsAppButton";
import CookieConsent from "../CookieConsent";

const PageContentLoader = () => null;

export default function LayoutNew() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-[#032C48] relative">
      <NavbarNew />
      <main id="main-content" className="flex-1 min-h-screen" role="main">
        <Suspense fallback={<div data-page-loading="true" className="min-h-screen bg-[#F8FAFB]" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
    </div>
  );
}
