import { Link } from "react-router-dom";
import SectionHeader from "../ui/SectionHeader";
import ScrollReveal from "../ui/ScrollReveal";
import { ArrowLeft, Briefcase, Building, GraduationCap, Map } from "lucide-react";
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
    icon: <Map className="w-8 h-8" />,
    image: "/images/service-nomadas.png",
    active: true,
  },
  {
    num: "02",
    title: "تأشيرة الإقامة غير الربحية",
    desc: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل داخلها.",
    path: "/non-lucrativa",
    icon: <Building className="w-8 h-8" />,
    image: "/images/service-nolucrativa.jpg",
    active: true,
  },
  {
    num: "03",
    title: "إقامة Arraigo Sociolaboral",
    desc: "للمقيمين في إسبانيا — تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي.",
    path: "/arraigo-sociolaboral",
    icon: <Briefcase className="w-8 h-8" />,
    image: "/images/service-arraigo.jpg",
    active: true,
  },
  {
    num: "04",
    title: "التسوية الاستثنائية",
    desc: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة (في حال التطبيق).",
    path: "/regularizacion-excepcional",
    icon: <GraduationCap className="w-8 h-8" />,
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

  const ServiceCard = ({ s, i }) => (
    <Link
      to={s.active ? s.path : "#"}
      className={`group relative block h-[450px] w-full rounded-3xl overflow-hidden isolation-auto focus:outline-none ${
        !s.active ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      {/* Background Image / Overlay */}
      {s.image ? (
        <div className="absolute inset-0 z-0">
          <img
            src={s.image}
            alt={s.title}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/10 group-hover:from-primary group-hover:via-primary/80 transition-all duration-500" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 bg-primary" />
      )}
      
      {/* Hover Glow Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_0%,rgba(var(--accent),0.3)_0%,transparent_70%)] z-10" />

      {/* Content */}
      <div className="relative z-20 flex flex-col h-full p-8 md:p-10 justify-end">
        {/* Top Number & Icon */}
        <div className="absolute top-8 left-8 right-8 flex justify-between items-start">
          <span className="text-white/30 font-cairo text-6xl font-black leading-none drop-shadow-lg group-hover:text-white/50 transition-colors duration-500">
            {s.num}
          </span>
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-xl">
            {s.icon}
          </div>
        </div>

        <div>
          <h3 className="font-changa text-2xl md:text-3xl font-bold text-white mb-4 drop-shadow-md">
            {s.title}
          </h3>
          <p className="text-base text-white/70 leading-relaxed mb-8 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 ease-out delay-75 line-clamp-3">
            {s.desc}
          </p>

          <div className="overflow-hidden border-t border-white/10 pt-6">
            {s.active ? (
              <span className="inline-flex items-center gap-2 text-sm font-bold text-accent group-hover:text-white transition-colors duration-300">
                اقرأ التفاصيل
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors group-hover:translate-x-[-4px] transform">
                  <ArrowLeft className="w-4 h-4 ml-0.5" />
                </div>
              </span>
            ) : (
              <span className="inline-flex py-1.5 px-4 rounded-full bg-white/10 text-xs font-bold text-white/50 border border-white/10 backdrop-blur-sm">
                قريباً
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );

  return (
    <section dir="rtl" id="services" className="relative py-24 bg-secondary/30 overflow-hidden">
      {/* Decorative Blob */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <SectionHeader
              tag="ما نقدمه من خبرات"
              title="خدماتنا القانونية"
              description="دعم قانوني متكامل يرافقك في كل مراحل رحلتك نحو الإقامة في إسبانيا، مصمم ليناسب احتياجاتك بدقة."
            />
            <div className="hidden md:block">
              <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary border border-border shadow-md rounded-full font-bold hover:shadow-lg hover:border-accent hover:text-accent transition-all duration-300">
                تواصل للاستشارة المخصصة
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
        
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
                  <ServiceCard s={s} i={i} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          {/* Dots Navigation */}
          <div className="flex justify-center gap-2 mt-8">
            {services.map((_, index) => (
              <button
                key={index}
                onClick={() => api?.scrollTo(index)}
                className={`transition-all duration-300 ${
                  index === current
                    ? "w-8 h-2.5 bg-accent rounded-full shadow-md"
                    : "w-2.5 h-2.5 bg-border rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى الخدمة ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid Layout */}
        <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {services.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <ServiceCard s={s} i={i} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}