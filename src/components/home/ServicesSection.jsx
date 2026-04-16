import { Link } from "react-router-dom";
import ScrollReveal from "../ui/ScrollReveal";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const services = [
  {
    num: "01",
    title: "تأشيرة الرحل الرقميين",
    desc: "للعاملين عن بُعد والمستقلين — إقامة قانونية في إسبانيا مع الاحتفاظ بعملائك خارجها.",
    path: "/nomadas-digitales",
    image: "/images/service-nomadas.png",
    active: true,
  },
  {
    num: "02",
    title: "تأشيرة الإقامة غير الربحية",
    desc: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل داخلها.",
    path: "/non-lucrativa",
    image: "/images/service-nolucrativa.jpg",
    active: true,
  },
  {
    num: "03",
    title: "إقامة Arraigo Sociolaboral",
    desc: "للمقيمين في إسبانيا — تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي.",
    path: "/arraigo-sociolaboral",
    image: "/images/service-arraigo.jpg",
    active: true,
  },
  {
    num: "04",
    title: "التسوية الاستثنائية",
    desc: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة (في حال التطبيق).",
    path: "/regularizacion-excepcional",
    image: "/images/regur.jpg",
    active: true,
  },
];

export default function ServicesSection() {
  const [api, setApi] = useState(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  const ServiceCard = ({ s }) => (
    <Link
      to={s.active ? s.path : "#"}
      className={`group relative card-glass rounded-2xl overflow-hidden h-full ${
        !s.active ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      {s.image && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={s.image}
            alt={s.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute top-4 right-4">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-accent to-orange-600 text-white font-bold text-sm shadow-lg shadow-accent/30">
              {s.num}
            </span>
          </div>
        </div>
      )}

      <div className="p-6">
        <h3 className="font-changa text-xl font-bold text-primary mb-3 group-hover:text-accent transition-colors">
          {s.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {s.desc}
        </p>
        {s.active && (
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent group-hover:gap-3 transition-all">
            اعرف أكثر
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </span>
        )}
      </div>
    </Link>
  );

  return (
    <section dir="rtl" id="services" className="relative py-20 bg-background overflow-hidden">
      {/* Subtle gradient orb */}
      <div className="absolute top-0 left-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] opacity-50 pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16 reveal">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            خدماتنا
          </span>
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            حلول متكاملة للإقامة في إسبانيا
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            نقدم استشارات قانونية متخصصة ودعم شامل لجميع أنواع التأشيرات والإقامات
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
              {services.map((s, i) => (
                <CarouselItem key={i} className="pr-4 basis-[85%]">
                  <ServiceCard s={s} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          <div className="flex justify-center gap-2 mt-6">
            {services.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all ${
                  index === current
                    ? "w-8 h-2 bg-accent rounded-full"
                    : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى الخدمة ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6 reveal-stagger">
          {services.map((s, i) => (
            <ServiceCard key={i} s={s} />
          ))}
        </div>
      </div>
    </section>
  );
}

