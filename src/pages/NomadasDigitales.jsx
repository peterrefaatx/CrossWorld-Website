import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { memo, useMemo, useEffect } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";

const heroStats = [
  { value: "3 سنوات", label: "صلاحية الإقامة" },
  { value: "€34,200", label: "الحد الأدنى للدخل السنوي" },
  { value: "29 دولة", label: "حرية التنقل" },
];

const quickFacts = [
  { label: "صلاحية أولية", value: "سنة (قنصلية) أو 3 سنوات (داخل إسبانيا)" },
  { label: "التجديد", value: "قابلة للتمديد حتى 5 سنوات" },
  { label: "الحد الأدنى للدخل", value: "€2,850+ شهرياً (200% من الحد الأدنى للأجور)" },
  { label: "الميزة الضريبية", value: "مؤهل لقانون بيكهام (ضريبة ثابتة 24%)" },
  { label: "وقت المعالجة", value: "20 يوم عمل من داخل إسبانيا إلى 45 يوم (قنصلية)" },
  { label: "العملاء الإسبان", value: "مسموح (حتى 20% من إجمالي الدخل)" },
];

const faqs = [
  { q: "هل يمكنني العمل مع عملاء إسبان؟", a: "نعم، يُسمح بالعمل مع عملاء إسبان بشرط ألا يتجاوز دخلهم 20% من إجمالي دخلك السنوي." },
  { q: "هل يمكن إضافة أفراد الأسرة؟", a: "نعم، يمكن إضافة الزوج/الزوجة والأطفال القاصرين كمعالين مع زيادة متطلبات الدخل." },
  { q: "ماذا يحدث بعد انتهاء 3 سنوات؟", a: "يمكن تجديد الإقامة لمدة سنتين إضافيتين، وبعد 5 سنوات يمكن التقديم للإقامة الدائمة." },
  { q: "هل أحتاج لحساب بنكي إسباني؟", a: "ليس شرطاً للتقديم، لكنه ضروري عملياً للحياة اليومية وبعض الإجراءات الإدارية." },
];

const tocItems = [
  { id: "what-is", label: "ما هي إقامة ال Digital Nomad؟" },
  { id: "facts", label: "نظرة سريعة" },
  { id: "eligibility", label: "شروط الأهلية" },
  { id: "paths", label: "مسارا التقديم" },
  { id: "taxes", label: "الضرائب" },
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
          <div className="text-xs font-semibold text-white text-right" dir="ltr">+34 604 811 874</div>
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

function NomadasDigitales() {
  useEffect(() => {
    document.title = "CrossWorld | Digital Nomad Visa";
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
              <span className="text-accent">Digital Nomad</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl lg:text-xl text-white/80 max-w-2xl leading-relaxed mb-8 font-light text-center lg:text-right mx-auto lg:mx-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              دليل شامل ومحدّث لعام 2026 — المتطلبات الرسمية، الضرائب، وكيفية الحصول على إقامة 3 سنوات في إسبانيا.
            </motion.p>
            
            <motion.div 
              className="flex flex-col lg:grid lg:grid-cols-3 gap-6 lg:gap-12 mt-8 pt-6 border-t border-white/20"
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
              {/* What is Digital Nomad Visa */}
              <ScrollReveal>
                <div id="what-is">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    ما هي إقامة ال <span className="text-accent">Digital Nomad</span>؟
                  </h2>
                  <div className="space-y-4 text-[15px] text-white/70 leading-relaxed">
                    <p>
                      فيزا النوماد الرقمي في إسبانيا هي برنامج إقامة مخصص لغير مواطني الاتحاد الأوروبي، يتيح لهم العيش بشكل قانوني داخل إسبانيا أثناء العمل عن بُعد لصالح شركات أو عملاء خارج البلاد.
                    </p>
                    <p>
                      تم إطلاق هذه الفيزا ضمن قانون الشركات الناشئة بهدف جذب الكفاءات الدولية ودعم نمط العمل الحديث المعتمد على الإنترنت. وتُعد واحدة من أفضل الخيارات للأشخاص الذين يرغبون في الجمع بين العمل عن بُعد والاستقرار في بيئة أوروبية متطورة.
                    </p>
                    <p>
                      تمنح هذه الفيزا مرونة كبيرة في التقديم، حيث يمكن التقديم من خارج إسبانيا عبر القنصلية، أو من داخل إسبانيا أثناء التواجد بتأشيرة سياحية. كما تتيح إمكانية إضافة أفراد العائلة، والاستفادة من مستوى معيشة مرتفع وبنية تحتية قوية.
                    </p>

                    <div className="bg-card/50 backdrop-blur-sm rounded-xl p-5 mt-6 border border-white/10">
                      <h3 className="font-changa text-base font-bold text-white mb-3">تشمل المزايا:</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إقامة قانونية في إسبانيا</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إمكانية العمل عن بُعد بشكل رسمي</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>مدة إقامة تصل إلى 3 سنوات (حسب طريقة التقديم)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إمكانية التجديد والتحول إلى إقامة دائمة</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-accent mt-1">•</span>
                          <span>إمكانية اصطحاب أفراد الأسرة</span>
                        </li>
                      </ul>
                    </div>

                    <p>
                      للحصول على الفيزا، يجب إثبات العمل عن بُعد لصالح جهة خارج إسبانيا، وتوفير دخل ثابت، بالإضافة إلى تأمين صحي ساري.
                    </p>
                    <p>
                      توفر إسبانيا بيئة مثالية للنوماد الرقمي، بفضل جودة الحياة، وسرعة الإنترنت، وتنوع المدن، مما يجعلها وجهة مميزة للعمل والعيش في آن واحد.
                    </p>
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
                  تفرض الحكومة الإسبانية الآن بصرامة متطلب الدخل الشهري البالغ <strong className="text-white">€2,849</strong> وشهادات التغطية الاجتماعية.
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
                  <p className="text-[15px] text-white/70 leading-relaxed mb-4">للتأهل يجب استيفاء ثلاثة محاور: الملف المهني، استقرار الشركة، والملاءة المالية.</p>
                  <h3 className="font-changa text-base font-bold text-white mb-2">1. الملف المهني والخبرة</h3>
                  <ul className="list-disc pr-6 space-y-2 text-sm text-white/70 leading-relaxed mb-6">
                    <li>شهادة جامعية معترف بها، <strong className="text-white">أو</strong> 3 سنوات خبرة في مجالك الحالي.</li>
                    <li>إثبات العمل مع شركتك أو عملائك لمدة لا تقل عن 3 أشهر قبل التقديم.</li>
                  </ul>
                  <h3 className="font-changa text-base font-bold text-white mb-3">2. المتطلبات المالية</h3>
                  <div className="rounded-2xl border border-white/10 overflow-hidden mb-4">
                    <div className="flex bg-card/80 backdrop-blur-sm text-white text-xs font-semibold">
                      <div className="flex-1 p-3 text-center">تكوين الأسرة</div>
                      <div className="flex-1 p-3 text-center">المتطلب الشهري</div>
                      <div className="flex-1 p-3 text-center">الإجمالي السنوي</div>
                    </div>
                    {[
                      ["المتقدم الرئيسي فقط", "€2,850", "€34,200"],
                      ["+ زوج/شريك", "€3,889", "€46,668"],
                      ["+ كل طفل", "+ €356", "+ €4,272"],
                    ].map((row, i) => (
                      <div key={i} className={`flex text-sm ${i % 2 === 0 ? "bg-card/30" : "bg-card/10"}`}>
                        <div className="flex-1 p-3 text-center text-white font-medium">{row[0]}</div>
                        <div className="flex-1 p-3 text-center text-accent font-bold">{row[1]}</div>
                        <div className="flex-1 p-3 text-center text-accent font-bold">{row[2]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-card/50 backdrop-blur-sm border-r-4 border-r-accent rounded-lg p-4 border border-white/10">
                    <p className="text-sm text-white/70"><strong className="text-white">نصيحة:</strong> نوصي بإظهار ما لا يقل عن €3,000 شهرياً لضمان موافقة سلسة.</p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Paths */}
              <ScrollReveal>
                <div id="paths">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">مسارا التقديم</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-card border-t-4 border-t-accent rounded-2xl p-6">
                      <span className="text-[10px] font-bold uppercase text-accent mb-2 block">المسار أ</span>
                      <h4 className="font-changa text-base font-bold text-white mb-2">عبر القنصلية (سنة واحدة)</h4>
                      <p className="text-sm text-white/70 leading-relaxed">يُقدَّم في القنصلية الإسبانية في بلدك. الأفضل لمن يريد راحة البال قبل السفر.</p>
                    </div>
                    <div className="glass-card border-t-4 border-t-white/30 rounded-2xl p-6">
                      <span className="text-[10px] font-bold uppercase text-white/70 mb-2 block">المسار ب</span>
                      <h4 className="font-changa text-base font-bold text-white mb-2">من داخل إسبانيا (3 سنوات)</h4>
                      <p className="text-sm text-white/70 leading-relaxed">الدخول كسائح والتقديم عبر بوابة UGE-CE. معالجة أسرع وإقامة 3 سنوات فورية.</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Taxes */}
              <ScrollReveal>
                <div id="taxes">
                  <h2 className="font-changa text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    الضرائب وقانون <span className="text-accent">بيكهام</span>
                  </h2>
                  <p className="text-[15px] text-white/70 leading-relaxed mb-5">
                    حاملو إقامة الرحل الرقميين مؤهلون للاستفادة من قانون بيكهام — ضريبة ثابتة 24% بدلاً من الشرائح التصاعدية.
                  </p>
                  <div className="max-w-md">
                    <div className="glass-card rounded-2xl p-6 border border-accent/20">
                      <span className="text-[10px] font-bold uppercase text-accent block mb-3">قانون بيكهام (DNV)</span>
                      <div className="font-changa text-4xl font-bold text-white mb-2">24%</div>
                      <p className="text-xs text-white/50 leading-relaxed">ضريبة ثابتة، إعفاء من الثروة، لا نموذج 720، مضمون 6 سنوات</p>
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

            {/* Sidebar */}
            <Sidebar />
          </div>
        </div>
      </section>

      <CTAStrip title="جاهز للبدء؟ نحن هنا" highlight="لمساعدتك" />
    </div>
  );
}

export default memo(NomadasDigitales);







