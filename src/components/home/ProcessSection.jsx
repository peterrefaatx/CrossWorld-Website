import SectionHeader from "../ui/SectionHeader";
import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { MoveLeft } from "lucide-react";

const steps = [
  { num: "01", title: "تقييم الحالة", desc: "نحلل وضعك المهني والمالي ونحدد أفضل مسار لك عبر استشارة مجانية." },
  { num: "02", title: "تجهيز الملف", desc: "نرشدك لجمع الوثائق المطلوبة وترجمتها وتصديقها ونراجعها بدقة تامة." },
  { num: "03", title: "تقديم الطلب", desc: "نتولى تقديم ملفك الكامل للجهات الإسبانية المختصة عبر القنوات الرسمية." },
  { num: "04", title: "المتابعة حتى القرار", desc: "نتابع ملفك ونبلغك بكل تحديث حتى صدور الموافقة واستلام بطاقة الإقامة." },
];

export default function ProcessSection() {
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <section dir="rtl" className="relative py-24 bg-primary text-white overflow-hidden">
      {/* Background Mesh */}
      <div className="absolute inset-0 bg-[url('/grid-pattern-light.svg')] bg-[length:40px_40px] opacity-10 pointer-events-none" />
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[150px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8 border-b border-white/10 pb-8">
            <div className="max-w-2xl">
              <span className="inline-block text-accent font-bold tracking-wider mb-3 items-center">
                <span className="w-8 h-[2px] bg-accent inline-block ml-3 align-middle"></span>
                العملية خطوة بخطوة
              </span>
              <h2 className="font-changa text-3xl md:text-5xl font-extrabold text-white">
                طريقك إلى إسبانيا واضح ومعلوم
              </h2>
            </div>
            <p className="text-white/60 max-w-md text-sm md:text-base leading-relaxed">
              لقد قمنا بتبسيط العملية القانونية المعقدة إلى 4 خطوات واضحة، لتكون على دراية تامة بكل مرحلة من مراحل طلبك.
            </p>
          </div>
        </ScrollReveal>
        
        {/* Mobile: Carousel */}
        <div className="lg:hidden relative">
          <Carousel setApi={setApi} opts={{ align: "start", loop: true, direction: "rtl" }} className="w-full">
            <CarouselContent className="-mr-4">
              {steps.map((step, i) => (
                <CarouselItem key={i} className="pr-4 basis-[85%]">
                  <div className="relative bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-8 h-full flex flex-col justify-between overflow-hidden group">
                    <div className="absolute top-0 right-0 w-1 h-full bg-accent scale-y-0 origin-bottom transition-transform duration-500 group-hover:scale-y-100" />
                    <div>
                      <span className="font-changa text-6xl font-black text-white/10 block mb-6 transition-colors duration-500 group-hover:text-accent/20">
                        {step.num}
                      </span>
                      <h3 className="font-changa text-xl font-bold text-white mb-4">{step.title}</h3>
                      <p className="text-white/60 text-sm leading-relaxed mb-6">{step.desc}</p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          <div className="flex justify-center gap-2 mt-8">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all ${index === current ? "w-8 h-2.5 bg-accent rounded-full" : "w-2.5 h-2.5 bg-white/20 rounded-full hover:bg-white/40"}`}
                aria-label={`انتقل إلى الخطوة ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop: Stepper */}
        <div className="hidden lg:grid grid-cols-4 gap-6 relative">
          {/* Connecting Line */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-[1px] bg-white/10 -z-10" />
          
          {steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-8 hover:bg-white/10 hover:-translate-y-2 transition-all duration-500 mt-12 min-h-[280px] flex flex-col">
                <div className="absolute -top-12 right-6">
                  <span className="font-cairo text-8xl font-black text-white/5 leading-none group-hover:text-accent/20 transition-colors duration-500 drop-shadow-sm">
                    {step.num}
                  </span>
                </div>
                <div className="mt-8 flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-3 h-3 rounded-full bg-accent ring-4 ring-accent/20 group-hover:ring-accent/40 transition-all" />
                    <h3 className="font-changa text-xl font-bold text-white">{step.title}</h3>
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed pr-7">{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute top-1/2 -left-3 -translate-y-1/2 hidden xl:block z-20">
                    <div className="w-10 h-10 rounded-full bg-primary border border-white/10 flex items-center justify-center text-white/30">
                      <MoveLeft className="w-5 h-5 text-accent/50" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}