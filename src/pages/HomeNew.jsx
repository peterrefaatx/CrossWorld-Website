import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { Hero } from "@/components/ui/hero-with-group-of-images-text-and-two-buttons";
import SEO from "../components/SEO";

// Lazy load below-the-fold sections
const FollowUsSection = lazy(() => import("../components/home/FollowUsSection"));
const PartnershipSection = lazy(() => import("../components/home/PartnershipSection"));
const NewsSection = lazy(() => import("../components/home/NewsSection"));
const ServicesSection = lazy(() => import("../components/home/ServicesSection"));
const WhyUsSection = lazy(() => import("../components/home/WhyUsSection"));
const AboutSection = lazy(() => import("../components/home/AboutSection"));
const TestimonialsSection = lazy(() => import("../components/home/TestimonialsSection"));

const SectionLoader = () => null;

export default function HomeNew() {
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
    <div className={`bg-[#F8FAFB] min-h-screen text-[#032C48] ${isRTL ? 'font-baloo' : 'font-roboto'}`}>
      <SEO titleKey="seo.home.title" descriptionKey="seo.home.desc" />
      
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
      <Suspense fallback={<SectionLoader />}>
        <FollowUsSection />
      </Suspense>

      {/* Official Partnerships & Accreditations Section */}
      <Suspense fallback={<SectionLoader />}>
        <PartnershipSection isRTL={isRTL} />
      </Suspense>

      {/* Below-the-fold Sections */}
      <div id="services-new">
        <Suspense fallback={<SectionLoader />}>
          <ServicesSection />
        </Suspense>
      </div>

      <Suspense fallback={<SectionLoader />}>
        <NewsSection />
      </Suspense>

      {/* Why Us Section - The Editorial Statement + 4 Footnotes */}
      <Suspense fallback={<SectionLoader />}>
        <WhyUsSection />
      </Suspense>

      {/* About CrossWorld Section - Editorial Navy Blue Pure Text (Between Why Us & Testimonials) */}
      <Suspense fallback={<SectionLoader />}>
        <AboutSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <TestimonialsSection />
      </Suspense>
    </div>
  );
}
