import { motion } from "framer-motion";
import ScrollReveal from "../components/ui/ScrollReveal";
import { CheckCircle, Shield, Users, Clock } from "lucide-react";

const storyStats = [
  { num: "50+", label: "ملف تم معالجته بنجاح" },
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
    <div dir="rtl" className="bg-[#032c48]">
      {/* Hero */}
      <section className="relative pt-40 pb-24 lg:pt-56 lg:pb-32 overflow-hidden bg-[#032c48] border-b-[3px] border-accent">
        {/* Hexagonal Pattern Background */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hexagons" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
                <polygon points="30,2 52,15 52,37 30,50 8,37 8,15" fill="none" stroke="currentColor" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hexagons)" className="text-white"/>
          </svg>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-primary leading-[1.1] mb-8">
              نحن CrossWorld
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground max-w-xl leading-relaxed">
              نعمل مع نخبة من المختصين في قانون الهجرة الإسبانية من إسبانيا لمساعدة المهاجرين على الإستقرار في إسبانيا بشكل قانوني وآمن.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story + Stats */}
      <section className="py-24 lg:py-32 bg-[#04365a]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <ScrollReveal>
              <div>
                <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-8">
                  لماذا تأسست CrossWorld؟
                </h2>
                <div className="space-y-6 text-base text-muted-foreground leading-relaxed">
                  <p className="text-lg font-medium text-primary leading-relaxed">بدأت CrossWorld Spain Services من عدة تجارب شخصية، رأينا كيف يعاني كثير من المهاجرين في التعامل مع المنظومة القانونية الإسبانية المعقدة.</p>
                  <p>قررنا أن نكون الجسر الموثوق بين المهاجرين والنظام القانوني الإسباني — بلغتهم، بثقافتهم، وبمعرفة عميقة بالقانون الإسباني.</p>
                  <p>اليوم، ساعدنا أكثر من 50 عائلة ومحترف على تحقيق حلمهم في الإقامة القانونية بإسبانيا.</p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-0 sm:divide-x sm:divide-x-reverse sm:divide-border">
                {storyStats.map((stat, i) => (
                  <div key={i} className="group relative flex flex-col items-center sm:px-6 lg:px-8 min-w-[120px]">
                    <div className="relative text-center">
                      <div className="font-cairo text-5xl lg:text-6xl font-black text-accent relative z-10 transition-all duration-300 group-hover:text-primary group-hover:scale-110">
                        {stat.num.includes("سنوات") ? (
                          <>
                            <span className="inline-block">{stat.num.split(" ")[0]}</span>
                            <span className="inline-block text-2xl lg:text-3xl font-normal opacity-80"> سنوات</span>
                          </>
                        ) : (
                          <span className="inline-block">{stat.num}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-sm font-bold text-muted-foreground text-center max-w-[100px] mt-3 transition-colors duration-300 group-hover:text-primary">{stat.label}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 lg:py-32 bg-[#05406c]">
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
    </div>
  );
}







