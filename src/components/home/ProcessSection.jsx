import ScrollReveal from "../ui/ScrollReveal";
import { TiltCard } from "@/components/ui/tilt-card";
import { LivingOrigamiBg } from "@/components/ui/living-origami-bg";
import { useState, useEffect, useCallback, memo } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const steps = [
  { num: "01", title: "تقييم الحالة", desc: "نحلل وضعك المهني والمالي ونحدد أفضل مسار لك من خلال نخبة من المختصين." },
  { num: "02", title: "تجهيز الملف", desc: "نرشدك لجمع الوثائق المطلوبة ونراجعها بدقة." },
  { num: "03", title: "تقديم الطلب", desc: "نتولى تقديم ملفك الكامل للجهات الإسبانية المختصة من خلال نخبة من المختصين." },
  { num: "04", title: "المتابعة حتى القرار", desc: "نتابع ملفك ونبلغك بكل تحديث حتى صدور الموافقة." },
];

function ProcessSection() {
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
    <section dir="rtl" className="py-24 bg-gradient-to-b from-background/80 via-card/90 to-card relative overflow-hidden">
      <LivingOrigamiBg />
      {/* Smooth ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-background/20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-20">
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-white mb-4 drop-shadow-md">
            العملية خطوة بخطوة
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-xl">
            نرافقك في كل مرحلة من رحلتك نحو الإقامة القانونية في إسبانيا
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="sm:hidden relative px-4">
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: true,
              direction: "rtl",
            }}
            className="w-full"
          >
            <CarouselContent className="-mr-2 py-4">
              {steps.map((step, i) => (
                <CarouselItem key={i} className="pr-2 basis-[90%]">
                  <div className="group relative overflow-hidden h-full p-8 glass-card rounded-2xl luxury-border">
                    <div className="absolute top-0 right-0 text-[120px] font-bold text-accent/10 leading-none select-none">
                      {step.num}
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-changa text-2xl font-bold text-white mb-4 flex items-center gap-2">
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
                    ? "w-10 h-2 bg-accent rounded-full shadow-[0_0_10px_rgba(234,88,12,0.5)]"
                    : "w-2 h-2 bg-white/20 rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى الخطوة ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <TiltCard className="h-full">
                <div className="group relative overflow-hidden h-full p-8 glass-card rounded-2xl luxury-border transition-all duration-500 hover:shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
                  <div className="absolute top-0 right-0 text-[140px] font-bold text-accent/5 leading-none select-none group-hover:text-accent/15 transition-colors duration-500 -mt-4 -mr-4">
                    {step.num}
                  </div>
                  
                  <div className="relative z-10">
                    <h3 className="font-changa text-2xl font-bold text-white mb-4 flex flex-col gap-3">
                      <span className="w-12 h-1 bg-accent rounded-full inline-block group-hover:w-16 transition-all duration-300 shadow-[0_0_10px_rgba(234,88,12,0.3)]"></span>
                      {step.title}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(ProcessSection);

