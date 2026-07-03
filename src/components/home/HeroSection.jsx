import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin, Instagram, Facebook, Users, Mail, Phone } from "lucide-react";
// import { TrustSignals } from "@/components/ui/trust-signals"; // Commented out - not currently used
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

// Memoize trust signals data (commented out - not currently used)
// const trustSignalsData = {
//   users: [
//     { id: 1, image: "/images/trust-signals/algerian.JPG" },
//     { id: 2, image: "/images/trust-signals/egy girl 1.JPG" },
//     { id: 3, image: "/images/trust-signals/egy girl 2.JPG" },
//     { id: 4, image: "/images/trust-signals/qatarian man 1.JPG" },
//     { id: 5, image: "/images/trust-signals/saudi 1.JPG" },
//   ],
//   rating: 5,
//   totalUsers: "50+",
//   maxVisible: 4,
//   size: 48,
//   overlap: 14
// };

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
        />
        
        {/* Gradient overlay matching services section: 100% opacity for bottom 20%, fading to 50% at top */}
        <div className="absolute inset-0 bg-gradient-to-t from-background from-0% via-background via-20% to-background/50 to-100%" />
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
              className={`font-heading font-extrabold text-foreground dark:text-white mb-10 leading-[1.08] tracking-tight ${
                isRTL 
                  ? 'text-5xl sm:text-6xl lg:text-7xl' 
                  : 'text-[46px] sm:text-[58px] lg:text-[70px]'
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0 }}
            >
              <motion.span 
                className="block mb-[5px] sm:mb-2 lg:mb-3"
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
                      {t('hero.title2')} <span className="text-accent">{t('hero.title3')}</span> {t('hero.title4')}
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
              {/* Primary CTA Button */}
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto order-1 sm:order-none"
              >
                <Link
                  to={`/${lang}/contact`}
                  className="w-full inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold tracking-wide text-white bg-accent rounded-lg shadow-sm hover:bg-accent/90 hover:shadow-md transition-all duration-200 ease-out [-webkit-tap-highlight-color:transparent] [touch-action:manipulation]"
                >
                  {t('hero.startJourney')}
                  {isRTL ? (
                    <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                  ) : (
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  )}
                </Link>
              </motion.div>
              
              {/* Secondary Button */}
              <motion.button
                onClick={() => {
                  const servicesSection = document.getElementById('services');
                  if (servicesSection) {
                    servicesSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-semibold text-foreground dark:text-white bg-transparent rounded-lg border-2 border-foreground dark:border-white hover:bg-foreground/5 dark:hover:bg-white/10 cursor-pointer z-10 transition-all duration-200 ease-out [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] order-2 sm:order-none"
              >
                {t('hero.exploreServices')}
              </motion.button>
            </motion.div>
            
            {/* Trust Metrics — order-first on mobile so social proof appears above CTAs */}
            {/* <motion.div
              className="flex items-center justify-center pt-4 sm:pt-8 border-t border-gray-300 dark:border-white/20 order-first sm:order-none mb-4 sm:mb-0"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.4 }}
            >
              <TrustSignals {...trustSignalsData} />
            </motion.div> */}
          </motion.div>
        </div>
      </div>

      {/* Floating Social Media Bar */}
      <motion.div
        className={`absolute top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3 hidden sm:flex ${isRTL ? 'left-4 lg:left-6' : 'right-4 lg:right-6'}`}
        initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 0.5, ease: [0.25, 0.4, 0.25, 1] }}
      >
        {/* Vertical line above */}
        <div className="w-px h-12 bg-white/20 mx-auto" />

        <a
          href="https://www.instagram.com/crossworld.spain"
          target="_blank"
          rel="noopener noreferrer"
          title="Instagram"
          className="group relative w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-accent hover:border-accent hover:text-white hover:scale-110 transition-all duration-200"
        >
          <Instagram className="w-4 h-4" />
          <span className={`absolute ${isRTL ? 'right-11' : 'left-11'} px-2 py-1 text-xs font-medium text-white bg-gray-900/90 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
            Instagram
          </span>
        </a>

        <a
          href="https://www.facebook.com/crossworldspain/"
          target="_blank"
          rel="noopener noreferrer"
          title="Facebook Page"
          className="group relative w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-accent hover:border-accent hover:text-white hover:scale-110 transition-all duration-200"
        >
          <Facebook className="w-4 h-4" />
          <span className={`absolute ${isRTL ? 'right-11' : 'left-11'} px-2 py-1 text-xs font-medium text-white bg-gray-900/90 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
            Facebook
          </span>
        </a>

        <a
          href="https://www.facebook.com/groups/808772868210091"
          target="_blank"
          rel="noopener noreferrer"
          title="Facebook Group"
          className="group relative w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-accent hover:border-accent hover:text-white hover:scale-110 transition-all duration-200"
        >
          <Users className="w-4 h-4" />
          <span className={`absolute ${isRTL ? 'right-11' : 'left-11'} px-2 py-1 text-xs font-medium text-white bg-gray-900/90 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
            {isRTL ? 'مجموعة فيسبوك' : 'Facebook Group'}
          </span>
        </a>

        <a
          href="mailto:info@crossworldspain.com"
          title="Email Us"
          className="group relative w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-accent hover:border-accent hover:text-white hover:scale-110 transition-all duration-200"
        >
          <Mail className="w-4 h-4" />
          <span className={`absolute ${isRTL ? 'right-11' : 'left-11'} px-2 py-1 text-xs font-medium text-white bg-gray-900/90 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
            {isRTL ? 'البريد الإلكتروني' : 'Email Us'}
          </span>
        </a>

        <a
          href="tel:+34624783598"
          title="Call Us"
          className="group relative w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-accent hover:border-accent hover:text-white hover:scale-110 transition-all duration-200"
        >
          <Phone className="w-4 h-4" />
          <span className={`absolute ${isRTL ? 'right-11' : 'left-11'} px-2 py-1 text-xs font-medium text-white bg-gray-900/90 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none`}>
            {isRTL ? 'اتصل بنا' : 'Call Us'}
          </span>
        </a>

        {/* Vertical line below */}
        <div className="w-px h-12 bg-white/20 mx-auto" />
      </motion.div>
    </section>
  );
}

export default memo(HeroSection);
