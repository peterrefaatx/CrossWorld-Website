import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { TrustSignals } from "@/components/ui/trust-signals";
import { useState, useEffect, useMemo, memo } from "react";

// Memoize static hero settings
const heroSettings = {
  title_line1: "شريكك القانوني",
  title_line2: "للإقامة في إسبانيا",
  description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني.",
  accent_word: "إسبانيا"
};

// Memoize trust signals data
const trustSignalsData = {
  users: [
    { id: 1, image: "https://i.pravatar.cc/150?img=12" },
    { id: 2, image: "https://i.pravatar.cc/150?img=5" },
    { id: 3, image: "https://i.pravatar.cc/150?img=33" },
    { id: 4, image: "https://i.pravatar.cc/150?img=9" },
  ],
  rating: 5,
  totalUsers: "99+",
  maxVisible: 4,
  size: 48,
  overlap: 14
};

function HeroSection() {
  const [imageLoaded, setImageLoaded] = useState(false);

  // Memoize highlight text function
  const highlightText = useMemo(() => {
    return (text, accentWord) => {
      if (!accentWord) return text;
      const parts = text.split(accentWord);
      return parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span className="text-accent">{accentWord}</span>
          )}
        </span>
      ));
    };
  }, []);

  // Optimized image preload with priority hint
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = '/images/headerhome.jpg';
    link.fetchPriority = 'high';
    document.head.appendChild(link);
    
    const img = new Image();
    img.onload = () => setImageLoaded(true);
    img.src = '/images/headerhome.jpg';
    
    return () => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    };
  }, []);

  return (
    <section dir="rtl" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-background h-screen flex items-center">
      {/* Background Image with Overlay - Optimized Loading */}
      <div className="absolute inset-0 z-0">
        {/* Placeholder background while image loads */}
        <div className="w-full h-full bg-gradient-to-br from-background via-background/90 to-background/80" />
        
        {/* Actual image with lazy loading optimization */}
        <img
          src="/images/headerhome.jpg"
          alt="Madrid City"
          className={`w-full h-full object-cover transition-opacity duration-700 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%'
          }}
        />
        
        <div className="absolute inset-0 bg-background/80" />
        <div className="absolute inset-0 bg-radial-glow opacity-80" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            {/* Enhanced Text Reveal Animation */}
            <motion.h1 
              className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-12 leading-[1.2] overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <motion.span 
                className="block mb-2 sm:mb-4 lg:mb-6"
                initial={{ opacity: 0, y: 50, rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ 
                  duration: 0.8, 
                  delay: 0.3,
                  type: "spring",
                  stiffness: 100
                }}
                style={{ transformOrigin: "bottom" }}
              >
                شريكك القانوني
              </motion.span>
              <motion.span 
                className="block"
                initial={{ opacity: 0, y: 50, rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ 
                  duration: 0.8, 
                  delay: 0.5,
                  type: "spring",
                  stiffness: 100
                }}
                style={{ transformOrigin: "bottom" }}
              >
                للإقامة في <span className="text-accent">إسبانيا</span>
              </motion.span>
            </motion.h1>

            {/* Fast Description */}
            <motion.p
              className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني.
            </motion.p>

            {/* Fast CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              {/* Primary CTA Button with Simplified Animation */}
              <motion.a
                href="/contact"
                whileHover={{ 
                  scale: 1.02, 
                  y: -2
                }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.1, duration: 0.4, type: "spring" }}
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] rounded-xl shadow-[0_0_30px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)] transition-all duration-200 hover:bg-[position:100%_0] overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-500" />
                <motion.span 
                  className="relative flex items-center gap-2"
                  whileHover={{ x: -1 }}
                >
                  ابدأ رحلتك معنا
                  <motion.div
                    whileHover={{ x: -2 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </motion.div>
                </motion.span>
              </motion.a>
              
              {/* Secondary Button with Simplified Glass Effect */}
              <motion.button
                onClick={() => {
                  const servicesSection = document.getElementById('services');
                  if (servicesSection) {
                    servicesSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                type="button"
                whileHover={{ 
                  scale: 1.02, 
                  y: -2
                }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.3, duration: 0.4, type: "spring" }}
                style={{ 
                  backgroundColor: 'rgba(1, 20, 32, 0.8)',
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)'
                }}
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white backdrop-blur-sm rounded-xl border-2 border-white/30 hover:border-white/50 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] cursor-pointer z-10 transition-all duration-200"
              >
                <motion.span 
                  className="relative flex items-center gap-2"
                  whileHover={{ x: 1 }}
                >
                  استعرض خدماتنا
                  <motion.svg 
                    className="w-5 h-5" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    whileHover={{ rotate: 45, scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </motion.svg>
                </motion.span>
              </motion.button>
            </motion.div>
            
            {/* Fast Trust Metrics */}
            <motion.div
              className="flex items-center justify-center pt-8 border-t border-white/20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.5 }}
            >
              <TrustSignals {...trustSignalsData} />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default memo(HeroSection);
