import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const steps = [
  { num: "01", title: "تقييم الحالة", desc: "نحلل وضعك المهني والمالي ونحدد أفضل مسار لك." },
  { num: "02", title: "تجهيز الملف", desc: "نرشدك لجمع الوثائق المطلوبة ونراجعها بدقة." },
  { num: "03", title: "تقديم الطلب", desc: "نتولى تقديم ملفك الكامل للجهات الإسبانية المختصة." },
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
    <section dir="rtl" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            كيف نعمل
          </span>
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
                  <div className="group bg-card rounded-xl border border-border p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                    <div className="mb-4">
                      <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 text-accent font-bold text-lg">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-changa text-xl font-bold text-primary mb-3">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.desc}
                    </p>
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
        <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group bg-card rounded-xl border border-border p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                <div className="mb-4">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 text-accent font-bold text-lg">
                    {step.num}
                  </span>
                </div>
                <h3 className="font-changa text-xl font-bold text-primary mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

