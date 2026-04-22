import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { ArrowLeft, AlertTriangle, Clock } from "lucide-react";

const heroStats = [
  { value: "استثنائي", label: "برنامج مؤقت" },
  { value: "بدون عقد", label: "في بعض الحالات" },
  { value: "داخل إسبانيا", label: "مكان التقديم" },
  { value: "فرصة محدودة", label: "قد لا تتكرر" },
];

const quickFacts = [
  { label: "صلاحية الإقامة", value: "سنة واحدة (متوقعة)" },
  { label: "التجديد", value: "تحويل إلى إقامة عمل أو Arraigo" },
  { label: "الحد الأدنى للإقامة", value: "غير محدد (متوقع تخفيفه)" },
  { label: "عقد العمل", value: "قد لا يكون إلزاميًا" },
  { label: "وقت المعالجة", value: "سريع نسبيًا" },
  { label: "مكان التقديم", value: "داخل إسبانيا" },
];

const targetGroups = [
  "المقيمين في إسبانيا بدون أوراق",
  "من لديهم إثبات تواجد لفترة معينة",
  "العمال غير المسجلين",
  "العائلات المستقرة داخل إسبانيا",
  "من لديهم روابط اجتماعية داخل المجتمع",
];

const steps = [
  { title: "متابعة الإعلان الرسمي", desc: "التأكد من صدور القرار في الجريدة الرسمية" },
  { title: "جمع المستندات", desc: "إثبات التواجد + سجل جنائي + أي مستند داعم" },
  { title: "تجهيز الملف", desc: "بشكل قانوني كامل" },
  { title: "تقديم الطلب", desc: "في مكتب الهجرة داخل إسبانيا" },
  { title: "انتظار القرار", desc: "عادة يكون أسرع من البرامج العادية" },
  { title: "الحصول على الإقامة", desc: "واستخراج بطاقة TIE" },
];

const faqs = [
  { q: "هل التسوية الاستثنائية متاحة الآن؟", a: "لا، لم يتم الإعلان الرسمي عنها حتى الآن." },
  { q: "هل تحتاج عقد عمل؟", a: "ليس بالضرورة، حسب شروط القرار النهائي." },
  { q: "هل يمكن التقديم من خارج إسبانيا؟", a: "لا، التقديم يكون من داخل إسبانيا فقط." },
  { q: "هل هي فرصة مضمونة؟", a: "لا، هي فرصة محتملة وليست مضمونة." },
];

const tocItems = [
  { id: "what-is", label: "ما هي التسوية الاستثنائية؟" },
  { id: "benefits", label: "المميزات" },
  { id: "facts", label: "نظرة سريعة" },
  { id: "target", label: "الفئات المستفيدة" },
  { id: "requirements", label: "الشروط المتوقعة" },
  { id: "checklist", label: "خطوات التقديم" },
  { id: "after", label: "بعد الحصول على الإقامة" },
  { id: "notes", label: "ملاحظات مهمة" },
  { id: "faq", label: "الأسئلة الشائعة" },
];

export default function RegularizacionExcepcional() {
  useEffect(() => {
    document.title = "CrossWorld | Regularización Excepcional";
  }, []);

  return (
    <div dir="rtl" className="bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-32 lg:pt-48 lg:pb-40 overflow-hidden bg-background h-screen flex items-center">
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
              className="font-changa text-5xl sm:text-6xl lg:text-6xl xl:text-7xl font-extrabold text-white leading-[1.1] mb-8 drop-shadow-lg text-center lg:text-right"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              التسوية الاستثنائية <br />
              <span className="text-accent">Regularización Excepcional</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl lg:text-xl text-white/80 max-w-3xl leading-relaxed mb-12 font-light text-center lg:text-right mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              
            </motion.p>
            
            <motion.div 
              className="flex flex-col lg:grid lg:grid-cols-4 gap-8 lg:gap-12 mt-12 pt-8 border-t border-white/20"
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
              {/* What is */}
              <ScrollReveal>
                <div id="what-is">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    ما هي <span className="text-accent">التسوية الاستثنائية</span>؟
                  </h2>
                  <div className="space-y-4 text-[15px] text-white/70 leading-relaxed">
                    <p>
                      التسوية الاستثنائية في إسبانيا هي إجراء قانوني خاص تقوم به الحكومة في حالات معينة، بهدف تقنين أوضاع عدد كبير من المهاجرين غير النظاميين ومنحهم إقامة قانونية دون الحاجة إلى استيفاء جميع الشروط التقليدية.
                    </p>
                    <p>
                      يتم إطلاق هذه التسوية عادةً بقرار حكومي استثنائي، وتكون محددة بفترة زمنية قصيرة، وتشمل شروطًا مبسطة مقارنة بأنواع الإقامات الأخرى مثل الـ Arraigo.
                    </p>
                    <p>
                      تُعتبر هذه الفرصة من أهم وأسرع الطرق للحصول على إقامة قانونية في إسبانيا، في حال تم تفعيلها رسميًا.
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
                        <span>إمكانية الحصول على إقامة بدون تعقيدات كبيرة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>شروط أسهل من برامج الإقامة التقليدية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>لا يشترط عقد عمل في بعض الحالات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>فرصة لتقنين الوضع القانوني بسرعة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>بداية طريق الإقامة الدائمة</span>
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
                <p className="text-sm text-white/70 leading-relaxed mb-3">
                  حتى الآن، لم يتم الإعلان رسميًا عن تطبيق التسوية الاستثنائية لعام 2026، وكل ما يتم تداوله هو مقترحات أو مناقشات قانونية.
                </p>
                <p className="text-sm font-semibold text-accent">
                  ⚠️ يُنصح بمتابعة المصادر الرسمية فقط قبل اتخاذ أي خطوة.
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    نظرة سريعة — <span className="text-accent">في حال التطبيق</span>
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

              {/* Target Groups */}
              <ScrollReveal>
                <div id="target">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    الفئات المستفيدة <span className="text-accent">(متوقعة)</span>
                  </h2>
                  <p className="text-[15px] text-white/70 leading-relaxed mb-5">في حال صدور القرار، قد تشمل:</p>
                  <div className="grid grid-cols-1 gap-3">
                    {targetGroups.map((group, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl border border-white/10">
                        <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {i + 1}
                        </div>
                        <p className="text-sm text-white/70 pt-1">{group}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Requirements */}
              <ScrollReveal>
                <div id="requirements">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    الشروط المتوقعة — <span className="text-accent">2026</span>
                  </h2>
                  <div className="bg-accent/10 border border-accent/30 border-r-4 border-r-accent rounded-xl p-5 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-accent" />
                      <span className="text-xs font-bold text-accent">هذه الشروط تقديرية بناءً على تجارب سابقة</span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">1. إثبات التواجد داخل إسبانيا</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات الدخول قبل تاريخ محدد</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات الاستمرارية داخل البلاد</span>
                        </li>
                      </ul>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-white/30">
                      <h3 className="font-changa text-base font-bold text-white mb-3">2. السجل الجنائي</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>سجل نظيف داخل وخارج إسبانيا</span>
                        </li>
                      </ul>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-accent">
                      <h3 className="font-changa text-base font-bold text-white mb-3">3. الاندماج المجتمعي</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات وجودك داخل المجتمع (سكن – علاقات – نشاط)</span>
                        </li>
                      </ul>
                    </div>

                    <div className="border border-white/10 rounded-2xl p-6 border-t-4 border-t-white/30">
                      <h3 className="font-changa text-base font-bold text-white mb-3">4. متطلبات إضافية (قد تُطلب)</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>عرض عمل (اختياري في بعض الحالات)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إثبات موارد مالية</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Steps */}
              <ScrollReveal>
                <div id="checklist">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                    خطوات التقديم <span className="text-accent">(في حال فتح البرنامج)</span>
                  </h2>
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
                    بعد الحصول على <span className="text-accent">الإقامة</span>
                  </h2>
                  <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-6 border border-white/10">
                    <ul className="space-y-3 text-sm text-white/70">
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-lg flex-shrink-0">✓</span>
                        <span>إمكانية التحويل إلى إقامة عمل</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-lg flex-shrink-0">✓</span>
                        <span>بدء احتساب مدة الإقامة الدائمة</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="text-accent text-lg flex-shrink-0">✓</span>
                        <span>الاستقرار القانوني داخل إسبانيا</span>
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
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">البرنامج غير مؤكد حتى الآن</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">في حال صدوره، سيكون لفترة محدودة جدًا</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">الطلبات ستكون عالية والمنافسة كبيرة</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className="text-sm text-white/70">تجهيز الأوراق مسبقًا يعطيك أفضلية</p>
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








