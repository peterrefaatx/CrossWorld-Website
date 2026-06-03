import { motion } from "framer-motion";
import { memo } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import { CheckCircle } from "lucide-react";
import { useTranslation } from 'react-i18next';

// Memoized components for better performance
const HeroSection = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  return (
  <section dir={isRTL ? "rtl" : "ltr"} className="relative pt-40 pb-24 lg:pt-48 lg:pb-32 overflow-hidden bg-background min-h-screen flex items-center">
    {/* Background Image with Overlay */}
    <div className="absolute inset-0 z-0">
      {/* Solid color placeholder */}
      <div className="absolute inset-0 bg-[#0a1929]" />
      
      {/* Actual image */}
      <img
        src="/images/crossworld_about_banner.png"
        alt="CrossWorld About"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        decoding="async"
      />
      
      {/* Gradient overlay matching services section: 100% opacity for bottom 20%, fading to 50% at top */}
      <div className="absolute inset-0 bg-gradient-to-t from-background from-0% via-background via-20% to-background/50 to-100%" />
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
          className="font-heading text-6xl lg:text-7xl xl:text-8xl font-extrabold text-foreground dark:text-white leading-[1.1] tracking-tight mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {t('about.title')}
        </motion.h1>
        
        <motion.div 
          className="space-y-5 text-xl lg:text-2xl text-muted-foreground dark:text-white/80 max-w-3xl mx-auto leading-relaxed mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <p className="text-foreground dark:text-white/90">
            {t('about.intro1')}
          </p>
          <p className="text-muted-foreground dark:text-white/75">
            {t('about.intro2')}
          </p>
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
  <section dir={isRTL ? "rtl" : "ltr"} className="py-24 lg:py-32 bg-gradient-to-b from-background via-background/95 to-card/50 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
      <ScrollReveal>
         <div className="text-center max-w-3xl mx-auto mb-20">
           <h2 className="font-heading text-4xl lg:text-5xl font-extrabold text-foreground dark:text-white mb-6 dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">
             {t('about.servicesTitle')}
           </h2>
           <p className="text-muted-foreground dark:text-white/70 text-lg">
             {t('about.servicesDesc')}
           </p>
         </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div className="group h-full glass-card p-6 rounded-2xl luxury-border transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(3,44,72,0.08),0_2px_8px_rgba(3,44,72,0.04)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              
              <div className={`flex items-start gap-3 mb-3 ${isRTL ? 'flex-row' : 'flex-row'}`}>
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
                <h3 className={`font-heading text-base font-bold text-foreground dark:text-white relative z-10 group-hover:text-accent transition-colors duration-200 ${isRTL ? 'text-right' : 'text-left'}`}>
                  {service.title}
                </h3>
              </div>
              <p className={`text-sm text-muted-foreground dark:text-white/70 leading-relaxed relative z-10 ${isRTL ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                {service.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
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
  <section dir={isRTL ? "rtl" : "ltr"} className="py-24 lg:py-32 bg-gradient-to-b from-card/50 via-card to-background/95 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
      <ScrollReveal>
         <div className="text-center max-w-3xl mx-auto mb-20">
           <h2 className="font-heading text-4xl lg:text-5xl font-extrabold text-foreground dark:text-white mb-6 dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">
             {t('about.valuesTitle')}
           </h2>
           <p className="text-muted-foreground dark:text-white/70 text-lg">
             {t('about.valuesDesc')}
           </p>
         </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
        {values.map((v, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div className="group text-center h-full glass-card p-8 rounded-2xl luxury-border transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(3,44,72,0.08),0_2px_8px_rgba(3,44,72,0.04)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              
              <h3 className="font-heading text-xl font-bold text-foreground dark:text-white mb-4 relative z-10 group-hover:text-accent transition-colors duration-200">
                {v.title}
              </h3>
              <p className="text-sm text-muted-foreground dark:text-white/70 leading-relaxed relative z-10">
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

import SEO from "../components/SEO";

function About() {
  return (
    <div className="bg-background">
      <SEO titleKey="seo.about.title" descriptionKey="seo.about.desc" />
      <HeroSection />
      <ServicesSection />
      <ValuesSection />
    </div>
  );
}

export default memo(About);
