import { useMemo, useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { Hero } from "@/components/ui/hero-with-group-of-images-text-and-two-buttons";
import SEO from "../components/SEO";

import FollowUsSection from "../components/home/FollowUsSection";
import PartnershipSection from "../components/home/PartnershipSection";
import NewsSection from "../components/home/NewsSection";
import ServicesSection from "../components/home/ServicesSection";
import WhyUsSection from "../components/home/WhyUsSection";
import AboutSection from "../components/home/AboutSection";
import TestimonialsSection from "../components/home/TestimonialsSection";

export default function Home() {
  const { i18n } = useTranslation();
  const { lang } = useParams();
  const location = useLocation();
  const currentLang =
    lang ||
    (location.pathname.startsWith("/en")
      ? "en"
      : i18n.language?.startsWith("en")
        ? "en"
        : "ar");
  const isRTL = currentLang === "ar";

  const homeSchema = useMemo(() => {
    return {
      "@type": "LocalBusiness",
      "name": "CrossWorld",
      "image": "https://www.crossworldspain.com/images/logo-official-brand.png",
      "telephone": "+34624783598",
      "email": "info@crossworldspain.com",
      "url": "https://www.crossworldspain.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Av. de los Pirineos, 9",
        "postalCode": "28703",
        "addressLocality": "San Sebastián de los Reyes",
        "addressRegion": "Madrid",
        "addressCountry": "ES"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 40.5475,
        "longitude": -3.6092
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "10:00",
        "closes": "19:00"
      },
      "priceRange": "€€",
      "sameAs": [
        "https://www.facebook.com/crossworldspain/",
        "https://www.instagram.com/crossworld.spain"
      ]
    };
  }, []);

  useEffect(() => {
    if (location.hash === "#services" || location.hash === "#services-new") {
      const timer = setTimeout(() => {
        const target = document.getElementById("services") || document.getElementById("services-new");
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  // Disable this opener during internal in-app page transitions or once initial site entry has already completed
  const shouldSkipLoader =
    typeof window !== "undefined" &&
    (Boolean(window.__cw_page_transition) || Boolean(window.__cw_has_initial_loaded));

  const [isVideoLoaded, setIsVideoLoaded] = useState(shouldSkipLoader);
  const [shouldRenderLoader, setShouldRenderLoader] = useState(!shouldSkipLoader);

  const handleHeroVideoReady = useCallback(() => {
    setIsVideoLoaded(true);
    if (typeof window !== "undefined") {
      window.__cw_has_initial_loaded = true;
    }
  }, []);

  // Safety fallback: reveal page after 1.8s even on slow connections or disabled video
  useEffect(() => {
    if (shouldSkipLoader) {
      if (typeof window !== "undefined") {
        window.__cw_has_initial_loaded = true;
      }
      return;
    }
    const timer = setTimeout(() => {
      setIsVideoLoaded(true);
      if (typeof window !== "undefined") {
        window.__cw_has_initial_loaded = true;
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [shouldSkipLoader]);

  // Remove loader overlay from DOM once fade-out completes
  useEffect(() => {
    if (isVideoLoaded && shouldRenderLoader) {
      const timer = setTimeout(() => {
        setShouldRenderLoader(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isVideoLoaded, shouldRenderLoader]);

  return (
    <div className="bg-[#F8FAFB] min-h-screen text-[#032C48] font-opensans overflow-x-hidden w-full">
      {/* Full-screen cinematic page opener until hero video is ready */}
      {shouldRenderLoader && (
        <div
          className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#01111d] transition-opacity duration-700 ease-out ${
            isVideoLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center justify-center p-6">
            <img
              src="/images/logostencil-orange.svg"
              alt="CrossWorld"
              className="w-24 h-24 sm:w-32 sm:h-32 object-contain select-none pointer-events-none drop-shadow-[0_8px_24px_rgba(241,95,34,0.3)] animate-pulse"
            />
          </div>
        </div>
      )}

      <SEO
        titleKey="seo.home.title"
        descriptionKey="seo.home.description"
        image="/images/logo-official-brand.png"
        schema={homeSchema}
      />

      {/* Integrated Hero Section with Group of Images, Text and Two Buttons */}
      <Hero
        onVideoReady={handleHeroVideoReady}
        title={
          isRTL ? (
            <>
              <span className="block">إسبانيا تبدأ بقرار</span>
              <span className="block">ونحن نُدير ما بعده.</span>
            </>
          ) : (
            <>
              <span className="block">Spain starts with a decision</span>
              <span className="block">We manage what comes next.</span>
            </>
          )
        }
        description={
          isRTL
            ? "إستشارات وخدمات متكاملة للإقامة والإنتقال إلى إسبانيا, من إختيار المسار المناسب وتجهيز ملفك، إلى القبول والتأشيرة والإجراءات القانونية."
            : "Comprehensive residency and relocation legal services for Spain, from choosing the right pathway and preparing your file, to approval, visa, and legal formalities."
        }
        primaryCtaText={isRTL ? "تعرّف على المزيد" : "Learn More"}
        primaryCtaLink="#services"
        onPrimaryCtaClick={(e) => {
          e?.preventDefault();
          const target = document.getElementById("services") || document.getElementById("services-new");
          if (target) {
            target.scrollIntoView({ behavior: "smooth" });
          }
        }}
        secondaryCtaText={isRTL ? "احجز إستشارة هاتفية" : "Book a call"}
        secondaryCtaLink={`/${currentLang}/contact/`}
        isRTL={isRTL}
      />

      {/* Follow Us Social Icons (B&W Minimal) */}
      <FollowUsSection />

      {/* Official Partnerships & Accreditations Section */}
      <PartnershipSection isRTL={isRTL} />

      {/* Below-the-fold Sections */}
      <div id="services-new">
        <ServicesSection />
      </div>

      <NewsSection />

      {/* Why Us Section - The Editorial Statement + 4 Footnotes */}
      <WhyUsSection />

      {/* About CrossWorld Section - Editorial Navy Blue Pure Text (Between Why Us & Testimonials) */}
      <AboutSection />

      <TestimonialsSection />
    </div>
  );
}
