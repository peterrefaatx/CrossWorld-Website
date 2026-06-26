import { Link } from "react-router-dom";
import { memo, useMemo } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import SEO from "../components/SEO";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";
import SlideHero from "../components/ui/SlideHero";
import { useTranslation } from 'react-i18next';

// Memoized sidebar component
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const currentLang = i18n.language || 'ar';
  
  const tocItems = [
    { id: "what-is", label: t('digitalNomad.sidebar.toc.whatIs') },
    { id: "facts", label: t('digitalNomad.sidebar.toc.facts') },
    { id: "eligibility", label: t('digitalNomad.sidebar.toc.eligibility') },
    { id: "paths", label: t('digitalNomad.sidebar.toc.paths') },
    { id: "taxes", label: t('digitalNomad.sidebar.toc.taxes') },
    { id: "faq", label: t('digitalNomad.sidebar.toc.faq') },
  ];
  
  return (
  <aside className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block">
    {/* CTA Card */}
    <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />
      <h3 className="font-heading text-base font-bold text-white mb-3 pb-3 border-b border-white/10">{t('digitalNomad.sidebar.cta.title')}</h3>
      <p className="text-sm text-white/60 leading-relaxed mb-5">{t('digitalNomad.sidebar.cta.desc')}</p>
      <Link to={`/${currentLang}/contact`} className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">
        {t('digitalNomad.sidebar.cta.button')}
      </Link>
      <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">
        {t('digitalNomad.sidebar.cta.whatsapp')}
      </a>
    </div>

    {/* TOC */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('digitalNomad.sidebar.toc.title')}</h3>
      <ul className="space-y-1">
        {tocItems.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={`flex items-center gap-2.5 px-3 py-2 text-xs text-white/60 hover:text-accent hover:bg-accent/5 rounded-lg transition ${isRTL ? '' : 'flex-row'}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
              <span className={isRTL ? 'text-right' : 'text-left'}>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>

    {/* Contact Mini */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('digitalNomad.sidebar.contact.title')}</h3>
      <div className="space-y-3">
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.sidebar.contact.whatsapp')}</div>
          <div className={`text-xs font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">+34 624 78 35 98</div>
        </div>
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.sidebar.contact.email')}</div>
          <div className={`text-[11px] font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">info@crossworldspain.com</div>
        </div>
      </div>
    </div>
  </aside>
);
});

Sidebar.displayName = 'Sidebar';

function NomadasDigitales() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const slides = useMemo(() => [
    {
      image: "/images/Modern_digital_nomad_202604220537.jpeg",
      isHero: true,
      title: isRTL 
        ? 'إقامة<br><span class="text-accent">Digital Nomad</span>'
        : '<span class="text-accent">Digital Nomad</span><br>Residence',
      stats: [
        { value: isRTL ? "٣ سنوات" : "3 years", label: t('digitalNomad.hero.stats.validity') },
        { value: isRTL ? "٣٤٬٢٠٠€" : "€34,200", label: t('digitalNomad.hero.stats.income') },
        { value: isRTL ? "٢٩ دولة" : "29 countries", label: t('digitalNomad.hero.stats.freedom') },
        { value: isRTL ? "٢٤٪" : "24%", label: t('digitalNomad.hero.stats.tax') }
      ]
    },
    {
      image: "/images/slides/slide-2.jpeg",
      title: isRTL
        ? 'ما هي إقامة<br><span class="text-accent">Digital Nomad</span>؟'
        : 'What is<br><span class="text-accent">Digital Nomad</span> Residence?',
      bullets: isRTL ? [
        "إقامة قانونية تصل إلى ٣ سنوات",
        "العمل عن بُعد لصالح شركات خارج إسبانيا",
        "حرية التنقل في منطقة الشنغن",
        "إمكانية إضافة أفراد العائلة"
      ] : [
        "Legal residence up to 3 years",
        "Remote work for companies outside Spain",
        "Freedom of movement in Schengen area",
        "Ability to add family members"
      ]
    },
    {
      image: "/images/slides/slide-3.png",
      title: isRTL
        ? 'الحد الأدنى<br><span class="text-accent">للدخل الشهري</span>'
        : 'Minimum<br><span class="text-accent">Monthly Income</span>',
      bullets: isRTL ? [
        "٢٬٨٥٠€ شهرياً للمتقدم الرئيسي",
        "٣٬٨٨٩€ شهرياً مع الزوج/الشريك",
        "+٣٥٦€ شهرياً لكل طفل إضافي",
        "إثبات دخل ثابت ومستمر"
      ] : [
        "€2,850 monthly for main applicant",
        "€3,889 monthly with spouse/partner",
        "+€356 monthly for each additional child",
        "Proof of stable and continuous income"
      ]
    },
    {
      image: "/images/slides/slide-4.png",
      title: isRTL
        ? 'المتطلبات<br><span class="text-accent">الأساسية</span>'
        : 'Basic<br><span class="text-accent">Requirements</span>',
      bullets: isRTL ? [
        "شهادة جامعية أو ٣ سنوات خبرة",
        "عقد عمل أو عملاء خارج إسبانيا",
        "تأمين صحي ساري المفعول",
        "سجل جنائي نظيف"
      ] : [
        "University degree or 3 years experience",
        "Employment contract or clients outside Spain",
        "Valid health insurance",
        "Clean criminal record"
      ]
    },
    {
      image: "/images/slides/slide-5.png",
      title: isRTL
        ? 'طريقتان<br><span class="text-accent">للحصول على الإقامة</span>'
        : 'Two Ways<br><span class="text-accent">to Obtain Residence</span>',
      sections: isRTL ? [
        {
          label: "عبر القنصلية",
          text: "إقامة سنة واحدة - التقديم من بلدك"
        },
        {
          label: "من داخل إسبانيا",
          text: "إقامة ٣ سنوات - معالجة أسرع (٢٠ يوم عمل)"
        }
      ] : [
        {
          label: "Via Consulate",
          text: "1 year residence - Apply from your country"
        },
        {
          label: "From Within Spain",
          text: "3 year residence - Faster processing (20 working days)"
        }
      ]
    },
    {
      image: "/images/slides/slide-6.png",
      title: isRTL
        ? 'قانون بيكهام<br><span class="text-accent">ضريبة ثابتة ٢٤٪</span>'
        : 'Beckham Law<br><span class="text-accent">24% Fixed Tax</span>',
      description: isRTL
        ? "بدلاً من الشرائح التصاعدية، استفد من ضريبة ثابتة ٢٤٪ لمدة ٦ سنوات مع إعفاء من ضريبة الثروة."
        : "Instead of progressive brackets, benefit from a fixed 24% tax for 6 years with wealth tax exemption."
    },
    {
      image: "/images/slides/slide-7.png",
      title: isRTL
        ? 'ابدأ رحلتك<br><span class="text-accent">معنا اليوم</span>'
        : 'Start Your Journey<br><span class="text-accent">With Us Today</span>',
      description: isRTL
        ? "نساعدك في تقييم ملفك، تجهيز المستندات، ومتابعة طلبك حتى الموافقة النهائية."
        : "We help you assess your file, prepare documents, and follow up on your application until final approval."
    }
  ], [t, isRTL]);

  const quickFacts = useMemo(() => [
    { label: t('digitalNomad.quickFacts.validity'), value: t('digitalNomad.quickFacts.validityValue') },
    { label: t('digitalNomad.quickFacts.renewal'), value: t('digitalNomad.quickFacts.renewalValue') },
    { label: t('digitalNomad.quickFacts.minIncome'), value: t('digitalNomad.quickFacts.minIncomeValue') },
    { label: t('digitalNomad.quickFacts.taxBenefit'), value: t('digitalNomad.quickFacts.taxBenefitValue') },
    { label: t('digitalNomad.quickFacts.processing'), value: t('digitalNomad.quickFacts.processingValue') },
    { label: t('digitalNomad.quickFacts.spanishClients'), value: t('digitalNomad.quickFacts.spanishClientsValue') },
  ], [t]);

  const faqs = useMemo(() => [
    { q: t('digitalNomad.faq.q1.q'), a: t('digitalNomad.faq.q1.a') },
    { q: t('digitalNomad.faq.q2.q'), a: t('digitalNomad.faq.q2.a') },
    { q: t('digitalNomad.faq.q3.q'), a: t('digitalNomad.faq.q3.a') },
    { q: t('digitalNomad.faq.q4.q'), a: t('digitalNomad.faq.q4.a') },
  ], [t]);

  // Memoize the quick facts table to prevent re-renders
  const quickFactsTable = useMemo(() => (
    <div className="rounded-2xl border border-white/10 overflow-hidden">
      {quickFacts.map((f, i) => (
        <div key={i} className={`flex ${i < quickFacts.length - 1 ? "border-b border-white/10" : ""}`}>
          <div className={`w-1/3 p-4 bg-card/80 backdrop-blur-sm text-white text-sm font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{f.label}</div>
          <div className={`flex-1 p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{f.value}</div>
        </div>
      ))}
    </div>
  ), [quickFacts, isRTL]);

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="bg-background">
      <SEO titleKey="seo.digitalNomad.title" descriptionKey="seo.digitalNomad.desc" />
      {/* Slide Hero */}
      <SlideHero slides={slides} autoPlayDuration={7000} />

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
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    {t('digitalNomad.whatIs.title')}
                  </h2>
                  <div className={`space-y-4 text-[15px] text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                    <p>{t('digitalNomad.whatIs.intro1')}</p>
                    <p>{t('digitalNomad.whatIs.intro2')}</p>
                    <p>{t('digitalNomad.whatIs.intro3')}</p>

                    <div className="bg-card/50 backdrop-blur-sm rounded-xl p-5 mt-6 border border-white/10">
                      <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.whatIs.benefits.title')}</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('digitalNomad.whatIs.benefits.legal')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('digitalNomad.whatIs.benefits.remote')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('digitalNomad.whatIs.benefits.duration')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('digitalNomad.whatIs.benefits.renewal')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('digitalNomad.whatIs.benefits.family')}</span>
                        </li>
                      </ul>
                    </div>

                    <p>{t('digitalNomad.whatIs.requirements')}</p>
                    <p>{t('digitalNomad.whatIs.conclusion')}</p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Alert */}
              <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
                <div className={`flex items-center gap-2 mb-2 ${isRTL ? '' : 'flex-row-reverse justify-end'}`}>
                  <AlertTriangle className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-bold uppercase text-accent">{t('digitalNomad.alert.title')}</span>
                </div>
                <p className={`text-sm text-white/80 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('digitalNomad.alert.text')}
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    {t('digitalNomad.quickFacts.title')}
                  </h2>
                  {quickFactsTable}
                </div>
              </ScrollReveal>

              {/* Eligibility */}
              <ScrollReveal>
                <div id="eligibility">
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    {t('digitalNomad.eligibility.title')}
                  </h2>
                  <p className={`text-[15px] text-white/70 leading-relaxed mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.eligibility.intro')}</p>
                  <h3 className="font-heading text-base font-bold text-white mb-2">{t('digitalNomad.eligibility.professional.title')}</h3>
                  <ul className={`list-disc space-y-2 text-sm text-white/70 leading-relaxed mb-6 ${isRTL ? 'pr-6' : 'pl-6'}`}>
                    <li>{t('digitalNomad.eligibility.professional.degree')}</li>
                    <li>{t('digitalNomad.eligibility.professional.proof')}</li>
                  </ul>
                  <h3 className="font-heading text-base font-bold text-white mb-3">{t('digitalNomad.eligibility.financial.title')}</h3>
                  <div className="rounded-2xl border border-white/10 overflow-hidden mb-4">
                    <div className="flex bg-card/80 backdrop-blur-sm text-white text-xs font-semibold">
                      <div className="flex-1 p-3 text-center">{t('digitalNomad.eligibility.financial.tableHeaders.family')}</div>
                      <div className="flex-1 p-3 text-center">{t('digitalNomad.eligibility.financial.tableHeaders.monthly')}</div>
                      <div className="flex-1 p-3 text-center">{t('digitalNomad.eligibility.financial.tableHeaders.annual')}</div>
                    </div>
                    {[
                      [t('digitalNomad.eligibility.financial.rows.main'), isRTL ? "٢٬٨٥٠€" : "€2,850", isRTL ? "٣٤٬٢٠٠€" : "€34,200"],
                      [t('digitalNomad.eligibility.financial.rows.spouse'), isRTL ? "٣٬٨٨٩€" : "€3,889", isRTL ? "٤٦٬٦٦٨€" : "€46,668"],
                      [t('digitalNomad.eligibility.financial.rows.child'), isRTL ? "+ ٣٥٦€" : "+ €356", isRTL ? "+ ٤٬٢٧٢€" : "+ €4,272"],
                    ].map((row, i) => (
                      <div key={i} className={`flex text-sm ${i % 2 === 0 ? "bg-card/30" : "bg-card/10"}`}>
                        <div className="flex-1 p-3 text-center text-white font-medium">{row[0]}</div>
                        <div className="flex-1 p-3 text-center text-accent font-bold">{row[1]}</div>
                        <div className="flex-1 p-3 text-center text-accent font-bold">{row[2]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 border border-white/10">
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.eligibility.financial.tip')}</p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Paths */}
              <ScrollReveal>
                <div id="paths">
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">{t('digitalNomad.paths.title')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-card border-t-4 border-t-accent rounded-2xl p-6">
                      <span className="text-[10px] font-bold uppercase text-accent mb-2 block">{t('digitalNomad.paths.pathA.label')}</span>
                      <h4 className="font-heading text-base font-bold text-white mb-2">{t('digitalNomad.paths.pathA.title')}</h4>
                      <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.paths.pathA.desc')}</p>
                    </div>
                    <div className="glass-card border-t-4 border-t-white/30 rounded-2xl p-6">
                      <span className="text-[10px] font-bold uppercase text-white/70 mb-2 block">{t('digitalNomad.paths.pathB.label')}</span>
                      <h4 className="font-heading text-base font-bold text-white mb-2">{t('digitalNomad.paths.pathB.title')}</h4>
                      <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.paths.pathB.desc')}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Taxes */}
              <ScrollReveal>
                <div id="taxes">
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">
                    {t('digitalNomad.taxes.title')}
                  </h2>
                  <p className={`text-[15px] text-white/70 leading-relaxed mb-5 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('digitalNomad.taxes.intro')}
                  </p>
                  <div className="max-w-md">
                    <div className="glass-card rounded-2xl p-6 border border-accent/20">
                      <span className="text-[10px] font-bold uppercase text-accent block mb-3">{t('digitalNomad.taxes.beckham.label')}</span>
                      <div className="font-heading text-4xl font-bold text-white mb-2">{t('digitalNomad.taxes.beckham.rate')}</div>
                      <p className={`text-xs text-white/50 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{t('digitalNomad.taxes.beckham.desc')}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* FAQ */}
              <ScrollReveal>
                <div id="faq">
                  <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20">{t('digitalNomad.faq.title')}</h2>
                  <div className="space-y-0">
                    {faqs.map((f, i) => (
                      <div key={i} className="border-b border-white/10 py-5">
                        <div className={`flex gap-3 mb-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">{isRTL ? '؟' : '?'}</div>
                          <h3 className="font-heading text-base font-bold text-white">{f.q}</h3>
                        </div>
                        <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'pr-10' : 'pl-10'}`}>{f.a}</p>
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

      <CTAStrip 
        title={t('digitalNomad.cta.title')} 
        highlight={t('digitalNomad.cta.highlight')} 
      />
    </div>
  );
}

export default memo(NomadasDigitales);
