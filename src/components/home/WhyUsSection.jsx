import SectionHeader from "../ui/SectionHeader";
import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ShieldCheck, FileSearch, RefreshCcw, Landmark } from "lucide-react";

export default function WhyUsSection() {
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  const reasons = [
    { 
      title: "دعم قانوني متخصص", 
      desc: "فريقنا المتواجد في مدريد متخصص حصرياً في قانون الهجرة الإسباني ويتابع كل تحديثات 2026 لحظة بلحظة.", 
      icon: <ShieldCheck className="w-6 h-6 text-accent" /> 
    },
    { 
      title: "مراجعة كاملة للملف", 
      desc: "نراجع كل وثيقة بدقة متناهية قبل التقديم لضمان استيفاء جميع المتطلبات وتجنب أي احتمالات للرفض.", 
      icon: <FileSearch className="w-6 h-6 text-accent" /> 
    },
    { 
      title: "متابعة خطوة بخطوة", 
      desc: "من إعداد أول وثيقة وحتى صدور القرار النهائي والاستقرار — نبقيك على اطلاع دائم بكل مستجد بشفافية مطلقة.", 
      icon: <RefreshCcw className="w-6 h-6 text-accent" /> 
    },
    { 
      title: "خبرة بالسوق الأوروبي", 
      desc: "بحكم تواجدنا في قلب إسبانيا، نفهم آليات السوق الأوروبي من الداخل ونفتح لك الأبواب الصحيحة لبداية ناجحة.", 
      icon: <Landmark className="w-6 h-6 text-accent" /> 
    },
  ];

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <section dir="rtl" className="relative py-20 lg:py-28 overflow-hidden bg-white">
      {/* Delicate background elements */}
      <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-l from-transparent via-border to-transparent" />
      <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-secondary/80 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block py-1.5 px-4 rounded-full bg-secondary text-accent text-sm font-bold mb-4 shadow-sm border border-border">
              لماذا CrossWorld
            </span>
            <h2 className="font-changa text-3xl md:text-5xl font-extrabold text-primary mb-6">
              شريك تثق به للنجاح
            </h2>
            <p className="text-muted-foreground text-sm xl:text-base leading-relaxed">
              نجمع بين الخبرة القانونية المعمقة والمتابعة الشخصية الودية لضمان نجاح ملفك وانتقالك بسلاسة إلى حياتك الجديدة.
            </p>
          </div>
        </ScrollReveal>
        
        {/* Mobile: Carousel */}
        <div className="md:hidden relative">
          <Carousel setApi={setApi} opts={{ align: "start", loop: true, direction: "rtl" }} className="w-full">
            <CarouselContent className="-mr-4">
              {reasons.map((r, i) => (
                <CarouselItem key={i} className="pr-4 basis-[85%]">
                  <div className="relative bg-white rounded-3xl border border-secondary shadow-[0_4px_20px_rgb(0,0,0,0.03)] p-8 h-full z-10 overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-bl-full -z-10 transition-transform duration-500 group-hover:scale-110" />
                    <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-6 shadow-inner">
                      {r.icon}
                    </div>
                    <h3 className="font-changa text-xl font-bold text-primary mb-3">{r.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{r.desc}</p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          <div className="flex justify-center gap-2 mt-8">
            {reasons.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all duration-300 ${index === current ? "w-8 h-2 bg-accent rounded-full" : "w-2 h-2 bg-border rounded-full"}`}
                aria-label={`انتقل إلى السبب ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop: Grid */}
        <div className="hidden md:grid grid-cols-2 gap-8">
          {reasons.map((r, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group relative bg-white rounded-3xl border border-secondary shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_10px_40px_rgb(0,0,0,0.08)] p-10 h-full z-10 overflow-hidden transition-all duration-500 hover:-translate-y-1 block">
                {/* Accent Corner */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-accent/5 rounded-bl-[100px] -z-10 transition-transform duration-700 group-hover:scale-125 group-hover:bg-accent/10" />
                
                <div className="flex gap-6 items-start">
                  <div className="w-16 h-16 shrink-0 rounded-2xl bg-white border border-secondary shadow-sm flex items-center justify-center group-hover:shadow-md group-hover:scale-110 transition-all duration-500">
                    {r.icon}
                  </div>
                  <div>
                    <h3 className="font-changa text-xl xl:text-2xl font-bold text-primary mb-3">{r.title}</h3>
                    <p className="text-sm xl:text-base text-muted-foreground leading-relaxed">{r.desc}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}