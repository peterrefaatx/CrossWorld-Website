import ScrollReveal from "../ui/ScrollReveal";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { TiltCard } from "@/components/ui/tilt-card";
import { LivingOrigamiBg } from "@/components/ui/living-origami-bg";
import { useState, useEffect, useCallback, memo } from "react";
import { useTranslation } from 'react-i18next';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

function ProcessSection() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const steps = [
    { num: "01", title: t('process.step1.title'), desc: t('process.step1.description') },
    { num: "02", title: t('process.step2.title'), desc: t('process.step2.description') },
    { num: "03", title: t('process.step3.title'), desc: t('process.step3.description') },
    { num: "04", title: t('process.step4.title'), desc: t('process.step4.description') },
  ];
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  // Memoized scroll handler
  const scrollToSlide = useCallback((index) => {
    if (api) {
      api.scrollTo(index);
    }
  }, [api]);

  useEffect(() => {
    if (!api) return;
    
    const updateCurrent = () => {
      setCurrent(api.selectedScrollSnap());
    };
    
    updateCurrent();
    api.on("select", updateCurrent);
    
    return () => {
      api.off("select", updateCurrent);
    };
  }, [api]);

  return (
    <section dir={isRTL ? "rtl" : "ltr"} className="py-24 bg-gradient-to-b from-background/80 via-card/90 to-card relative overflow-hidden">
      <LivingOrigamiBg />
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <AnimatedH2 
            variant="zoom-blur"
            className="font-heading text-4xl lg:text-5xl font-bold text-foreground dark:text-white mb-4 dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
          >
            {t('process.title')}
          </AnimatedH2>
          <p className="text-muted-foreground dark:text-muted-foreground max-w-2xl mx-auto text-xl">
            {t('process.description')}
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="sm:hidden relative px-4">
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
              {steps.map((step, i) => (
                <CarouselItem key={i} className="pr-2 basis-[90%]">
                  <div className="group relative overflow-hidden h-full p-8 glass-card rounded-2xl luxury-border transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
                    <div className="absolute top-0 right-0 text-[120px] font-bold text-accent/10 leading-none select-none">
                      {step.num}
                    </div>
                    <div className="relative z-10">
                    <h3 className="font-heading text-2xl font-bold text-foreground dark:text-white mb-4 flex items-center gap-2">
                        <span className="w-8 h-1 bg-accent rounded-full inline-block"></span>
                        {step.title}
                      </h3>
                      <p className="text-base text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          <div className="flex justify-center gap-3 mt-8">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollToSlide(index)}
                className={`transition-all duration-300 ${
                  index === current
                    ? "w-10 h-2 bg-accent rounded-full shadow-glow"
                    : "w-2 h-2 bg-gray-300 dark:bg-white/20 rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى الخطوة ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="hidden sm:block relative">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.08}>
              <TiltCard className="h-full">
                <div className="group relative overflow-hidden h-full p-8 glass-card rounded-2xl luxury-border transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(3,44,72,0.08),0_2px_8px_rgba(3,44,72,0.04)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
                  <div className="absolute top-0 right-0 text-[140px] font-bold text-accent/5 leading-none select-none group-hover:text-accent/10 transition-colors duration-200 -mt-4 -mr-4">
                    {step.num}
                  </div>
                  
                  <div className="relative z-10">
                    <h3 className="font-heading text-xl font-bold text-foreground dark:text-white mb-4 flex flex-col gap-3">
                      <span className="w-10 h-0.5 bg-accent rounded-full inline-block group-hover:w-14 transition-all duration-200 shadow-glow"></span>
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ProcessSection);

