import { lazy, Suspense } from "react";
import HeroSection from "../components/home/HeroSection";
import SEO from "../components/SEO";

// Lazy load below-the-fold sections for instant page load
const FollowUsSection = lazy(() => import("../components/home/FollowUsSection"));
const PartnershipSection = lazy(() => import("../components/home/PartnershipSection"));
const NewsSection = lazy(() => import("../components/home/NewsSection"));
const ServicesSection = lazy(() => import("../components/home/ServicesSection"));
const WhyUsSection = lazy(() => import("../components/home/WhyUsSection"));
const AboutSection = lazy(() => import("../components/home/AboutSection"));
const TestimonialsSection = lazy(() => import("../components/home/TestimonialsSection"));

// Simple loading placeholder
const SectionLoader = () => (
  <div className="w-full h-32 flex items-center justify-center">
    <div className="w-6 h-6 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
  </div>
);

export default function Home() {
  return (
    <div>
      <SEO titleKey="seo.home.title" descriptionKey="seo.home.description" />
      {/* Hero loads immediately - critical above-the-fold content */}
      <HeroSection />

      {/* Follow Us Community & Social Section */}
      <Suspense fallback={<SectionLoader />}>
        <FollowUsSection />
      </Suspense>
      
      {/* Official Partnerships & Accreditations Section */}
      <Suspense fallback={<SectionLoader />}>
        <PartnershipSection />
      </Suspense>

      {/* Below-the-fold sections lazy load as user scrolls */}
      <Suspense fallback={<SectionLoader />}>
        <ServicesSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <NewsSection />
      </Suspense>

      {/* Why Us Section */}
      <Suspense fallback={<SectionLoader />}>
        <WhyUsSection />
      </Suspense>

      {/* About CrossWorld Section - Between Why Us and Testimonials */}
      <Suspense fallback={<SectionLoader />}>
        <AboutSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <TestimonialsSection />
      </Suspense>
    </div>
  );
}







