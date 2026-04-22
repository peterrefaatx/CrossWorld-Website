import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";

const heroStats = [
  { value: "1 سنة", label: "صلاحية الإقامة" },
  { value: "إقامة سابقة", label: "شرط أساسي" },
  { value: "12 شهر", label: "حد أدنى بعد انتهاء الإقامة" },
  { value: "داخل إسبانيا", label: "مكان التقديم" },
];

const quickFacts = [
  { label: "صلاحية الإقامة", value: "سنة واحدة" },
  { label: "التجديد", value: "عامين إضافيين" },
  { label: "مدة التواجد المطلوبة", value: "12 شهراً بعد انتهاء الإقامة السابقة" },
  { label: "العمل", value: "مسموح (حسب المسار)" },
  { label: "وقت المعالجة", value: "3 أشهر" },
  { label: "مكان التقديم", value: "داخل إسبانيا فقط" },
];

const steps = [
  { title: "جمع الوثائق", desc: "جواز سفر – سجل جنائي – إثبات الإقامة السابقة والحالية" },
  { title: "اختيار المسار", desc: "اندماج اجتماعي، عقد عمل، أو تكوين مهني" },
  { title: "إعداد الملف", desc: "تقرير الاندماج أو عقد العمل أو تسجيل التكوين" },
  { title: "تقديم الطلب", desc: "في مكتب الهجرة المختص أو عبر البريد" },
  { title: "دفع الرسوم", desc: "حوالي 37 يورو وتقديم بصمات إذا طُلب" },
  { title: "انتظار القرار", desc: "خلال 3 أشهر (الصمت = رفض)" },
  { title: "التسجيل في الضمان الاجتماعي", desc: "خلال شهر من الموافقة" },
];

const faqs = [
  { q: "هل يمكنني التقديم إذا انتهت إقامتي منذ سنوات؟", a: "نعم، طالما مر عام واحد على الأقل بعد انتهاء الإقامة السابقة." },
  { q: "ما هي أنواع الإقامة السابقة المقبولة؟", a: "أي نوع من الإقامة القانونية السابقة في إسبانيا (دراسة، عمل، إقامة مؤقتة، إلخ)." },
  { q: "هل يمكن التقديم بدون عقد عمل؟", a: "نعم، يمكن التقديم عبر مسار الاندماج الاجتماعي أو التكوين المهني." },
  { q: "هل يمكن إضافة الأسرة؟", a: "نعم، بعد عام من الإقامة المستمرة يمكن لم شمل العائلة." },
];

const tocItems = [
  { id: "what-is", label: "ما هي الإقامة بسبب الفرصة الثانية؟" },
  { id: "benefits", label: "المميزات" },
  { id: "facts", label: "نظرة سريعة" },
  { id: "eligibility", label: "شروط الأهلية" },
  { id: "paths", label: "المسارات المتاحة" },
  { id: "checklist", label: "خطوات التقديم" },
  { id: "after", label: "التجديد والمزايا" },
  { id: "notes", label: "ملاحظات مهمة" },
  { id: "faq", label: "الأسئلة الشائعة" },
];

export default function ArraigoSegundaOportunidad() {
  useEffect(() => {
    document.title = "CrossWorld | Arraigo Segunda Oportunidad";
  }, []);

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
              <span className="text-accent">Arraigo Segunda Oportunidad</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl lg:text-xl text-white/80 max-w-2xl leading-relaxed mb-8 font-light text-center lg:text-right mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              دليل شامل ومحدّث لعام 2026 — فرصة لمن فقدوا إقامتهم السابقة للحصول على إقامة جديدة من داخل إسبانيا.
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
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
            {/* Content */}
            <div className="min-w-0 space-y-12">
              {/* What is Arraigo Segunda Oportunidad */}
              <ScrollReveal>
                <div id="what-is">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    ما هي <span className="text-accent">الإقامة بسبب الفرصة الثانية</span>؟
                  </h2>
                  <div className="space-y-4 text-[15px] text-white/70 leading-relaxed">
                    <p>
                      الإقامة بسبب الفرصة الثانية هي تصريح إقامة مؤقت للأجانب الذين كانت لديهم إقامة سابقة في إسبانيا وفقدوها، ويعيشون بشكل غير منتظم لمدة عام على الأقل بعد انتهاء الإقامة السابقة.
                    </p>
                    <p>
                      يُمنح لمن يثبتون اندماجاً اجتماعياً أو يحصلون على عرض عمل، ويسمح بالإقامة والعمل لمدة عام (قابل للتجديد). تم إدخاله ضمن إصلاحات الهجرة 2025 لإعطاء فرصة ثانية لمن كانوا مقيمين سابقاً.
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Benefits */}
              <ScrollReveal>
                <div id="benefits">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">المميزات</h2>
                  <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-xl p-5">
                    <h3 className="font-changa text-base font-bold text-white mb-3">تشمل المزايا:</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إقامة قانونية في إسبانيا</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>تصريح عمل (حسب المسار المختار)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>فرصة ثانية لمن فقدوا إقامتهم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إمكانية التجديد لعامين إضافيين</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>مسار نحو الإقامة طويلة الأمد والجنسية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إمكانية لم شمل العائلة بعد عام</span>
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
                <p className="text-sm text-white/70 leading-relaxed">
                  يجب إثبات الإقامة السابقة بوثائق رسمية (بطاقة NIE، قرارات إقامة سابقة). الصمت الإداري لمدة 3 أشهر يُعتبر رفضاً صريحاً.
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    نظرة سريعة — <span className="text-accent">2026</span>
                  </h2>
                  <div className="rounded-2xl border border-white/10 overflow-hidden">
                    {quickFacts.map((f, i) => (
                      <div key={i} className={`flex ${i < quickFacts.length - 1 ? "border-b border-white/10" : ""}`}>
                        <div className="w-1/3 p-4 bg-card/80 backdrop-blur-sm text-white text-sm font-semibold">{f.label}</div>
                        <div className="flex-1 p-4 text-sm text-white/70">{f.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Eligibility */}
              <ScrollReveal>
                <div id="eligibility">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    شروط الأهلية — <span className="text-accent">تحديث 2026</span>
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">1. الإقامة السابقة</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>كان لدى المتقدم إقامة قانونية سابقة في إسبانيا</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>أي نوع من الإقامة (دراسة، عمل، مؤقتة، إلخ)</span>
                        </li>
                      </ul>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-white/30">
                      <h3 className="font-changa text-base font-bold text-white mb-3">2. الإقامة الحالية</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>12 شهراً على الأقل بعد انتهاء الإقامة السابقة</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات التواجد المستمر (تقارير، فواتير)</span>
                        </li>
                      </ul>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent md:col-span-2">
                      <h3 className="font-changa text-base font-bold text-white mb-3">3. السجل الجنائي</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>خلو السجل الجنائي في إسبانيا وبلدان الإقامة السابقة</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>عدم وجود حظر دخول إلى إسبانيا أو الفضاء شينغن</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Available Paths */}
              <ScrollReveal>
                <div id="paths">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    المسارات <span className="text-accent">المتاحة</span>
                  </h2>
                  <div className="space-y-4">
                    <div className="border border-white/10 rounded-2xl p-6 border-r-4 border-r-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">1. مسار الاندماج الاجتماعي</h3>
                      <p className="text-sm text-white/70 leading-relaxed">
                        تقرير من الكثير البلدي يثبت الروابط العائلية، العمل التطوعي، أو الاندماج الاجتماعي.
                      </p>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-r-4 border-r-primary">
                      <h3 className="font-changa text-base font-bold text-white mb-3">2. مسار العمل</h3>
                      <p className="text-sm text-white/70 leading-relaxed">
                        عقد عمل بأجر لا يقل عن الحد الأدنى للساعة (7.82 يورو/ساعة في 2026).
                      </p>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-r-4 border-r-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">3. مسار التكوين</h3>
                      <p className="text-sm text-white/70 leading-relaxed">
                        التسجيل في تكوين مهني معترف به مع إمكانية عمل 30 ساعة أسبوعياً.
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Steps */}
              <ScrollReveal>
                <div id="checklist">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">خطوات التقديم</h2>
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
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    التجديد و<span className="text-accent">المزايا</span>
                  </h2>
                  <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-6 border border-white/10">
                    <h3 className="font-changa text-base font-bold text-white mb-4">بعد الحصول على الإقامة:</h3>
                    <ul className="space-y-3 text-sm text-white/70">
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>يتجدد لمدة عامين إضافيين إذا استمرت شروط العمل أو الاندماج</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>بعد عامين، يمكن التقدم لإقامة طويلة الأمد أو الجنسية</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-xl lg:text-2xl flex-shrink-0">✓</span>
                        <span>يسمح للعائلة بالانضمام بعد عام من الإقامة المستمرة</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </ScrollReveal>

              {/* Important Notes */}
              <ScrollReveal>
                <div id="notes">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">ملاحظات مهمة</h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">لا يمكن التقديم من خارج إسبانيا</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">يجب إثبات الإقامة السابقة بوثائق رسمية</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">الصمت الإداري لمدة 3 أشهر = رفض صريح</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">يجب التسجيل في الضمان الاجتماعي خلال شهر من الموافقة</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* FAQ */}
              <ScrollReveal>
                <div id="faq">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">الأسئلة الشائعة</h2>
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

            {/* Sidebar */}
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
                    <div className="text-xs font-semibold text-white text-right" dir="ltr">+34 604 811 874</div>
                  </div>
                  <div>
                    <div className="text-[9px] font-bold uppercase text-accent mb-1">Email</div>
                    <div className="text-[11px] font-semibold text-white text-right" dir="ltr">Info.crossworldspain@gmail.com</div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <CTAStrip title="جاهز للبدء؟ نحن هنا" highlight="لمساعدتك" />
    </div>
  );
}
