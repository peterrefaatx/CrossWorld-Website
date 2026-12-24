import { useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { Hero } from "@/components/ui/Hero";
import SEO from "../components/SEO";

import FollowUsSection from "../components/home/FollowUsSection";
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

  return (
    <div className="bg-[#F8FAFB] min-h-screen text-[#032C48] font-opensans overflow-x-hidden w-full">
      <SEO
        titleKey="seo.home.title"
        descriptionKey="seo.home.description"
        image="/images/logo-official-brand.png"
        schema={homeSchema}
      />

      {/* Integrated Hero Section with Group of Images, Text and Two Buttons */}
      <Hero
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
            ? "استشارات وخدمات متكاملة للإقامة والانتقال إلى إسبانيا، من اختيار المسار المناسب وتجهيز ملفك، إلى القبول والتأشيرة والإجراءات القانونية."
            : "Direct residency and relocation legal services for Spain, from picking the right permit and preparing your file, to approval, visa, and local registration."
        }
        primaryCtaText={isRTL ? "استكشف المسارات" : "Explore Pathways"}
        primaryCtaLink="#services"
        onPrimaryCtaClick={(e) => {
          e?.preventDefault();
          const target = document.getElementById("services") || document.getElementById("services-new");
          if (target) {
            target.scrollIntoView({ behavior: "smooth" });
          }
        }}
        secondaryCtaText={isRTL ? "احجز استشارة هاتفية" : "Book a call"}
        secondaryCtaLink={`/${currentLang}/contact/`}
        isRTL={isRTL}
      />

      {/* Follow Us Social Icons (B&W Minimal) */}
      <FollowUsSection />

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
