import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect } from "react";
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
    <section dir="rtl" className="py-20 bg-[#032c48]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            العملية خطوة بخطوة
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            نرافقك في كل مرحلة من رحلتك نحو الإقامة القانونية في إسبانيا
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="sm:hidden relative">
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: true,
              direction: "rtl",
            }}
            className="w-full"
          >
            <CarouselContent className="-mr-4">
              {steps.map((step, i) => (
                <CarouselItem key={i} className="pr-4 basis-[85%]">
                  <div className="group relative overflow-hidden h-full p-6">
                    <div className="absolute top-0 right-0 text-[120px] font-bold text-accent/20 leading-none select-none">
                      {step.num}
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-changa text-2xl font-bold text-primary mb-3">
                        {step.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          <div className="flex justify-center gap-2 mt-6">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all ${
                  index === current
                    ? "w-8 h-2 bg-accent rounded-full"
                    : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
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
              <div className="group relative overflow-hidden h-full p-6">
                <div className="absolute top-0 right-0 text-[120px] font-bold text-accent/20 leading-none select-none group-hover:text-accent/30 transition-colors duration-300">
                  {step.num}
                </div>
                <div className="relative z-10">
                  <h3 className="font-changa text-2xl font-bold text-primary mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

