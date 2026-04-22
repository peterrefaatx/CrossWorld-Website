import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";

const heroStats = [
  { value: "1 سنة", label: "صلاحية الإقامة" },
  { value: "تكوين رسمي", label: "شرط أساسي" },
  { value: "2 سنة", label: "حد أدنى للتواجد" },
  { value: "30 ساعة", label: "حد أقصى للعمل" },
];

const quickFacts = [
  { label: "صلاحية الإقامة", value: "سنة واحدة" },
  { label: "التجديد", value: "سنة إضافية" },
  { label: "مدة التواجد المطلوبة", value: "24 شهراً داخل إسبانيا" },
  { label: "العمل", value: "مسموح (30 ساعة أسبوعياً كحد أقصى)" },
  { label: "وقت المعالجة", value: "3 أشهر" },
  { label: "مكان التقديم", value: "داخل إسبانيا فقط" },
];

const steps = [
  { title: "جمع الوثائق", desc: "جواز سفر – سجل جنائي – إثبات الإقامة لعامين" },
  { title: "إثبات التسجيل في التكوين", desc: "التزام أو تسجيل في تكوين رسمي معترف به" },
  { title: "تقديم الطلب", desc: "في مكتب الأجانب أو عبر البريد المسجل" },
  { title: "موعد المقابلة", desc: "للتحقق من الوثائق (إذا لزم الأمر)" },
  { title: "انتظار القرار", desc: "خلال 3 أشهر (الصمت يُعتبر رفضاً)" },
  { title: "التسجيل في التكوين", desc: "خلال 3 أشهر من الموافقة وإرسال الإثبات" },
];

const faqs = [
  { q: "هل يمكنني العمل أثناء الدراسة؟", a: "نعم، يُسمح بالعمل بحد أقصى 30 ساعة أسبوعياً أثناء التكوين." },
  { q: "ما هي أنواع التكوين المقبولة؟", a: "البكالوريا، التكوين المهني، شهادات المهنية من المستوى 1-3، تعليم أساسي للبالغين." },
  { q: "هل يمكن التحويل لإقامة عمل؟", a: "نعم، بعد عام يمكن التحويل إلى إقامة عمل أو sociolaboral إذا توفر عقد عمل." },
  { q: "ماذا يحدث إذا أنهيت التكوين مبكراً؟", a: "يجب إثبات البحث عن عمل للحفاظ على الإقامة." },
];

const tocItems = [
  { id: "what-is", label: "ما هي الإقامة الاجتماعية التكوينية؟" },
  { id: "benefits", label: "المميزات" },
  { id: "facts", label: "نظرة سريعة" },
  { id: "eligibility", label: "شروط الأهلية" },
  { id: "checklist", label: "خطوات التقديم" },
  { id: "after", label: "التجديد والانتقال" },
  { id: "notes", label: "ملاحظات مهمة" },
  { id: "faq", label: "الأسئلة الشائعة" },
];

// Memoized sidebar component
const Sidebar = memo(() => (
  <aside className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block">
    {/* CTA Card */}
    <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />
      <h3 className="font-changa text-base font-bold text-white mb-3 pb-3 border-b border-white/10">احجز استشارتك</h3>
      <p className="text-sm text-white/60 leading-relaxed mb-5">فريقنا جاهز لمراجعة ملفك وتحديد فرص نجاحك مجاناً.</p>
      <Link to="/contact" className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">
        استشارة مجانية ←
      </Link>
      <a href="https://wa.me/34604811874" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">
        واتساب مباشر
      </a>
    </div>

    {/* TOC */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className="font-changa text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">محتويات الصفحة</h3>
      <ul className="space-y-1">
        {tocItems.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="flex items-center gap-2.5 px-3 py-2 text-xs text-white/60 hover:text-accent hover:bg-accent/5 rounded-lg transition">
              <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>

    {/* Contact Mini */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className="font-changa text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">تواصل معنا</h3>
      <div className="space-y-3">
        <div>
          <div className="text-[9px] font-bold uppercase text-accent mb-1">Whatsapp</div>
          <div className="text-sm lg:text-base font-cairo font-medium text-white text-right" dir="ltr">+34 604 811 874</div>
        </div>
        <div>
          <div className="text-[9px] font-bold uppercase text-accent mb-1">Email</div>
          <div className="text-[11px] font-semibold text-white text-right" dir="ltr">Info.crossworldspain@gmail.com</div>
        </div>
      </div>
    </div>
  </aside>
));

Sidebar.displayName = 'Sidebar';

function ArraigoSocioformativo() {
  useEffect(() => {
    document.title = "CrossWorld | Arraigo Socioformativo";
  }, []);

  // Memoize the quick facts table to prevent re-renders
  const quickFactsTable = useMemo(() => (
    <div className="rounded-2xl border border-white/10 overflow-hidden">
      {quickFacts.map((f, i) => (
        <div key={i} className={`flex ${i < quickFacts.length - 1 ? "border-b border-white/10" : ""}`}>
          <div className="w-1/3 p-4 bg-card/80 backdrop-blur-sm text-white text-sm font-semibold">{f.label}</div>
          <div className="flex-1 p-4 text-sm text-white/70">{f.value}</div>
        </div>
      ))}
    </div>
  ), []);
  return (
    <div dir="rtl" className="bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden bg-background h-screen flex items-center">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-card/30 pointer-events-none" />
        <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute right-[-10%] bottom-[-10%] w-[300px] h-[300px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Grid Pattern Background */}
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
          >
            <motion.h1 
              className="font-changa text-5xl sm:text-6xl lg:text-6xl xl:text-7xl font-extrabold text-white leading-[1.1] mb-6 drop-shadow-lg text-center lg:text-right"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              إقامة <br />
              <span className="text-accent">Arraigo Socioformativo</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl lg:text-xl text-white/80 max-w-2xl leading-relaxed mb-8 font-light text-center lg:text-right mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              دليل شامل ومحدّث لعام 2026 — الشروط الجديدة، التكوين المطلوب، وكيف تحصل على إقامة قانونية من داخل إسبانيا.
            </motion.p>
            
            <motion.div 
              className="flex flex-col lg:grid lg:grid-cols-4 gap-6 lg:gap-12 mt-8 pt-6 border-t border-white/20"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {heroStats.map((s, i) => (
                <motion.div 
                  key={i}
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.5 + i * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div 
                    className="font-tajawal text-2xl lg:text-3xl font-bold text-accent drop-shadow-[0_0_20px_rgba(234,88,12,0.6)] mb-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                  >
                    {s.value}
                  </motion.div>
                  <div className="text-xs lg:text-sm font-tajawal font-medium text-white leading-tight">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-card/30 via-card to-background/80 relative overflow-hidden">
        {/* Smooth ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-background/20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
            {/* Content */}
            <div className="min-w-0 space-y-12">
              {/* What is Arraigo Socioformativo */}
              <ScrollReveal>
                <div id="what-is">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    ما هي <span className="text-accent">الإقامة الاجتماعية التكوينية</span>؟
                  </h2>
                  <div className="space-y-4 text-[15px] text-white/70 leading-relaxed">
                    <p>
                      الإقامة الاجتماعية التكوينية هي تصريح إقامة مؤقت بسبب ظروف استثنائية في إسبانيا، يُمنح للأجانب الذين عاشوا في البلاد بشكل غير منتظم لمدة عامين على الأقل، ويُقررون الالتحاق بتكوين رسمي معترف به.
                    </p>
                    <p>
                      يسمح هذا التصريح بالإقامة لمدة عام (قابل للتجديد)، والعمل بـ30 ساعة أسبوعياً كحد أقصى أثناء الدراسة. تم إدخاله رسمياً في مايو 2025 كجزء من إصلاح قوانين الهجرة.
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Benefits */}
              <ScrollReveal>
                <div id="benefits">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">المميزات</h2>
                  <div className="bg-card/50 backdrop-blur-sm rounded-xl p-5 border border-white/10">
                    <h3 className="font-changa text-base font-bold text-white mb-3">تشمل المزايا:</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إقامة قانونية في إسبانيا</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>تصريح عمل جزئي (30 ساعة أسبوعياً)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>فرصة للتكوين والتطوير المهني</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إمكانية التجديد والتحويل لإقامة عمل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>فرصة لتسوية الوضع بدون مغادرة إسبانيا</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </ScrollReveal>

              {/* Alert */}
              <div className="bg-accent/10 border border-accent/30 border-r-4 border-r-accent rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-bold uppercase text-accent">تنبيه قانوني — 2026</span>
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  يجب الالتحاق بتكوين رسمي معترف به والتسجيل خلال 3 أشهر من الموافقة، وإلا قد يتم إلغاء التصريح.
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    نظرة سريعة — <span className="text-accent">2026</span>
                  </h2>
                  {quickFactsTable}
                </div>
              </ScrollReveal>

              {/* Eligibility */}
              <ScrollReveal>
                <div id="eligibility">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    شروط الأهلية — <span className="text-accent">تحديث 2026</span>
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">1. الشروط العامة</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>عدم كون المتقدم مواطناً في الاتحاد الأوروبي</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات الإقامة المستمرة لمدة 24 شهراً</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>عدم مغادرة البلاد لأكثر من 90 يوماً</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 border-t-4 border-t-white/30">
                      <h3 className="font-changa text-base font-bold text-white mb-3">2. التكوين المطلوب</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>البكالوريا أو التكوين المهني</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>شهادات المهنية (المستوى 1، 2، أو 3)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>تعليم أساسي للبالغين</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent md:col-span-2">
                      <h3 className="font-changa text-base font-bold text-white mb-3">3. السجل الجنائي</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>خلو السجل الجنائي في إسبانيا وبلدان الإقامة السابقة</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>عدم وجود حظر دخول إلى إسبانيا أو أوروبا</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Steps */}
              <ScrollReveal>
                <div id="checklist">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">خطوات التقديم</h2>
                  <div className="space-y-4">
                    {steps.map((step, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <div>
                          <strong className="text-white text-[15px] block mb-1">{step.title}</strong>
                          <span className="text-sm text-white/70 leading-relaxed">{step.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* After Getting Residency */}
              <ScrollReveal>
                <div id="after">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    التجديد و<span className="text-accent">الانتقال</span>
                  </h2>
                  <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                    <h3 className="font-changa text-base font-bold text-white mb-4">بعد سنة:</h3>
                    <ul className="space-y-3 text-sm text-white/70">
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>يتجدد لمدة عام إضافي إذا تم التقدم في التكوين</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>يمكن التحويل إلى إقامة عمل أو sociolaboral إذا توفر عقد عمل</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>إذا انتهى التكوين مبكراً، يجب إثبات البحث عن عمل</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </ScrollReveal>

              {/* Important Notes */}
              <ScrollReveal>
                <div id="notes">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">ملاحظات مهمة</h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">لا يمكن التقديم من خارج إسبانيا</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">يجب التسجيل في التكوين خلال 3 أشهر من الموافقة</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">الصمت الإداري لمدة 3 أشهر يُعتبر رفضاً</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">العمل محدود بـ30 ساعة أسبوعياً كحد أقصى</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* FAQ */}
              <ScrollReveal>
                <div id="faq">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">الأسئلة الشائعة</h2>
                  <div className="space-y-0">
                    {faqs.map((f, i) => (
                      <div key={i} className="border-b border-white/10 py-5">
                        <div className="flex items-start gap-3 mb-2">
                          <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                          <h3 className="font-changa text-base font-bold text-white">{f.q}</h3>
                        </div>
                        <p className="text-sm text-white/70 leading-relaxed pr-10">{f.a}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>

            <Sidebar />
          </div>
        </div>
      </section>

      <CTAStrip title="جاهز للبدء؟ نحن هنا" highlight="لمساعدتك" />
    </div>
  );
}

export default memo(ArraigoSocioformativo);
