import { motion } from "framer-motion";
import { memo, useEffect, useState } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import { CheckCircle } from "lucide-react";
import { useTranslation } from 'react-i18next';

// Memoized components for better performance
const HeroSection = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = "/images/picabout.jpeg";
    img.onload = () => setImageLoaded(true);
  }, []);

  if (!imageLoaded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background z-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
          <p className="text-sm text-white/60 font-medium">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
  <section dir={isRTL ? "rtl" : "ltr"} className="relative pt-40 pb-24 lg:pt-48 lg:pb-32 overflow-hidden bg-background min-h-screen flex items-center">
    {/* Background Image with Overlay */}
    <div className="absolute inset-0 z-0">
      <div className="absolute inset-0 bg-[#0a1929]" />
      <img
        src="/images/picabout.jpeg"
        alt="About CrossWorld"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />
      <div className="absolute inset-0 bg-white/40 dark:bg-background/75" />
      <div className="absolute inset-0 bg-radial-glow opacity-80" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />
    </div>
    
    <div className="absolute left-[-5%] top-[15%] w-[400px] h-[400px] bg-accent/8 rounded-full blur-[100px] pointer-events-none z-[1]" />
    <div className="absolute right-[-5%] bottom-[10%] w-[350px] h-[350px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none z-[1]" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-4xl mx-auto text-center"
      >
        <motion.h1 
          className="font-changa text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-[#032c48] dark:text-white leading-[1.1] mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {t('about.title').split('CrossWorld')[0]}<span className="text-[#032c48] dark:text-white font-['Josefin_Sans']">Cross</span><span className="text-accent font-['Josefin_Sans']">World</span>
        </motion.h1>
        
        <motion.div 
          className="space-y-5 text-base lg:text-lg text-[#0a5a8a] dark:text-white/80 max-w-3xl mx-auto leading-relaxed mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <p className="text-[#032c48] dark:text-white/90">
            {t('about.intro1')}
          </p>
          <p className="text-[#0a5a8a] dark:text-white/75">
            {t('about.intro2')}
          </p>
          <p className="text-[#0a5a8a] dark:text-white/75">
            {t('about.intro3')}
          </p>
        </motion.div>
        
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="grid grid-cols-3 gap-4 sm:gap-8 max-w-3xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="text-center group"
          >
            <div className="font-cairo text-4xl lg:text-5xl font-black text-accent mb-2 transition-transform duration-300 group-hover:scale-110">
              50+
            </div>
            <div className="text-sm font-bold text-[#0a5a8a] dark:text-white/60 transition-colors duration-300 group-hover:text-accent dark:group-hover:text-white">
              {t('about.stats.files')}
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="text-center group"
          >
            <div className="font-cairo text-4xl lg:text-5xl font-black text-accent mb-2 transition-transform duration-300 group-hover:scale-110">
              <span className="inline-block">3</span>
              <span className="inline-block text-xl lg:text-2xl font-normal opacity-80"> {t('about.stats.years')}</span>
            </div>
            <div className="text-sm font-bold text-[#0a5a8a] dark:text-white/60 transition-colors duration-300 group-hover:text-accent dark:group-hover:text-white">
              {t('about.stats.experience')}
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
            className="text-center group"
          >
            <div className="font-cairo text-4xl lg:text-5xl font-black text-accent mb-2 transition-transform duration-300 group-hover:scale-110">
              98%
            </div>
            <div className="text-sm font-bold text-[#0a5a8a] dark:text-white/60 transition-colors duration-300 group-hover:text-accent dark:group-hover:text-white">
              {t('about.stats.success')}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  </section>
  );
});

HeroSection.displayName = 'HeroSection';

const ServicesSection = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const services = [
    { 
      title: t('about.services.guidance.title'),
      desc: t('about.services.guidance.desc')
    },
    { 
      title: t('about.services.property.title'),
      desc: t('about.services.property.desc')
    },
    { 
      title: t('about.services.collaboration.title'),
      desc: t('about.services.collaboration.desc')
    },
    { 
      title: t('about.services.general.title'),
      desc: t('about.services.general.desc')
    },
    { 
      title: t('about.services.coordination.title'),
      desc: t('about.services.coordination.desc')
    },
    { 
      title: t('about.services.specialized.title'),
      desc: t('about.services.specialized.desc')
    },
  ];
  
  return (
  <section dir={isRTL ? "rtl" : "ltr"} className="py-24 lg:py-32 bg-gradient-to-b from-background/80 via-card/50 to-card relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
      <ScrollReveal>
         <div className="text-center max-w-3xl mx-auto mb-20">
           <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-[#032c48] dark:text-white mb-6 drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
             {t('about.servicesTitle')}
           </h2>
           <p className="text-[#0a5a8a] dark:text-white/70 text-lg">
             {t('about.servicesDesc')}
           </p>
         </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div className="group h-full glass-card p-6 rounded-2xl luxury-border transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.3)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className={`flex items-start gap-3 mb-3 ${isRTL ? '' : 'flex-row-reverse'}`}>
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
                <h3 className={`font-changa text-lg font-bold text-[#032c48] dark:text-white relative z-10 group-hover:text-accent transition-colors duration-300 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {service.title}
                </h3>
              </div>
              <p className={`text-sm text-[#0a5a8a] dark:text-white/70 leading-relaxed relative z-10 ${isRTL ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                {service.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Mission Card */}
      <ScrollReveal delay={0.3}>
        <div className="glass-card p-8 lg:p-10 rounded-2xl luxury-border mt-12">
          <div className={`flex flex-col lg:flex-row items-center justify-between gap-4 ${isRTL ? 'lg:text-right' : 'lg:text-left'}`}>
            <h2 className="font-changa text-3xl lg:text-4xl font-extrabold bg-gradient-to-r from-accent via-orange-600 to-accent bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex-shrink-0">
              {t('about.missionTitle')}
            </h2>
            <p className={`text-base lg:text-lg text-[#0a5a8a] dark:text-white/80 leading-relaxed text-center ${isRTL ? 'lg:text-right' : 'lg:text-left'}`}>
              {t('about.missionDesc')}
            </p>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
);
});

ServicesSection.displayName = 'ServicesSection';

const ValuesSection = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const values = [
    { title: t('about.values.transparency.title'), desc: t('about.values.transparency.desc') },
    { title: t('about.values.integrity.title'), desc: t('about.values.integrity.desc') },
    { title: t('about.values.support.title'), desc: t('about.values.support.desc') },
    { title: t('about.values.commitment.title'), desc: t('about.values.commitment.desc') },
  ];
  
  return (
  <section dir={isRTL ? "rtl" : "ltr"} className="py-24 lg:py-32 bg-gradient-to-b from-background/80 via-background to-background/95 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
      <ScrollReveal>
         <div className="text-center max-w-3xl mx-auto mb-20">
           <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-[#032c48] dark:text-white mb-6 drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
             {t('about.valuesTitle')}
           </h2>
           <p className="text-[#0a5a8a] dark:text-white/70 text-lg">
             {t('about.valuesDesc')}
           </p>
         </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        {values.map((v, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div className="group text-center h-full glass-card p-8 rounded-3xl luxury-border transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <h3 className="font-changa text-2xl font-bold text-[#032c48] dark:text-white mb-4 relative z-10 group-hover:text-accent transition-colors duration-300">
                {v.title}
              </h3>
              <p className="text-base text-[#0a5a8a] dark:text-white/70 leading-relaxed relative z-10">
                {v.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  </section>
);
});

ValuesSection.displayName = 'ValuesSection';

function About() {
  useEffect(() => {
    document.title = "CrossWorld | About Us";
  }, []);

  return (
    <div className="bg-background">
      <HeroSection />
      <ServicesSection />
      <ValuesSection />
    </div>
  );
}

export default memo(About);
