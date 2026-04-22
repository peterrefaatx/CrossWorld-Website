import { lazy, Suspense, useEffect } from "react";
import { motion } from "framer-motion";
import HeroSection from "../components/home/HeroSection";
import { LumaSpin } from "@/components/ui/luma-spin";

// Lazy load below-the-fold sections for instant page load
const NewsSection = lazy(() => import("../components/home/NewsSection"));
const ServicesSection = lazy(() => import("../components/home/ServicesSection"));
const ProcessSection = lazy(() => import("../components/home/ProcessSection"));
const TestimonialsSection = lazy(() => import("../components/home/TestimonialsSection"));
const CTAStrip = lazy(() => import("../components/home/CTAStrip"));

// Optimized loading placeholder with modern Luma spinner
const SectionLoader = () => (
  <div className="w-full h-32 flex items-center justify-center">
    <LumaSpin size="sm" />
  </div>
);

export default function Home() {
  useEffect(() => {
    document.title = "CrossWorld";
  }, []);

  return (
    <div>
      {/* Hero loads immediately - critical above-the-fold content */}
      <HeroSection />
      
      {/* Below-the-fold sections lazy load as user scrolls */}
      <Suspense fallback={<SectionLoader />}>
        <NewsSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <ServicesSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <ProcessSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <TestimonialsSection />
      </Suspense>
      
      <Suspense fallback={<SectionLoader />}>
        <CTAStrip title="مستعد للانطلاق نحو" highlight="إسبانيا؟" />
      </Suspense>
    </div>
  );
}







