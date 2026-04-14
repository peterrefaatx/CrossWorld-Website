import ScrollReveal from "../ui/ScrollReveal";
import { ShieldCheck, FileSearch, RefreshCcw, Landmark } from "lucide-react";

export default function WhyUsSection() {
  const reasons = [
    { 
      title: "دعم مالي وقانوني متخصص", 
      desc: "فريقنا القانوني متخصص في قوانين الهجرة ومراجعة الحسابات، ونواكب كل مستجدات 2026 محلياً في إسبانيا.", 
      icon: <ShieldCheck className="w-6 h-6 text-primary" /> 
    },
    { 
      title: "تقييم دقيق للملف", 
      desc: "نراجع كل وثيقة رسمية بدقة وموضوعية قبل تقديمها لضمان استيفاء معايير الوزارة وتجنب التعليق.", 
      icon: <FileSearch className="w-6 h-6 text-primary" /> 
    },
    { 
      title: "شفافية ومتابعة مستمرة", 
      desc: "منذ استلام الوثائق حتى صدور بطاقة TIE، نبقيك على اطلاع كامل بكافة الإجراءات الرسمية خطوة بخطوة.", 
      icon: <RefreshCcw className="w-6 h-6 text-primary" /> 
    },
    { 
      title: "تأسيس موثوق في إسبانيا", 
      desc: "بشراكاتنا المؤسسية ومقرنا في مدريد، نوفر شبكة معتمدة تفتح لك الأبواب وتسهل عمليات الاستقرار والاندماج.", 
      icon: <Landmark className="w-6 h-6 text-primary" /> 
    },
  ];

  return (
    <section dir="rtl" className="relative py-24 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block py-1 px-4 rounded-md bg-secondary text-primary border border-border text-xs font-bold uppercase tracking-wider mb-4">
              معايير الجودة
            </span>
            <h2 className="font-changa text-3xl md:text-5xl font-extrabold text-primary mb-6">
              لماذا تختار <span className="text-accent">CrossWorld</span>
            </h2>
            <p className="text-muted-foreground text-sm xl:text-base leading-relaxed">
              لأننا نطبق أعلى المعايير القانونية في التعامل مع طلبات الإقامة والفيزا، ونضع الشفافية والاحترافية كركيزة أساسية في كافة خدماتنا لضمان الموافقة بأسرع وقت.
            </p>
          </div>
        </ScrollReveal>
        
        {/* Desktop: Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((r, i) => (
            <ScrollReveal key={i} delay={i * 0.1}>
              <div className="group bg-white border border-border rounded-xl p-8 h-full shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1.5 h-full bg-accent scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top" />
                <div className="w-14 h-14 rounded-lg bg-secondary flex items-center justify-center border border-border mb-6 group-hover:bg-primary/5 transition-colors duration-300">
                  {r.icon}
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