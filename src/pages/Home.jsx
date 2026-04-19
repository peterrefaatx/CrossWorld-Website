import { useState, useEffect } from "react";
import HeroSection from "../components/home/HeroSection";
import ServicesSection from "../components/home/ServicesSection";
import ProcessSection from "../components/home/ProcessSection";
import TestimonialsSection from "../components/home/TestimonialsSection";
import NewsSection from "../components/home/NewsSection";
import CTAStrip from "../components/home/CTAStrip";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { api } from "@/api/apiClient";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPageData = async () => {
      try {
        // Load all data in parallel
        await Promise.all([
          api.articles.getAll(),
          api.testimonials.getAll()
        ]);
        // Add a small delay to ensure smooth transition
        setTimeout(() => setIsLoading(false), 300);
      } catch (error) {
        console.error('Failed to load page data:', error);
        // Still show page even if data fails to load
        setIsLoading(false);
      }
    };

    loadPageData();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-[#032c48] flex items-center justify-center">
        <LoadingSpinner text="جاري تحميل الصفحة..." />
      </div>
    );
  }

  return (
    <div>
      <HeroSection />
      <NewsSection />
      <ServicesSection />
      <ProcessSection />
      <TestimonialsSection />
      <CTAStrip title="مستعد للانطلاق نحو" highlight="إسبانيا؟" />
    </div>
  );
}







