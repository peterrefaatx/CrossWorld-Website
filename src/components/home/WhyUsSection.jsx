import ScrollReveal from "../ui/ScrollReveal";
import React, { useState, useEffect, useCallback, memo } from "react";
import { useTranslation } from 'react-i18next';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ShieldCheck, FileSearch, RefreshCcw, Landmark } from "lucide-react";

function WhyUsSection() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  // Move static data inside component to access t()
  const reasons = [
    {
      title: t('whyUs.reason1.title'),
      desc: t('whyUs.reason1.description'),
      icon: <ShieldCheck className="w-6 h-6" />
    },
    {
      title: t('whyUs.reason2.title'),
      desc: t('whyUs.reason2.description'),
      icon: <FileSearch className="w-6 h-6" />
    },
    {
      title: t('whyUs.reason3.title'),
      desc: t('whyUs.reason3.description'),
      icon: <RefreshCcw className="w-6 h-6" />
    },
    {
      title: t('whyUs.reason4.title'),
      desc: t('whyUs.reason4.description'),
      icon: <Landmark className="w-6 h-6" />
    },
  ];
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  // Memoize update function
  const updateCurrent = useCallback(() => {
    if (api) {
      setCurrent(api.selectedScrollSnap());
    }
  }, [api]);

  useEffect(() => {
    if (!api) return;
    updateCurrent();
    api.on("select", updateCurrent);
    return () => api.off("select", updateCurrent);
  }, [api, updateCurrent]);

  return (
    <section dir={isRTL ? "rtl" : "ltr"} className="py-24 bg-gradient-to-b from-card via-background/95 to-background relative overflow-hidden">
      {/* Background Decorators */}
      <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute right-[-10%] bottom-[-10%] w-[300px] h-[300px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-heading text-4xl lg:text-5xl font-bold text-foreground dark:text-white mb-6 dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]">
            {t('whyUs.title')} <span className="text-accent text-glow">{t('whyUs.titleHighlight')}</span>
          </h2>
          <p className="text-muted-foreground dark:text-muted-foreground max-w-2xl mx-auto text-xl">
            {t('whyUs.description')}
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="md:hidden relative px-4">
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: true,
              direction: isRTL ? "rtl" : "ltr",
            }}
            className="w-full"
          >
            <CarouselContent className="-mr-2 py-4">
              {reasons.map((r, i) => (
                <CarouselItem key={i} className="pr-2 basis-[90%]">
                  <div className="group text-center h-full glass-card p-8 rounded-2xl luxury-border relative overflow-hidden">
                    {/* Number watermark */}
                    <div className="absolute top-0 right-0 text-[80px] font-bold text-accent/5 leading-none select-none -mt-2 -mr-2">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="flex justify-center mb-6 relative z-10">
                      <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all duration-200 shadow-glow">
                        {React.cloneElement(r.icon, { className: 'w-8 h-8' })}
                      </div>
                    </div>
                    <h3 className="font-heading text-2xl font-bold text-foreground dark:text-white mb-4 relative z-10">
                      {r.title}
                    </h3>
                    <p className="text-base text-muted-foreground dark:text-muted-foreground leading-relaxed relative z-10">
                      {r.desc}
                    </p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          <div className="flex justify-center gap-3 mt-8">
            {reasons.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all duration-300 ${
                  index === current
                    ? "w-10 h-2 bg-accent rounded-full shadow-glow"
                    : "w-2 h-2 bg-gray-300 dark:bg-white/20 rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى السبب ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <div className="group text-center h-full glass-card p-8 rounded-2xl luxury-border transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(3,44,72,0.08),0_2px_8px_rgba(3,44,72,0.04)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                {/* Number watermark */}
                <div className="absolute top-0 right-0 text-[90px] font-bold text-accent/5 leading-none select-none group-hover:text-accent/10 transition-colors duration-200 -mt-2 -mr-2">
                  {String(i + 1).padStart(2, '0')}
                </div>
                
                <div className="flex justify-center mb-6 relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white group-hover:shadow-glow-hover transition-all duration-200 group-hover:scale-105">
                    {React.cloneElement(r.icon, { className: 'w-6 h-6' })}
                  </div>
                </div>
                <h3 className="font-heading text-xl font-bold text-foreground dark:text-white mb-4 relative z-10 group-hover:text-accent transition-colors duration-200">
                  {r.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
                  {r.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(WhyUsSection);

