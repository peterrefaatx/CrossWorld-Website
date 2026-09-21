import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin, Instagram, Facebook, Users, Mail, Phone, ShieldCheck, CheckCircle2, Award } from "lucide-react";
import { memo } from "react";
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

function HeroSectionNew() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = i18n.language === 'ar';
  
  return (
    <section 
      dir={isRTL ? "rtl" : "ltr"} 
      className="relative pt-36 pb-24 lg:pt-48 lg:pb-32 overflow-hidden bg-gradient-to-b from-[#F8FAFB] via-[#EEF6F7] to-[#F4F8F9] min-h-[92vh] flex items-center justify-center isolate"
    >
      {/* Ambient Gradient Mesh Background Using Defined Palette */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        {/* Soft Spanish Amber Sunlight Glow - Top Right (#F15F22) */}
        <div 
          className="absolute -top-32 -right-32 w-[650px] h-[650px] rounded-full blur-3xl opacity-75"
          style={{
            background: "radial-gradient(circle, rgba(241, 95, 34, 0.16) 0%, rgba(241, 95, 34, 0) 70%)"
          }}
        />
        
        {/* Soft Sky / Light Blue Glow - Top Left (#B3DEE2) */}
        <div 
          className="absolute -top-40 -left-32 w-[600px] h-[600px] rounded-full blur-3xl opacity-60"
          style={{
            background: "radial-gradient(circle, rgba(179, 222, 226, 0.45) 0%, rgba(179, 222, 226, 0) 70%)"
          }}
        />

        {/* Deep Spanish Navy / Glaucous Ambient Glow - Bottom Left (#7681B3) */}
        <div 
          className="absolute -bottom-32 -left-32 w-[580px] h-[580px] rounded-full blur-3xl opacity-60"
          style={{
            background: "radial-gradient(circle, rgba(118, 129, 179, 0.18) 0%, rgba(118, 129, 179, 0) 70%)"
          }}
        />

        {/* Center Ash Grey / Light Blue Soft Ambient (#CAD2C5 & #B3DEE2) */}
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] blur-2xl opacity-65"
          style={{
            background: "radial-gradient(ellipse at center, rgba(202, 210, 197, 0.22) 0%, transparent 70%)"
          }}
        />

        {/* Delicate matrix dots for texture (#032C48) */}
        <div className="absolute inset-0 bg-[radial-gradient(#032C48_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.035]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 w-full mt-4 sm:mt-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0 }}
          >
            {/* Trust Pill Badge with #B3DEE2 and #CAD2C5 */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#B3DEE2]/25 border border-[#CAD2C5] shadow-sm backdrop-blur-md mb-6"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F15F22] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F15F22]"></span>
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#032C48] tracking-wide">
                {isRTL ? "بوابتك القانونية المعتمدة للإقامة في إسبانيا" : "Your Certified Legal Gateway to Spain"}
              </span>
            </motion.div>

            {/* Main Headline in #032C48 with #F15F22 Accent */}
            <motion.h1 
              className={`font-heading font-extrabold text-[#032C48] mb-6 leading-[1.08] tracking-tight ${
                isRTL 
                  ? 'text-5xl sm:text-6xl lg:text-7xl' 
                  : 'text-[44px] sm:text-[56px] lg:text-[68px]'
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              <motion.span 
                className="block mb-[5px] sm:mb-2 lg:mb-3"
                initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ 
                  duration: 0.5, 
                  delay: 0.1,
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
                  delay: 0.2,
                  ease: [0.25, 0.4, 0.25, 1]
                }}
              >
                {isRTL ? (
                  t('hero.title3') ? (
                    <>
                      {t('hero.title2')} <span className="text-[#F15F22]">{t('hero.title3')}</span> {t('hero.title4')}
                    </>
                  ) : (
                    <span className="text-[#F15F22]">{t('hero.title2')}</span>
                  )
                ) : (
                  <>
                    <span className="text-[#F15F22]">Spain</span> Residency Confidently
                  </>
                )}
              </motion.span>
            </motion.h1>

            {/* Description in #2B475D / #7681B3 */}
            <motion.p
              className="text-base sm:text-lg lg:text-xl text-[#2B475D] max-w-2xl mx-auto leading-relaxed mb-6 font-normal"
              initial={{ opacity: 0, y: 15, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ 
                delay: 0.3, 
                duration: 0.4,
                ease: [0.25, 0.4, 0.25, 1]
              }}
            >
              {t('hero.description')}
            </motion.p>

            {/* Location Tag */}
            <motion.div
              className="flex items-center justify-center gap-2 text-[#7681B3] mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.38, duration: 0.4 }}
            >
              <MapPin className="w-4 h-4 text-[#F15F22]" />
              <span className="text-sm font-semibold">{t('hero.location')}</span>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 mb-10 w-full sm:w-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.4 }}
            >
              {/* Primary CTA Button (#F15F22 Tiger Flame) */}
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto"
              >
                <Link
                  to={`/${currentLang}/contact`}
                  className="w-full inline-flex items-center justify-center gap-3 px-8 py-4 text-base sm:text-lg font-bold tracking-wide text-white bg-[#F15F22] rounded-xl shadow-lg shadow-[#F15F22]/25 hover:bg-[#d94f17] hover:shadow-[#F15F22]/40 transition-all duration-200 ease-out"
                >
                  {t('hero.startJourney')}
                  {isRTL ? (
                    <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
                  ) : (
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  )}
                </Link>
              </motion.div>
              
              {/* Secondary Button (#032C48 text, #CAD2C5 border) */}
              <motion.button
                onClick={() => {
                  const servicesSection = document.getElementById('services-new');
                  if (servicesSection) {
                    servicesSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 text-base sm:text-lg font-bold text-[#032C48] bg-white/90 hover:bg-white rounded-xl border-2 border-[#CAD2C5] hover:border-[#7681B3] shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 ease-out"
              >
                {t('hero.exploreServices')}
              </motion.button>
            </motion.div>

            {/* Trust Stats Micro-Chips using #CAD2C5, #B3DEE2, #7681B3, #032C48 */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-2xl mx-auto mb-10 text-center"
            >
              <div className="bg-white/90 backdrop-blur-md border border-[#CAD2C5] shadow-sm shadow-[#7681B3]/8 py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0" />
                <div className="text-xs sm:text-sm font-bold text-[#032C48]">
                  {isRTL ? "+500 إقامة وإستشارة ناجحة" : "+500 Residencies Handled"}
                </div>
              </div>
              <div className="bg-white/90 backdrop-blur-md border border-[#CAD2C5] shadow-sm shadow-[#7681B3]/8 py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#F15F22] shrink-0" />
                <div className="text-xs sm:text-sm font-bold text-[#032C48]">
                  {isRTL ? "خبراء قانونيون معتمدون 100%" : "100% Certified Legal Advisors"}
                </div>
              </div>
              <div className="bg-white/90 backdrop-blur-md border border-[#CAD2C5] shadow-sm shadow-[#7681B3]/8 py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5">
                <Award className="w-4 h-4 text-[#F15F22] shrink-0" />
                <div className="text-xs sm:text-sm font-bold text-[#032C48]">
                  {isRTL ? "متابعة شاملة حتى استلام البطاقة" : "End-to-End Residency Support"}
                </div>
              </div>
            </motion.div>

            {/* Social Media Links with #CAD2C5 border and #032C48 text */}
            <motion.div
              className="flex items-center justify-center gap-3.5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.58, duration: 0.4 }}
            >
              <a
                href="https://www.instagram.com/crossworld.spain"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                className="w-10 h-10 rounded-full bg-white/90 border border-[#CAD2C5] shadow-sm flex items-center justify-center text-[#032C48] hover:bg-[#F15F22] hover:border-[#F15F22] hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook Page"
                className="w-10 h-10 rounded-full bg-white/90 border border-[#CAD2C5] shadow-sm flex items-center justify-center text-[#032C48] hover:bg-[#F15F22] hover:border-[#F15F22] hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                title="Facebook Group"
                className="w-10 h-10 rounded-full bg-white/90 border border-[#CAD2C5] shadow-sm flex items-center justify-center text-[#032C48] hover:bg-[#F15F22] hover:border-[#F15F22] hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Users className="w-4 h-4" />
              </a>
              <a
                href="mailto:info@crossworldspain.com"
                title="Email Us"
                className="w-10 h-10 rounded-full bg-white/90 border border-[#CAD2C5] shadow-sm flex items-center justify-center text-[#032C48] hover:bg-[#F15F22] hover:border-[#F15F22] hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="tel:+34624783598"
                title="Call Us"
                className="w-10 h-10 rounded-full bg-white/90 border border-[#CAD2C5] shadow-sm flex items-center justify-center text-[#032C48] hover:bg-[#F15F22] hover:border-[#F15F22] hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Phone className="w-4 h-4" />
              </a>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default memo(HeroSectionNew);
