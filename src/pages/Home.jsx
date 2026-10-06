import { Suspense, lazy, useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { Hero } from "@/components/ui/hero-with-group-of-images-text-and-two-buttons";
import SEO from "../components/SEO";

import FollowUsSection from "../components/home/FollowUsSection";
import PartnershipSection from "../components/home/PartnershipSection";
import ServicesSection from "../components/home/ServicesSection";
import WhyUsSection from "../components/home/WhyUsSection";
import AboutSection from "../components/home/AboutSection";

// Lazy-load heavy below-the-fold content
const NewsSection = lazy(() => import("../components/home/NewsSection"));
const TestimonialsSection = lazy(() => import("../components/home/TestimonialsSection"));

// Render below-the-fold components only when scrolling near viewport (eliminates payload & image delivery penalties)
function DeferredSection({ children, rootMargin = "350px", minHeight = "200px" }) {
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} style={{ minHeight: inView ? "auto" : minHeight }}>
      {inView ? <Suspense fallback={null}>{children}</Suspense> : null}
    </div>
  );
}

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

  return (
    <div className="bg-[#F8FAFB] min-h-screen text-[#032C48] font-opensans">
      <SEO titleKey="seo.home.title" descriptionKey="seo.home.description" />
      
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
        secondaryCtaLink={`/${currentLang}/contact`}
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

      <DeferredSection minHeight="450px">
        <NewsSection />
      </DeferredSection>

      {/* Why Us Section - The Editorial Statement + 4 Footnotes */}
      <WhyUsSection />

      {/* About CrossWorld Section - Editorial Navy Blue Pure Text (Between Why Us & Testimonials) */}
      <AboutSection />
      
      <DeferredSection minHeight="400px">
        <TestimonialsSection />
      </DeferredSection>
    </div>
  );
}
