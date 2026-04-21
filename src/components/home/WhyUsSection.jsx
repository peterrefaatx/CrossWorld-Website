import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect, useCallback, memo } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ShieldCheck, FileSearch, RefreshCcw, Landmark } from "lucide-react";

// Move static data outside component to prevent recreation
const reasons = [
  {
    title: "دعم قانوني متخصص",
    desc: "فريقنا متخصص في قانون الهجرة الإسباني ويتابع كل تحديثات 2026 بشكل مستمر.",
    icon: <ShieldCheck className="w-6 h-6" />
  },
  {
    title: "مراجعة كاملة للملف",
    desc: "نراجع كل وثيقة قبل التقديم لضمان استيفاء جميع المتطلبات وتجنب الرفض.",
    icon: <FileSearch className="w-6 h-6" />
  },
  {
    title: "متابعة خطوة بخطوة",
    desc: "من أول وثيقة حتى صدور القرار — نبقيك على اطلاع دائم بكل مستجد.",
    icon: <RefreshCcw className="w-6 h-6" />
  },
  {
    title: "خبرة بالسوق الأوروبي",
    desc: "مقرنا في مدريد ونفهم السوق الأوروبي من الداخل — نفتح لك الأبواب الصحيحة.",
    icon: <Landmark className="w-6 h-6" />
  },
];

function WhyUsSection() {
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
    <section dir="rtl" className="py-24 bg-gradient-to-b from-card via-background/95 to-background relative overflow-hidden">
      {/* Smooth gradient transition layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-card/30 via-transparent to-transparent pointer-events-none" />
      {/* Background Decorators */}
      <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute right-[-10%] bottom-[-10%] w-[300px] h-[300px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-20">
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-white mb-6 drop-shadow-sm">
            شريك <span className="text-accent text-glow">تثق به</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-xl">
            نجمع بين الخبرة القانونية والمتابعة الشخصية لضمان نجاح ملفك وتأمين مستقبلك
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="md:hidden relative px-4">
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
              {reasons.map((r, i) => (
                <CarouselItem key={i} className="pr-2 basis-[90%]">
                  <div className="group text-center h-full glass-card p-8 rounded-3xl luxury-border">
                    <div className="flex justify-center mb-6">
                      <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all duration-300 shadow-[0_0_15px_rgba(234,88,12,0.2)]">
                        {r.icon}
                      </div>
                    </div>
                    <h3 className="font-changa text-2xl font-bold text-white mb-4">
                      {r.title}
                    </h3>
                    <p className="text-base text-muted-foreground leading-relaxed">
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
                    ? "w-10 h-2 bg-accent rounded-full shadow-[0_0_10px_rgba(234,88,12,0.5)]"
                    : "w-2 h-2 bg-white/20 rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى السبب ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-8">
          {reasons.map((r, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group text-center h-full glass-card p-8 rounded-3xl luxury-border transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="flex justify-center mb-6 relative z-10">
                  <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white group-hover:shadow-[0_0_25px_rgba(234,88,12,0.6)] transition-all duration-500 group-hover:scale-110">
                    {r.icon}
                  </div>
                </div>
                <h3 className="font-changa text-2xl font-bold text-white mb-4 relative z-10 group-hover:text-accent transition-colors duration-300">
                  {r.title}
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed relative z-10">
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

