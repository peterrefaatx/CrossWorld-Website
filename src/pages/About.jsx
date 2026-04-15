import { motion } from "framer-motion";
import SectionHeader from "../components/ui/SectionHeader";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { CheckCircle, Shield, Users, Clock } from "lucide-react";

const storyStats = [
  { num: "+200", label: "ملف تم معالجته بنجاح" },
  { num: "3 سنوات", label: "خبرة في الهجرة الإسبانية" },
  { num: "98%", label: "نسبة نجاح الملفات" },
];

const values = [
  { icon: CheckCircle, title: "الشفافية الكاملة", desc: "نخبرك بكل شيء — الإيجابيات والسلبيات — قبل أن تتخذ أي قرار." },
  { icon: Shield, title: "الأمانة المهنية", desc: "لا نقبل ملفات لا نؤمن بنجاحها — مصلحتك فوق كل اعتبار." },
  { icon: Users, title: "الدعم الشخصي", desc: "لست مجرد ملف — لديك مستشار شخصي يتابع حالتك من البداية للنهاية." },
  { icon: Clock, title: "الالتزام بالمواعيد", desc: "نعرف أن الوقت حاسم في ملفات الهجرة — نلتزم بكل موعد ونحترم وقتك." },
];

export default function About() {
  return (
    <div dir="rtl" className="bg-background">
      {/* Premium Hero */}
      <section className="relative pt-40 pb-24 lg:pt-56 lg:pb-32 overflow-hidden bg-[#1a1d29] min-h-[60vh] flex items-center">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-full h-[1px] bg-gradient-to-l from-transparent via-white/20 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/20 rounded-full blur-[200px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-[2px] bg-accent" />
              <span className="text-sm font-cairo tracking-wider text-accent font-bold">
                من نحن
              </span>
            </div>
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-8">
              We are <br/> <span className="text-accent underline decoration-white/20 underline-offset-8">CrossWorld</span>
            </h1>
            <p className="text-lg lg:text-xl text-white/70 max-w-xl leading-relaxed">
              فريق متخصص في قانون الهجرة الإسبانية، نعمل من مدريد لمساعدة العرب والمسلمين على الاستقرار في إسبانيا بشكل قانوني وآمن.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story + Stats */}
      <section className="py-24 lg:py-32 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <ScrollReveal>
              <div className="relative">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/50 rounded-full blur-2xl -z-10" />
                <SectionHeader tag="قصتنا" title="لماذا أسسنا CrossWorld" />
                <div className="space-y-6 text-base text-muted-foreground leading-relaxed">
                  <p className="text-lg font-medium text-primary leading-relaxed">بدأت CrossWorld Spain Services من تجربة شخصية — رأينا كيف يعاني كثير من العرب والمسلمين في التعامل مع المنظومة القانونية الإسبانية المعقدة.</p>
                  <p>قررنا أن نكون الجسر الموثوق بين المجتمع العربي والنظام القانوني الإسباني — بلغتهم، بثقافتهم، وبمعرفة عميقة بالقانون الإسباني.</p>
                  <p>اليوم، ساعدنا أكثر من 200 عائلة ومحترف على تحقيق حلمهم في الإقامة القانونية بإسبانيا.</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative">
                {/* Decorative Elements */}
                <div className="absolute inset-0 bg-accent/5 rounded-3xl -rotate-3 scale-105 -z-10" />
                
                {storyStats.map((stat, i) => (
                  <div
                    key={i}
                    className={`bg-card rounded-3xl p-8 border border-border shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 ${i === 2 ? "sm:col-span-2 text-center bg-[#1a1d29]" : ""}`}
                  >
                    <div className={`font-cairo text-5xl lg:text-6xl font-black mb-2 ${i === 2 ? 'text-white' : 'text-accent'}`}>{stat.num}</div>
                    <div className={`text-sm font-bold ${i === 2 ? 'text-white/60' : 'text-muted-foreground'}`}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 lg:py-32 bg-secondary/30 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <ScrollReveal>
             <div className="text-center max-w-3xl mx-auto mb-20">
               <span className="text-accent font-bold tracking-wider mb-4 block">ما يميزنا</span>
               <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-primary mb-6">قيمنا</h2>
               <p className="text-muted-foreground text-lg">لم نبني سمعتنا على الوعود الوهمية، بل على التزامنا الصارم بهذه المبادئ الأربعة في كل تفاعل وفي كل ملف.</p>
             </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="group bg-card rounded-[2rem] border border-border/50 p-8 hover:shadow-2xl hover:shadow-black/5 hover:-translate-y-2 transition-all duration-500 h-full flex flex-col">
                  <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-8 group-hover:bg-accent group-hover:scale-110 transition-all duration-500 shadow-sm">
                    <v.icon className="w-7 h-7 text-foreground group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-changa text-xl font-bold text-foreground mb-4">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{v.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <CTAStrip title="هل أنت مستعد لبدء" highlight="رحلتك؟" buttonText="تواصل معنا الآن" />
    </div>
  );
}







