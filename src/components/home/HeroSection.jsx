import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { TrustSignals } from "@/components/ui/trust-signals";
import { useMemo, memo } from "react";
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

// Memoize static hero settings
const heroSettings = {
  title_line1: "ابدأ رحلتك",
  title_line2: "للإقامة في إسبانيا بثقة",
  description: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني.",
  accent_word: "إسبانيا"
};

// Memoize trust signals data
const trustSignalsData = {
  users: [
    { id: 1, image: "/images/trust-signals/algerian.JPG" },
    { id: 2, image: "/images/trust-signals/egy girl 1.JPG" },
    { id: 3, image: "/images/trust-signals/egy girl 2.JPG" },
    { id: 4, image: "/images/trust-signals/qatarian man 1.JPG" },
    { id: 5, image: "/images/trust-signals/saudi 1.JPG" },
  ],
  rating: 5,
  totalUsers: "50+",
  maxVisible: 4,
  size: 48,
  overlap: 14
};

function HeroSection() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const isRTL = i18n.language === 'ar';
  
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

  return (
    <section dir={isRTL ? "rtl" : "ltr"} className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-background h-screen flex items-center">
      {/* Background Image with Overlay - Optimized Loading */}
      <div className="absolute inset-0 z-0">
        {/* Solid color placeholder - instant load */}
        <div className="absolute inset-0 bg-[#0a1929]" />
        
        {/* Actual image with progressive loading */}
        <img
          src="/images/spain_hero_bg.png"
          alt="Madrid City"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        
        <div className="absolute inset-0 bg-white/20 dark:bg-background/50" />
        <div className="absolute inset-0 bg-radial-glow opacity-40" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.02]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full mt-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0 }}
          >
            {/* Enhanced Text Reveal Animation */}
            <motion.h1 
              className={`font-heading font-extrabold text-foreground dark:text-white mb-10 leading-[1.1] ${
                isRTL 
                  ? 'text-5xl sm:text-6xl lg:text-7xl' 
                  : 'text-[2.69rem] sm:text-[3.44rem] lg:text-[4.19rem]'
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0 }}
            >
              <motion.span 
                className="block mb-1 sm:mb-2 lg:mb-3"
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ 
                  duration: 0.5, 
                  delay: 0,
                  ease: [0.25, 0.4, 0.25, 1]
                }}
              >
                {t('hero.title1')}
              </motion.span>
              <motion.span 
                className="block leading-[1.2]"
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ 
                  duration: 0.5, 
                  delay: 0.15,
                  ease: [0.25, 0.4, 0.25, 1]
                }}
              >
                {isRTL ? (
                  // Arabic: "للإقامة في إسبانيا بثقة" with إسبانيا in orange
                  t('hero.title3') ? (
                    <>
                      {t('hero.title2')} <br className="sm:hidden" />
                      <span className="text-accent">{t('hero.title3')}</span> {t('hero.title4')}
                    </>
                  ) : (
                    <span className="text-accent">{t('hero.title2')}</span>
                  )
                ) : (
                  // English: "to Spain Residency Confidently" with only Spain in orange
                  <>
                    <span className="text-accent">Spain</span> Residency Confidently
                  </>
                )}
              </motion.span>
            </motion.h1>

            {/* Fast Description */}
            <motion.p
              className="text-lg sm:text-xl text-muted-foreground dark:text-white/80 max-w-2xl mx-auto leading-relaxed mb-4"
              initial={{ opacity: 0, y: 15, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ 
                delay: 0.25, 
                duration: 0.4,
                ease: [0.25, 0.4, 0.25, 1]
              }}
            >
              {t('hero.description')}
            </motion.p>

            {/* Location — hidden on mobile to save vertical space */}
            <motion.div
              className="hidden sm:flex items-center justify-center gap-2 text-muted-foreground dark:text-white/60 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
            >
              <MapPin className="w-4 h-4 text-accent" />
              <span className="text-sm">{t('hero.location')}</span>
            </motion.div>

            {/* Fast CTA Buttons — flex-col on mobile with trust signals reordered above */}
            <motion.div
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-6 sm:gap-4 mb-8 sm:mb-16 isolate w-full sm:w-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              {/* Primary CTA Button with Simplified Animation */}
              <motion.div
                whileHover={{ 
                  scale: 1.02, 
                  y: -2
                }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto order-1 sm:order-none"
              >
                <Link
                  to={`/${lang}/contact`}
                  className="group relative w-full inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] rounded-xl shadow-glow hover:shadow-glow-hover transition-all duration-200 hover:bg-[position:100%_0] overflow-hidden isolate [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] [will-change:transform]"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-500" />
                  <span className="relative flex items-center gap-2">
                    {t('hero.startJourney')}
                    {isRTL ? (
                      <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                    ) : (
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    )}
                  </span>
                </Link>
              </motion.div>
              
              {/* Secondary Button - Fixed Mobile Flashing by removing backdrop-blur */}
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
                className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold text-gray-900 dark:text-white bg-transparent rounded-xl border-2 border-gray-900 dark:border-white hover:bg-gray-900/10 dark:hover:bg-white/10 shadow-lg hover:shadow-xl cursor-pointer z-10 transition-all duration-200 [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] [will-change:transform] isolate order-2 sm:order-none"
              >
                <span className="relative">
                  {t('hero.exploreServices')}
                </span>
              </motion.button>
            </motion.div>
            
            {/* Trust Metrics — order-first on mobile so social proof appears above CTAs */}
            <motion.div
              className="flex items-center justify-center pt-4 sm:pt-8 border-t border-gray-300 dark:border-white/20 order-first sm:order-none mb-4 sm:mb-0"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.4 }}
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
