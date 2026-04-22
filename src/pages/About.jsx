import { motion } from "framer-motion";
import { memo, useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import { CheckCircle, Shield, Users, Clock } from "lucide-react";

const storyStats = [
  { num: "50+", label: "ملف تم معالجته بنجاح" },
  { num: "3 سنوات", label: "خبرة في الهجرة الإسبانية" },
  { num: "98%", label: "نسبة نجاح الملفات" },
];

const services = [
  { 
    title: "الإرشاد حول إجراءات الهجرة والإقامة", 
    desc: "معلومات دقيقة تساعدكم على فهم الخيارات المتاحة." 
  },
  { 
    title: "شراء أو تأجير العقارات", 
    desc: "دعمكم في البحث عن المكان المناسب والتواصل مع الأطراف المعنية." 
  },
  { 
    title: "التعاون مع مكاتب الترجمة والمحامين وال Gestores", 
    desc: "نوفر لكم المحامي أو Gestor المناسب لكل حالة، ونتابع معكم كل الإجراءات القانونية والإدارية." 
  },
  { 
    title: "الخدمات العامة للمهاجرين", 
    desc: "التوجيه والدعم في جميع الأمور مثل تسجيل الشركات، التقديم على الإقامة، تعديل الوضع، الجنسية، الدراسة، الإقامة للرحل الرقميين، وتجديد الإقامات." 
  },
  { 
    title: "تنسيق الوصول إلى الخبراء", 
    desc: "نوفر إمكانية التواصل مع المتخصصين المؤهلين لإنهاء جميع الإجراءات." 
  },
  { 
    title: "حلول متخصصة وشاملة", 
    desc: "متابعة جميع الإجراءات خطوة بخطوة لتسهيل حياتكم في إسبانيا." 
  },
];

const values = [
  { title: "الشفافية الكاملة", desc: "نخبرك بكل شيء — الإيجابيات والسلبيات — قبل أن تتخذ أي قرار." },
  { title: "الأمانة المهنية", desc: "لا نقبل ملفات لا نؤمن بنجاحها — مصلحتك فوق كل اعتبار." },
  { title: "الدعم الشخصي", desc: "لست مجرد ملف — لديك مستشار شخصي يتابع حالتك من البداية للنهاية." },
  { title: "الالتزام بالمواعيد", desc: "نعرف أن الوقت حاسم في ملفات الهجرة — نلتزم بكل موعد ونحترم وقتك." },
];

// Memoized components for better performance
const HeroSection = memo(() => (
  <section className="relative pt-40 pb-24 lg:pt-48 lg:pb-32 overflow-hidden bg-background min-h-screen flex items-center">
    {/* Background Image with Overlay */}
    <div className="absolute inset-0 z-0">
      {/* Solid color placeholder - instant load */}
      <div className="absolute inset-0 bg-[#0a1929]" />
      
      {/* Spain flag background image */}
      <img
        src="/images/Spainflag.jpg"
        alt="Spain Flag"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        decoding="async"
        fetchpriority="high"
      />
      
      <div className="absolute inset-0 bg-background/75" />
      <div className="absolute inset-0 bg-radial-glow opacity-80" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />
    </div>
    
    {/* Subtle ambient glows */}
    <div className="absolute left-[-5%] top-[15%] w-[400px] h-[400px] bg-accent/8 rounded-full blur-[100px] pointer-events-none z-[1]" />
    <div className="absolute right-[-5%] bottom-[10%] w-[350px] h-[350px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none z-[1]" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-4xl mx-auto text-center"
      >
        <motion.h1 
          className="font-changa text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white leading-[1.1] mb-8 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        >
          نحن <motion.span 
            className="text-white font-['Josefin_Sans'] text-5xl sm:text-6xl lg:text-7xl xl:text-8xl drop-shadow-none mr-1"
            animate={{ 
              color: ["#FFFFFF", "#F5F5F5", "#FFFFFF"]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >Cross</motion.span><motion.span 
            className="text-accent font-['Josefin_Sans'] text-5xl sm:text-6xl lg:text-7xl xl:text-8xl drop-shadow-none mr-4"
            animate={{ 
              color: ["#EA580C", "#F97316", "#EA580C"]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >World</motion.span>
        </motion.h1>
        
        <motion.div 
          className="space-y-5 text-base lg:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <p className="text-white/90">
            بدأت CrossWorld من عدة تجارب شخصية، رأينا كيف يعاني كثير من المهاجرين في التعامل مع المنظومة القانونية الإسبانية المعقدة.
          </p>
          <p className="text-white/75">
            قررنا أن نكون الجسر الموثوق بين المهاجرين والنظام القانوني الإسباني بلغتهم، بثقافتهم، وبمعرفة عميقة بالقانون الإسباني.
          </p>
          <p className="text-white/75">
            اليوم، ساعدنا أكثر من 50 عائلة ومحترف على تحقيق حلمهم في الإقامة القانونية بإسبانيا.
          </p>
        </motion.div>
        
        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="grid grid-cols-3 gap-4 sm:gap-8 max-w-3xl mx-auto"
        >
          {storyStats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
              className="text-center group"
            >
              <div className="font-cairo text-4xl lg:text-5xl font-black text-accent mb-2 transition-transform duration-300 group-hover:scale-110">
                {stat.num.includes("سنوات") ? (
                  <>
                    <span className="inline-block">{stat.num.split(" ")[0]}</span>
                    <span className="inline-block text-xl lg:text-2xl font-normal opacity-80"> سنوات</span>
                  </>
                ) : (
                  <span className="inline-block">{stat.num}</span>
                )}
              </div>
              <div className="text-sm font-bold text-white/60 transition-colors duration-300 group-hover:text-white">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  </section>
));

HeroSection.displayName = 'HeroSection';

const ServicesSection = memo(() => (
  <section className="py-24 lg:py-32 bg-gradient-to-b from-background/80 via-card/50 to-card relative overflow-hidden">
    {/* Subtle ambient lighting */}
    <div className="absolute inset-0 bg-gradient-to-tr from-accent/3 via-transparent to-transparent pointer-events-none" />
    
    <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
      <ScrollReveal>
         <div className="text-center max-w-3xl mx-auto mb-20">
           <h2 className="font-changa text-4xl lg:text-5xl font-extrabold text-white mb-6 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
             خدماتنا
           </h2>
           <p className="text-white/70 text-lg">
             نقدم مجموعة شاملة من الخدمات لتسهيل رحلتكم في إسبانيا
           </p>
         </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service, i) => (
          <ScrollReveal key={i} delay={i * 0.1}>
            <div className="group h-full glass-card p-6 rounded-2xl luxury-border transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.3)] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="flex items-start gap-3 mb-3">
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
                <h3 className="font-changa text-lg font-bold text-white relative z-10 group-hover:text-accent transition-colors duration-300">
                  {service.title}
                </h3>
              </div>
              <p className="text-sm text-white/70 leading-relaxed relative z-10 pr-8">
                {service.desc}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Mission Card */}
      <ScrollReveal delay={0.3}>
        <div className="glass-card p-8 lg:p-10 rounded-2xl luxury-border mt-12">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <h2 className="font-changa text-3xl lg:text-4xl font-extrabold bg-gradient-to-r from-accent via-orange-600 to-accent bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] flex-shrink-0">
              هدفنا
            </h2>
            <p className="text-base lg:text-lg text-white/80 leading-relaxed text-center lg:text-right">
              أن نجعل رحلتكم في إسبانيا أكثر سهولة، أماناً، ونظاماً من لحظة الوصول حتى تحقيق الاستقرار الكامل.
            </p>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
));

ServicesSection.displayName = 'ServicesSection';

const ValuesSection = memo(() => (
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
));

ValuesSection.displayName = 'ValuesSection';

function About() {
  useEffect(() => {
    document.title = "CrossWorld | About Us";
  }, []);

  return (
    <div dir="rtl" className="bg-background">
      <HeroSection />
      <ServicesSection />
      <ValuesSection />
    </div>
  );
}

export default memo(About);







