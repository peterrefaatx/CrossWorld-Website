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
    <div dir="rtl" className="bg-background">
      {/* Hero Section */}
      <section className="relative pt-40 pb-24 lg:pt-56 lg:pb-32 overflow-hidden bg-background">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-card/30 pointer-events-none" />
        <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute right-[-10%] bottom-[-10%] w-[300px] h-[300px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Hexagonal Pattern Background */}
        <div className="absolute inset-0 opacity-[0.02]">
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
            <h1 className="font-changa text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-8">
              نحن <span className="text-accent">CrossWorld</span>
            </h1>
            <p className="text-lg lg:text-xl text-white/80 max-w-xl leading-relaxed">
              نعمل مع نخبة من المختصين في قانون الهجرة الإسبانية من إسبانيا لمساعدة المهاجرين على الإستقرار في إسبانيا بشكل قانوني وآمن.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story + Stats Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-card/30 via-card to-background/80 relative overflow-hidden">
        {/* Smooth ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-background/20 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <ScrollReveal>
              <div>
                <h2 className="font-changa text-4xl lg:text-5xl font-bold text-white mb-8">
                  لماذا تأسست <span className="text-accent">CrossWorld</span>؟
                </h2>
                <div className="space-y-6 text-base leading-relaxed">
                  <p className="text-lg font-medium text-white/90 leading-relaxed">
                    بدأت CrossWorld Spain Services من عدة تجارب شخصية، رأينا كيف يعاني كثير من المهاجرين في التعامل مع المنظومة القانونية الإسبانية المعقدة.
                  </p>
                  <p className="text-white/70">
                    قررنا أن نكون الجسر الموثوق بين المهاجرين والنظام القانوني الإسباني — بلغتهم، بثقافتهم، وبمعرفة عميقة بالقانون الإسباني.
                  </p>
                  <p className="text-white/70">
                    اليوم، ساعدنا أكثر من 50 عائلة ومحترف على تحقيق حلمهم في الإقامة القانونية بإسبانيا.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-0 sm:divide-x sm:divide-x-reverse sm:divide-white/10">
                {storyStats.map((stat, i) => (
                  <div key={i} className="group relative flex flex-col items-center sm:px-6 lg:px-8 min-w-[120px]">
                    <div className="relative text-center">
                      <div className="font-cairo text-5xl lg:text-6xl font-black text-accent relative z-10 transition-all duration-300 group-hover:scale-110 drop-shadow-[0_0_15px_rgba(234,88,12,0.5)]">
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
                    <div className="text-sm font-bold text-white/70 text-center max-w-[100px] mt-3 transition-colors duration-300 group-hover:text-white">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-background/80 via-background to-background/95 relative overflow-hidden">
        {/* Subtle ambient lighting */}
        <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <ScrollReveal>
             <div className="text-center max-w-3xl mx-auto mb-20">
               <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-white mb-6">
                 قيمنا
               </h2>
               <p className="text-white/70 text-lg">
                 لم نبني سمعتنا على الوعود الوهمية، بل على التزامنا الصارم بهذه المبادئ الأربعة في كل تفاعل وفي كل ملف.
               </p>
             </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="group text-center h-full glass-card p-8 rounded-3xl luxury-border transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="flex justify-center mb-6 relative z-10">
                    <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white group-hover:shadow-[0_0_25px_rgba(234,88,12,0.6)] transition-all duration-500 group-hover:scale-110">
                      <v.icon className="w-8 h-8" />
                    </div>
                  </div>
                  
                  <h3 className="font-changa text-2xl font-bold text-white mb-4 relative z-10 group-hover:text-accent transition-colors duration-300">
                    {v.title}
                  </h3>
                  <p className="text-base text-white/70 leading-relaxed relative z-10">
                    {v.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}







