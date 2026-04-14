import { Link } from "react-router-dom";
import SectionHeader from "../ui/SectionHeader";
import ScrollReveal from "../ui/ScrollReveal";
import { ArrowLeft, Briefcase, Building, GraduationCap, Map } from "lucide-react";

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
  const ServiceCard = ({ s, i }) => (
    <Link
      to={s.active ? s.path : "#"}
      className={`group flex flex-col bg-white border border-border shadow-sm rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
        !s.active ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      <div className="flex flex-col h-full p-8 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/[0.03] rounded-bl-full -z-10 transition-transform duration-500 group-hover:scale-125" />
        
        {/* Top Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300 shadow-sm border border-border">
            {s.icon}
          </div>
          <span className="text-border font-cairo text-5xl font-black group-hover:text-primary/10 transition-colors duration-300">
            {s.num}
          </span>
        </div>

        {/* Text */}
        <div className="flex-grow">
          <h3 className="font-changa text-2xl font-bold text-primary mb-4 leading-snug">
            {s.title}
          </h3>
          <p className="text-muted-foreground leading-relaxed mb-6 text-[15px]">
            {s.desc}
          </p>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-6 border-t border-border flex items-center">
          {s.active ? (
            <span className="inline-flex items-center gap-2 text-sm font-bold text-accent group-hover:text-primary transition-colors duration-300">
              التفاصيل والشروط
              <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-primary/10 transition-colors text-accent group-hover:text-primary">
                <ArrowLeft className="w-4 h-4 ml-0.5" />
              </div>
            </span>
          ) : (
             <span className="inline-flex py-1 px-3 rounded-md bg-secondary text-xs font-bold text-muted-foreground border border-border">
              قريباً
            </span>
          )}
        </div>
      </div>
    </Link>
  );

  return (
    <section dir="rtl" id="services" className="relative py-24 bg-[#FAFAFA] border-y border-border">
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8 border-b border-border pb-8">
            <SectionHeader
              tag="الخدمات الرئيسية"
              title="خبرة قانونية في خدمات الهجرة"
              description="نقدم حلولاً قانونية متكاملة لضمان حصولك على الإقامة الإسبانية بثقة وشفافية وحسب الإجراءات الرسمية."
            />
            <div className="hidden md:block shrink-0">
              <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-md hover:bg-primary/90 hover:shadow-lg transition-all duration-300">
                تواصل للاستشارة
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
        
        {/* Grid Layout (Replaced Carousel for Corporate Feel) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((s, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <ServiceCard s={s} i={i} />
            </ScrollReveal>
          ))}
        </div>
        
        {/* Mobile CTA */}
        <div className="mt-10 md:hidden text-center">
          <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-md w-full justify-center text-sm">
            استشارة مخصصة لملفك
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}