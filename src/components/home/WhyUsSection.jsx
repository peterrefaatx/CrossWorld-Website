import ScrollReveal from "../ui/ScrollReveal";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { ShieldCheck, FileSearch, RefreshCcw, Landmark } from "lucide-react";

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

export default function WhyUsSection() {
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
    <section dir="rtl" className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            لماذا CrossWorld
          </span>
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            شريك تثق به
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            نجمع بين الخبرة القانونية والمتابعة الشخصية لضمان نجاح ملفك
          </p>
        </div>
        
        {/* Mobile Carousel */}
        <div className="md:hidden relative">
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
              {reasons.map((r, i) => (
                <CarouselItem key={i} className="pr-4 basis-[85%]">
                  <div className="group bg-white rounded-xl border border-border p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                        {r.icon}
                      </div>
                    </div>
                    <h3 className="font-changa text-xl font-bold text-primary mb-3">
                      {r.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {r.desc}
                    </p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          <div className="flex justify-center gap-2 mt-6">
            {reasons.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all ${
                  index === current
                    ? "w-8 h-2 bg-accent rounded-full"
                    : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى السبب ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group bg-white rounded-xl border border-border p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                    {r.icon}
                  </div>
                </div>
                <h3 className="font-changa text-xl font-bold text-primary mb-3">
                  {r.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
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
