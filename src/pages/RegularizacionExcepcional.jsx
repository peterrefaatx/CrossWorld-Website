import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";
import ParticleBackground from "../components/ui/ParticleBackground";

const heroStats = [
  { value: "500,000", label: "مستفيد متوقع" },
  { value: "16 أبريل - 30 يونيو", label: "فترة التقديم" },
  { value: "5 أشهر", label: "الحد الأدنى للإقامة" },
  { value: "سنة واحدة", label: "صلاحية الإقامة" },
];

const quickFacts = [
  { label: "صلاحية الإقامة", value: "سنة واحدة" },
  { label: "التجديد", value: "قابلة للتجديد لـ 5 سنوات" },
  { label: "الحد الأدنى للإقامة", value: "5 أشهر مستمرة قبل الطلب" },
  { label: "تاريخ الدخول", value: "قبل 31 ديسمبر 2025" },
  { label: "العمل", value: "مسموح" },
  { label: "فترة التقديم", value: "16 أبريل - 30 يونيو 2026" },
];

const tocItems = [
  { id: "what-is", label: "ما هي التسوية الاستثنائية؟" },
  { id: "benefits", label: "المميزات" },
  { id: "facts", label: "نظرة سريعة" },
  { id: "eligibility", label: "الشروط الكاملة" },
  { id: "documents", label: "الوثائق المطلوبة" },
  { id: "proofs", label: "إثباتات الإقامة" },
  { id: "steps", label: "خطوات التقديم" },
  { id: "timeline", label: "الجدول الزمني" },
  { id: "benefits-after", label: "المزايا بعد الموافقة" },
  { id: "mistakes", label: "الأخطاء الشائعة" },
  { id: "updates", label: "آخر التحديثات" },
  { id: "faq", label: "الأسئلة الشائعة" },
];

export default function RegularizacionExcepcional() {
  useEffect(() => {
    document.title = "CrossWorld | Regularización Excepcional";
  }, []);

  return (
    <div dir="rtl" className="bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-32 lg:pt-48 lg:pb-40 overflow-hidden h-screen flex items-center">
        {/* Particle Background */}
        <ParticleBackground 
          imageUrl="/images/Diverse_group_of_202604220537.jpeg" 
          intensity="medium"
        />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.h1 
              className="font-changa text-6xl sm:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-white leading-[1.1] mb-8 drop-shadow-lg text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              التسوية الاستثنائية <br />
              <span className="text-accent inline-block mt-6">Regularización Excepcional</span>
            </motion.h1>
            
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
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-background/20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12">
            {/* Content */}
            <div className="min-w-0 space-y-12">
            {/* What is */}
            <ScrollReveal>
              <div id="what-is">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  ما هي <span className="text-accent">التسوية الاستثنائية 2026</span>؟
                </h2>
                <div className="space-y-4 text-[15px] text-white/70 leading-relaxed">
                  <p>
                    <strong className="text-white">التسوية الاستثنائية 2026</strong> هي أكبر عملية تقنين جماعي في إسبانيا منذ 20 عاماً، تمنح <strong className="text-accent">إقامة وعمل</strong> لـ <strong className="text-accent">500,000 مهاجر</strong> عاشوا في إسبانيا قبل 31 ديسمبر 2025.
                  </p>
                  <p>
                    وافقت الحكومة الإسبانية على هذه المبادرة في يناير 2026 بعد <strong className="text-white">مبادرة شعبية</strong> حصلت على 700,000 توقيع، وهي تهدف إلى تقنين أوضاع المهاجرين غير النظاميين الذين يعيشون ويعملون في إسبانيا.
                  </p>
                  <p>
                    <strong className="text-white">الفترة:</strong> من 16 أبريل إلى 30 يونيو 2026 (مع تمديد محتمل حتى أكتوبر لشهادة حسن السيرة)
                  </p>
                  <p>
                    <strong className="text-white">المدة:</strong> إقامة وعمل لسنة واحدة قابلة للتجديد لـ 5 سنوات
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
                      <span>إقامة قانونية وتصريح عمل لمدة سنة</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>قابلة للتجديد لـ 5 سنوات</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>شروط مبسطة (5 أشهر إقامة فقط)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>لا يشترط عقد عمل للتقديم</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>إمكانية ضم الأسرة (الزوج/الزوجة والأبناء)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>مسار نحو الإقامة الدائمة والجنسية</span>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            {/* Alert */}
            <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-accent" />
                <span className="text-[10px] font-bold uppercase text-accent">تنبيه هام — 2026</span>
              </div>
              <p className="text-sm text-white/70 leading-relaxed mb-3">
                الفترة محدودة من 16 أبريل إلى 30 يونيو 2026. يجب التقديم خلال هذه الفترة فقط.
              </p>
              <p className="text-sm font-semibold text-accent">
                ⚠️ هذه فرصة استثنائية قد لا تتكرر - ننصح بالتحضير المبكر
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
                  الشروط الكاملة — <span className="text-accent">من يحق له التقديم؟</span>
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-changa text-base font-bold text-white mb-3">1. الإقامة</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>5 أشهر مستمرة في إسبانيا قبل تقديم الطلب</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>دخول إسبانيا قبل 31 ديسمبر 2025</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-changa text-base font-bold text-white mb-3">2. السجل الجنائي</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>خلو من الجرائم الخطيرة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>تم التمديد لتقديم شهادة حسن السيرة</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-changa text-base font-bold text-white mb-3">3. الحالة القانونية</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>بدون إقامة قانونية حالية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>استثناء: الأوكرانيون المستفيدون من الحماية المؤقتة</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-changa text-base font-bold text-white mb-3">4. السن والأسرة</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>18 سنة فأكثر</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>إمكانية ضم الأبناء القاصرين/المعاقين والزوج/الزوجة</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="font-changa text-base font-bold text-white mb-4">الاستثناءات</h3>
                  <div className="rounded-2xl border border-white/10 overflow-hidden">
                    <div className="grid grid-cols-2">
                      {/* Header */}
                      <div className="p-4 bg-accent/20 border-b border-r border-white/10 text-white text-sm font-semibold text-center">
                        مؤهل للتقديم
                      </div>
                      <div className="p-4 bg-card/80 border-b border-white/10 text-white text-sm font-semibold text-center">
                        غير مؤهل للتقديم
                      </div>
                      
                      {/* Row 1 */}
                      <div className="p-4 bg-accent/5 border-b border-r border-white/10 text-sm text-white/70 text-center">
                        مقيمون غير نظاميين
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        حاملي إقامة حالية
                      </div>
                      
                      {/* Row 2 */}
                      <div className="p-4 bg-accent/5 border-b border-r border-white/10 text-sm text-white/70 text-center">
                        جميع الجنسيات الأخرى
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        الحماية الأوكرانية
                      </div>
                      
                      {/* Row 3 */}
                      <div className="p-4 bg-accent/5 border-b border-r border-white/10 text-sm text-white/70 text-center">
                        مخالفات مرورية بسيطة
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        جرائم خطيرة
                      </div>
                      
                      {/* Row 4 */}
                      <div className="p-4 bg-accent/5 border-r border-white/10 text-sm text-white/70 text-center">
                        دخول قبل 31/12/2025
                      </div>
                      <div className="p-4 bg-card/30 text-sm text-white/70 text-center">
                        دخول بعد 2025
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Required Documents */}
            <ScrollReveal>
              <div id="documents">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  الوثائق المطلوبة — <span className="text-accent">قائمة شاملة</span>
                </h2>
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  {/* Header */}
                  <div className="grid grid-cols-3 bg-card/80 backdrop-blur-sm border-b border-white/10">
                    <div className="p-4 text-white text-sm font-semibold border-r border-white/10">الوثيقة</div>
                    <div className="p-4 text-white text-sm font-semibold border-r border-white/10">كيفية الحصول</div>
                    <div className="p-4 text-white text-sm font-semibold">ملاحظات</div>
                  </div>
                  
                  {/* Row 1 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">نموذج الطلب</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">البوابة الرسمية</div>
                    <div className="p-4 text-sm text-accent font-semibold">مجاني</div>
                  </div>
                  
                  {/* Row 2 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">جواز سفر</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">ساري 6 أشهر+</div>
                    <div className="p-4 text-sm text-white/70">أو بطاقة هوية</div>
                  </div>
                  
                  {/* Row 3 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">إثبات إقامة</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">3 أنواع مختلفة</div>
                    <div className="p-4 text-sm text-accent font-semibold">شرط أساسي</div>
                  </div>
                  
                  {/* Row 4 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">شهادة عدم محكومية</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">إسبانيا + بلد المنشأ</div>
                    <div className="p-4 text-sm text-white/70">تمديد حتى أكتوبر</div>
                  </div>
                  
                  {/* Row 5 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">3 صور شخصية</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">خلفية بيضاء</div>
                    <div className="p-4 text-sm text-white/70">حديثة</div>
                  </div>
                  
                  {/* Row 6 */}
                  <div className="grid grid-cols-3">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">إيصال رسوم</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">37.56 يورو</div>
                    <div className="p-4 text-sm text-white/70">عبر البنك</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Strongest Residence Proofs */}
            <ScrollReveal>
              <div id="proofs">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  أقوى إثباتات الإقامة — <span className="text-accent">مرتبة حسب القوة</span>
                </h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-4 bg-accent/10 border border-accent/30 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                    <p className="text-sm text-white/90 pt-1">تقارير الشرطة (Certificado de empadronamiento)</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                    <p className="text-sm text-white/70 pt-1">فواتير كهرباء/غاز/ماء باسمك</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                    <p className="text-sm text-white/70 pt-1">عقود عمل أو كشوف رواتب</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">4</div>
                    <p className="text-sm text-white/70 pt-1">إيصالات بنكية/تحويلات</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">5</div>
                    <p className="text-sm text-white/70 pt-1">تقارير طبية/مستشفيات</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">6</div>
                    <p className="text-sm text-white/70 pt-1">شهادات دراسة أبناء</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Application Steps */}
            <ScrollReveal>
              <div id="steps">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  خطوات التقديم التفصيلية — <span className="text-accent">لا تفوت أي خطوة</span>
                </h2>
                <div className="space-y-6">
                  {/* Step 1 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">1</div>
                      <div>
                        <h3 className="font-changa text-base font-bold text-white mb-1">التحضير</h3>
                        <p className="text-xs text-accent">الأسبوع الأول</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-sm text-white/70 pr-14">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>جمع 3 إثباتات إقامة مختلفة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>طلب شهادة عدم محكومية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>تحضير صور + جواز سفر</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 2 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">2</div>
                      <div>
                        <h3 className="font-changa text-base font-bold text-white mb-1">التقديم الإلكتروني</h3>
                        <p className="text-xs text-accent">15 دقيقة</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-sm text-white/70 pr-14">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>دخول البوابة: [رابط البوابة]</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>تعبئة النموذج EX-00</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>رفع المستندات الممسوحة</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 3 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">3</div>
                      <div>
                        <h3 className="font-changa text-base font-bold text-white mb-1">التحقق</h3>
                        <p className="text-xs text-accent">يوم واحد</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-sm text-white/70 pr-14">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>دفع 37.56 يورو في أي بنك</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>رفع إيصال الدفع</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 4 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">4</div>
                      <div>
                        <h3 className="font-changa text-base font-bold text-white mb-1">البصمات</h3>
                        <p className="text-xs text-accent">أسبوع</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-sm text-white/70 pr-14">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>موعد في مكتب الهجرة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>استلام recibo مؤقت</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 5 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">5</div>
                      <div>
                        <h3 className="font-changa text-base font-bold text-white mb-1">القرار</h3>
                        <p className="text-xs text-accent">3 أشهر</p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-sm text-white/70 pr-14">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>موافقة = TIE في 30 يوم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>رفض = إمكانية الاستئناف</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Official Timeline */}
            <ScrollReveal>
              <div id="timeline">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  الجدول الزمني الرسمي
                </h2>
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  {/* Header */}
                  <div className="grid grid-cols-3 bg-card/80 backdrop-blur-sm border-b border-white/10">
                    <div className="p-4 text-white text-sm font-semibold border-r border-white/10">التاريخ</div>
                    <div className="p-4 text-white text-sm font-semibold border-r border-white/10">الحدث</div>
                    <div className="p-4 text-white text-sm font-semibold">الإجراء المطلوب</div>
                  </div>
                  
                  {/* Row 1 */}
                  <div className="grid grid-cols-3 border-b border-white/10 bg-accent/5">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">16 أبريل 2026</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">بدء التقديم</div>
                    <div className="p-4 text-sm text-accent font-semibold">قدم فوراً!</div>
                  </div>
                  
                  {/* Row 2 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">30 يونيو 2026</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">نهاية الفترة</div>
                    <div className="p-4 text-sm text-accent font-semibold">آخر أيام</div>
                  </div>
                  
                  {/* Row 3 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">أكتوبر 2026</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">تمديد شهادة</div>
                    <div className="p-4 text-sm text-white/70">للحالات الاستثنائية</div>
                  </div>
                  
                  {/* Row 4 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">3 أشهر</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">قرار الطلب</div>
                    <div className="p-4 text-sm text-white/70">الصمت = رفض</div>
                  </div>
                  
                  {/* Row 5 */}
                  <div className="grid grid-cols-3">
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">30 يوم</div>
                    <div className="p-4 text-sm text-white/70 border-r border-white/10">استلام TIE</div>
                    <div className="p-4 text-sm text-white/70">تسجيل الضمان الاجتماعي</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Immediate Benefits */}
            <ScrollReveal>
              <div id="benefits-after">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  المزايا الفورية بعد الموافقة
                </h2>
                <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-6 border border-accent/30">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-white/90">
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>العمل في أي قطاع قانوني (من اليوم الأول)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>الضمان الاجتماعي الكامل</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>الرعاية الصحية العامة</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>تسجيل الأبناء في المدارس</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>تجديد لـ 5 سنوات</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>إمكانية لم الشمل العائلي</span>
                    </li>
                    <li className="flex items-start gap-3 md:col-span-2">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span>خطوة نحو الإقامة الدائمة</span>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            {/* Common Mistakes */}
            <ScrollReveal>
              <div id="mistakes">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  الأخطاء الشائعة التي تؤدي للرفض
                </h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">وثيقة واحدة فقط للإقامة</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">صور قديمة أو غير واضحة</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">عدم دفع الرسوم في الوقت</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">شهادة عدم محكومية منتهية</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">طلب مكرر (يُلغى تلقائياً)</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className="text-sm text-white/70">معلومات غير متطابقة</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Latest Updates */}
            <ScrollReveal>
              <div id="updates">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  آخر التحديثات الرسمية — <span className="text-accent">أبريل 2026</span>
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className="text-sm text-white/70">
                      <strong className="text-white">تمديد شهادة حسن السيرة</strong> حتى أكتوبر 2026
                    </p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className="text-sm text-white/70">
                      <strong className="text-white">500,000 هدف حكومي</strong> (لكن الطلبات تتجاوز المليون)
                    </p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className="text-sm text-white/70">
                      <strong className="text-white">تسريع معالجة الطلبات</strong> في المدن الكبرى
                    </p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className="text-sm text-white/70">
                      <strong className="text-white">مكاتب بريد مفتوحة</strong> أيام السبت
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* FAQ */}
            <ScrollReveal>
              <div id="faq">
                <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  الأسئلة الشائعة — <span className="text-accent">التسوية الاستثنائية 2026</span>
                </h2>
                <div className="space-y-0">
                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">هل أحق لي بالتقديم؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">نعم إذا عشت في إسبانيا قبل 31/12/2025 ولديك 5 أشهر إقامة.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">متى آخر أجل؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">30 يونيو 2026 (تمديد أكتوبر لشهادة حسن السيرة).</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">هل أحتاج عقد عمل؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">لا، الإقامة تسمح بالعمل فور الموافقة.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">كم تكلف؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">37 يورو رسوم حكومية فقط.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">كم تستغرق النتيجة؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">3 أشهر كحد أقصى.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">ماذا لو رُفض طلبي؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">يمكن الاستئناف خلال شهر.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">هل يشمل الأطفال؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">نعم القاصرين والمعاقين.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">أين أقدم؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">إلكترونياً أو مكاتب بريد/ضمان اجتماعي.</p>
                  </div>

                  <div className="border-b border-white/10 py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">هل أحتاج محامي؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">مستحسن لتجنب الأخطاء (خدماتنا 99-299€).</p>
                  </div>

                  <div className="py-5">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">؟</div>
                      <h3 className="font-changa text-base font-bold text-white">ماذا بعد الموافقة؟</h3>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed pr-10">TIE + تسجيل ضمان اجتماعي + عمل قانوني.</p>
                  </div>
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








