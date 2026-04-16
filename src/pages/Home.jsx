import HeroSection from "../components/home/HeroSection";
import ServicesSection from "../components/home/ServicesSection";
import WhyUsSection from "../components/home/WhyUsSection";
import ProcessSection from "../components/home/ProcessSection";
import TestimonialsSection from "../components/home/TestimonialsSection";
import NewsSection from "../components/home/NewsSection";
import CTAStrip from "../components/home/CTAStrip";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <NewsSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <ServicesSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <WhyUsSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <ProcessSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <TestimonialsSection />
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>
      <CTAStrip title="مستعد للانطلاق نحو" highlight="إسبانيا؟" />
    </div>
  );
}







