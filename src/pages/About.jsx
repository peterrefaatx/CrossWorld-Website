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
      {/* Hero */}
      <section className="relative pt-40 pb-24 lg:pt-56 lg:pb-32 overflow-hidden bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-primary leading-[1.1] mb-8">
              من نحن
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground max-w-xl leading-relaxed">
              فريق متخصص في قانون الهجرة الإسبانية، نعمل من مدريد لمساعدة العرب والمسلمين على الاستقرار في إسبانيا بشكل قانوني وآمن.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Separator */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>

      {/* Story + Stats */}
      <section className="py-24 lg:py-32 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <ScrollReveal>
              <div>
                <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-8">
                  لماذا أسسنا CrossWorld
                </h2>
                <div className="space-y-6 text-base text-muted-foreground leading-relaxed">
                  <p className="text-lg font-medium text-primary leading-relaxed">بدأت CrossWorld Spain Services من تجربة شخصية — رأينا كيف يعاني كثير من العرب والمسلمين في التعامل مع المنظومة القانونية الإسبانية المعقدة.</p>
                  <p>قررنا أن نكون الجسر الموثوق بين المجتمع العربي والنظام القانوني الإسباني — بلغتهم، بثقافتهم، وبمعرفة عميقة بالقانون الإسباني.</p>
                  <p>اليوم، ساعدنا أكثر من 200 عائلة ومحترف على تحقيق حلمهم في الإقامة القانونية بإسبانيا.</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {storyStats.map((stat, i) => (
                  <div
                    key={i}
                    className={`bg-card rounded-xl p-8 ${i === 2 ? "sm:col-span-2 text-center" : ""}`}
                  >
                    <div className="font-cairo text-5xl lg:text-6xl font-black mb-2 text-accent">{stat.num}</div>
                    <div className="text-sm font-bold text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Separator */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>

      {/* Values Section */}
      <section className="py-24 lg:py-32 bg-background">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <ScrollReveal>
             <div className="text-center max-w-3xl mx-auto mb-20">
               <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-primary mb-6">قيمنا</h2>
               <p className="text-muted-foreground text-lg">لم نبني سمعتنا على الوعود الوهمية، بل على التزامنا الصارم بهذه المبادئ الأربعة في كل تفاعل وفي كل ملف.</p>
             </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="group text-center">
                  <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent transition-all duration-300">
                      <v.icon className="w-7 h-7 text-accent group-hover:text-white transition-colors" />
                    </div>
                  </div>
                  <h3 className="font-changa text-xl font-bold text-primary mb-4">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Separator */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="border-t border-border/50"></div>
      </div>

      <CTAStrip title="هل أنت مستعد لبدء" highlight="رحلتك؟" buttonText="تواصل معنا الآن" />
    </div>
  );
}







