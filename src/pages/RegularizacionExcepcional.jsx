import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import SEO from "../components/SEO";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";
import SlideHero from "../components/ui/SlideHero";
import { useTranslation } from 'react-i18next';

// Sidebar component
const Sidebar = ({ isRTL, t, lang }) => {
  const tocItems = [
    { id: "what-is", label: t('regularizacionExcepcionalPage.sidebar.toc.whatIs') },
    { id: "benefits", label: t('regularizacionExcepcionalPage.sidebar.toc.benefits') },
    { id: "facts", label: t('regularizacionExcepcionalPage.sidebar.toc.facts') },
    { id: "eligibility", label: t('regularizacionExcepcionalPage.sidebar.toc.eligibility') },
    { id: "documents", label: t('regularizacionExcepcionalPage.sidebar.toc.documents') },
    { id: "proofs", label: t('regularizacionExcepcionalPage.sidebar.toc.proofs') },
    { id: "steps", label: t('regularizacionExcepcionalPage.sidebar.toc.steps') },
    { id: "timeline", label: t('regularizacionExcepcionalPage.sidebar.toc.timeline') },
  ];

  return (
    <aside className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* CTA Card */}
      <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />
        <h3 className="font-heading text-base font-bold text-white mb-3 pb-3 border-b border-white/10">{t('regularizacionExcepcionalPage.sidebar.cta.title')}</h3>
        <p className="text-sm text-white/60 leading-relaxed mb-5">{t('regularizacionExcepcionalPage.sidebar.cta.desc')}</p>
        <Link to={`/${lang}/contact`} className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">
          {t('regularizacionExcepcionalPage.sidebar.cta.button')}
        </Link>
        <a href="https://wa.me/34604811874" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">
          {t('regularizacionExcepcionalPage.sidebar.cta.whatsapp')}
        </a>
      </div>

      {/* TOC */}
      <div className="glass-card rounded-2xl p-6 border border-white/10">
        <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('regularizacionExcepcionalPage.sidebar.toc.title')}</h3>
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
        <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('regularizacionExcepcionalPage.sidebar.contact.title')}</h3>
        <div className="space-y-3">
          <div>
            <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.sidebar.contact.whatsapp')}</div>
            <div className={`text-xs font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">+34 604 811 874</div>
          </div>
          <div>
            <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.sidebar.contact.email')}</div>
            <div className={`text-[11px] font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">info@crossworldspain.com</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default function RegularizacionExcepcional() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const isRTL = i18n.language === 'ar';

  const slides = useMemo(() => [
    {
      image: "/images/slides/slide-1.jpeg",
      title: t('regularizacionExcepcionalPage.slides.slide1.title'),
      description: t('regularizacionExcepcionalPage.slides.slide1.description'),
      stats: [
        { value: isRTL ? "٥٠٠٬٠٠٠" : "500,000", label: t('regularizacionExcepcionalPage.slides.slide1.stats.beneficiaries') },
        { value: isRTL ? "٥ أشهر" : "5 months", label: t('regularizacionExcepcionalPage.slides.slide1.stats.minStay') },
        { value: isRTL ? "١٦ أبريل - ٣٠ يونيو" : "April 16 - June 30", label: t('regularizacionExcepcionalPage.slides.slide1.stats.period') }
      ]
    },
    {
      image: "/images/slides/slide-2.jpeg",
      title: t('regularizacionExcepcionalPage.slides.slide2.title'),
      bullets: [
        t('regularizacionExcepcionalPage.slides.slide2.bullets.b1'),
        t('regularizacionExcepcionalPage.slides.slide2.bullets.b2'),
        t('regularizacionExcepcionalPage.slides.slide2.bullets.b3'),
        t('regularizacionExcepcionalPage.slides.slide2.bullets.b4')
      ]
    },
    {
      image: "/images/slides/slide-3.png",
      title: t('regularizacionExcepcionalPage.slides.slide3.title'),
      bullets: [
        t('regularizacionExcepcionalPage.slides.slide3.bullets.b1'),
        t('regularizacionExcepcionalPage.slides.slide3.bullets.b2'),
        t('regularizacionExcepcionalPage.slides.slide3.bullets.b3'),
        t('regularizacionExcepcionalPage.slides.slide3.bullets.b4')
      ]
    },
    {
      image: "/images/slides/slide-4.png",
      title: t('regularizacionExcepcionalPage.slides.slide4.title'),
      bullets: [
        t('regularizacionExcepcionalPage.slides.slide4.bullets.b1'),
        t('regularizacionExcepcionalPage.slides.slide4.bullets.b2'),
        t('regularizacionExcepcionalPage.slides.slide4.bullets.b3'),
        t('regularizacionExcepcionalPage.slides.slide4.bullets.b4')
      ]
    },
    {
      image: "/images/slides/slide-5.png",
      title: t('regularizacionExcepcionalPage.slides.slide5.title'),
      sections: [
        {
          label: t('regularizacionExcepcionalPage.slides.slide5.sections.s1.label'),
          text: t('regularizacionExcepcionalPage.slides.slide5.sections.s1.text')
        },
        {
          label: t('regularizacionExcepcionalPage.slides.slide5.sections.s2.label'),
          text: t('regularizacionExcepcionalPage.slides.slide5.sections.s2.text')
        },
        {
          label: t('regularizacionExcepcionalPage.slides.slide5.sections.s3.label'),
          text: t('regularizacionExcepcionalPage.slides.slide5.sections.s3.text')
        }
      ]
    },
    {
      image: "/images/slides/slide-6.png",
      title: t('regularizacionExcepcionalPage.slides.slide6.title'),
      bullets: [
        t('regularizacionExcepcionalPage.slides.slide6.bullets.b1'),
        t('regularizacionExcepcionalPage.slides.slide6.bullets.b2'),
        t('regularizacionExcepcionalPage.slides.slide6.bullets.b3'),
        t('regularizacionExcepcionalPage.slides.slide6.bullets.b4')
      ]
    },
    {
      image: "/images/slides/slide-7.png",
      title: t('regularizacionExcepcionalPage.slides.slide7.title'),
      description: t('regularizacionExcepcionalPage.slides.slide7.description')
    }
  ], [t, isRTL]);

  const quickFacts = useMemo(() => [
    { label: t('regularizacionExcepcionalPage.quickFacts.validity'), value: t('regularizacionExcepcionalPage.quickFacts.validityValue') },
    { label: t('regularizacionExcepcionalPage.quickFacts.renewal'), value: t('regularizacionExcepcionalPage.quickFacts.renewalValue') },
    { label: t('regularizacionExcepcionalPage.quickFacts.minStay'), value: t('regularizacionExcepcionalPage.quickFacts.minStayValue') },
    { label: t('regularizacionExcepcionalPage.quickFacts.entryDate'), value: t('regularizacionExcepcionalPage.quickFacts.entryDateValue') },
    { label: t('regularizacionExcepcionalPage.quickFacts.work'), value: t('regularizacionExcepcionalPage.quickFacts.workValue') },
    { label: t('regularizacionExcepcionalPage.quickFacts.period'), value: t('regularizacionExcepcionalPage.quickFacts.periodValue') },
  ], [t]);

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="bg-background">
      <SEO titleKey="seo.regularizacion.title" descriptionKey="seo.regularizacion.desc" />
      {/* Hero Section with Slides */}
      <SlideHero slides={slides} />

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
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.whatIs.title') }} />
                <div className={`space-y-4 text-[15px] text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                  <p dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.whatIs.intro1') }} />
                  <p dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.whatIs.intro2') }} />
                  <p dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.whatIs.intro3') }} />
                  <p dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.whatIs.intro4') }} />
                </div>
              </div>
            </ScrollReveal>

            {/* Benefits */}
            <ScrollReveal>
              <div id="benefits">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">{t('regularizacionExcepcionalPage.benefits.title')}</h2>
                <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-xl p-5">
                  <h3 className="font-heading text-base font-bold text-white mb-3">{t('regularizacionExcepcionalPage.benefits.intro')}</h3>
                  <ul className="space-y-2 text-sm text-white/70">
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.legal')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.renewable')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.simplified')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.noContract')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.family')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefits.permanent')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            {/* Alert */}
            <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-accent" />
                <span className="text-[10px] font-bold uppercase text-accent">{t('regularizacionExcepcionalPage.alert.title')}</span>
              </div>
              <p className={`text-sm text-white/70 leading-relaxed mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('regularizacionExcepcionalPage.alert.text')}
              </p>
              <p className={`text-sm font-semibold text-accent ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('regularizacionExcepcionalPage.alert.warning')}
              </p>
            </div>

            {/* Quick Facts */}
            <ScrollReveal>
              <div id="facts">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.quickFacts.title') }} />
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  {quickFacts.map((f, i) => (
                    <div key={i} className={`flex ${i < quickFacts.length - 1 ? "border-b border-white/10" : ""}`}>
                      <div className={`w-1/3 p-4 bg-card/80 backdrop-blur-sm text-white text-sm font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{f.label}</div>
                      <div className={`flex-1 p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{f.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Eligibility */}
            <ScrollReveal>
              <div id="eligibility">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.eligibility.title') }} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-white mb-3">{t('regularizacionExcepcionalPage.eligibility.residence.title')}</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.residence.continuous')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.residence.entry')}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-white mb-3">{t('regularizacionExcepcionalPage.eligibility.criminal.title')}</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.criminal.clean')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.criminal.extension')}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-white mb-3">{t('regularizacionExcepcionalPage.eligibility.legal.title')}</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.legal.noResidence')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.legal.exception')}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="border border-white/10 rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-white mb-3">{t('regularizacionExcepcionalPage.eligibility.age.title')}</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.age.adult')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.eligibility.age.family')}</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="font-heading text-base font-bold text-white mb-4">{t('regularizacionExcepcionalPage.eligibility.exceptions.title')}</h3>
                  <div className="rounded-2xl border border-white/10 overflow-hidden">
                    <div className="grid grid-cols-2">
                      {/* Header */}
                      <div className={`p-4 bg-accent/20 border-b border-r border-white/10 text-white text-sm font-semibold text-center ${isRTL ? 'border-l' : 'border-r'}`}>
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.eligible')}
                      </div>
                      <div className="p-4 bg-card/80 border-b border-white/10 text-white text-sm font-semibold text-center">
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.notEligible')}
                      </div>
                      
                      {/* Row 1 */}
                      <div className={`p-4 bg-accent/5 border-b ${isRTL ? 'border-l' : 'border-r'} border-white/10 text-sm text-white/70 text-center`}>
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.irregular')}
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.current')}
                      </div>
                      
                      {/* Row 2 */}
                      <div className={`p-4 bg-accent/5 border-b ${isRTL ? 'border-l' : 'border-r'} border-white/10 text-sm text-white/70 text-center`}>
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.allNationalities')}
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.ukrainian')}
                      </div>
                      
                      {/* Row 3 */}
                      <div className={`p-4 bg-accent/5 border-b ${isRTL ? 'border-l' : 'border-r'} border-white/10 text-sm text-white/70 text-center`}>
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.minor')}
                      </div>
                      <div className="p-4 bg-card/30 border-b border-white/10 text-sm text-white/70 text-center">
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.serious')}
                      </div>
                      
                      {/* Row 4 */}
                      <div className={`p-4 bg-accent/5 ${isRTL ? 'border-l' : 'border-r'} border-white/10 text-sm text-white/70 text-center`}>
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.entryBefore')}
                      </div>
                      <div className="p-4 bg-card/30 text-sm text-white/70 text-center">
                        {t('regularizacionExcepcionalPage.eligibility.exceptions.entryAfter')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Required Documents */}
            <ScrollReveal>
              <div id="documents">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.documents.title') }} />
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  {/* Header */}
                  <div className="grid grid-cols-3 bg-card/80 backdrop-blur-sm border-b border-white/10">
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.headers.document')}</div>
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.headers.howToGet')}</div>
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.headers.notes')}</div>
                  </div>
                  
                  {/* Row 1 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.form.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.form.how')}</div>
                    <div className={`p-4 text-sm text-accent font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.form.note')}</div>
                  </div>
                  
                  {/* Row 2 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.passport.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.passport.how')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.passport.note')}</div>
                  </div>
                  
                  {/* Row 3 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.proof.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.proof.how')}</div>
                    <div className={`p-4 text-sm text-accent font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.proof.note')}</div>
                  </div>
                  
                  {/* Row 4 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.criminal.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.criminal.how')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.criminal.note')}</div>
                  </div>
                  
                  {/* Row 5 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.photos.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.photos.how')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.photos.note')}</div>
                  </div>
                  
                  {/* Row 6 */}
                  <div className="grid grid-cols-3">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.fee.doc')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.fee.how')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.documents.rows.fee.note')}</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Strongest Residence Proofs */}
            <ScrollReveal>
              <div id="proofs">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.proofs.title') }} />
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-4 bg-accent/10 border border-accent/30 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                    <p className={`text-sm text-white/90 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p1')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                    <p className={`text-sm text-white/70 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p2')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                    <p className={`text-sm text-white/70 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p3')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">4</div>
                    <p className={`text-sm text-white/70 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p4')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">5</div>
                    <p className={`text-sm text-white/70 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p5')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold flex-shrink-0">6</div>
                    <p className={`text-sm text-white/70 pt-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.proofs.p6')}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Application Steps */}
            <ScrollReveal>
              <div id="steps">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.steps.title') }} />
                <div className="space-y-6">
                  {/* Step 1 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">1</div>
                      <div>
                        <h3 className={`font-heading text-base font-bold text-white mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step1.title')}</h3>
                        <p className={`text-xs text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step1.time')}</p>
                      </div>
                    </div>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'pr-14' : 'pl-14'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step1.tasks.t1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step1.tasks.t2')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step1.tasks.t3')}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 2 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">2</div>
                      <div>
                        <h3 className={`font-heading text-base font-bold text-white mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step2.title')}</h3>
                        <p className={`text-xs text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step2.time')}</p>
                      </div>
                    </div>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'pr-14' : 'pl-14'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step2.tasks.t1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step2.tasks.t2')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step2.tasks.t3')}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 3 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">3</div>
                      <div>
                        <h3 className={`font-heading text-base font-bold text-white mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step3.title')}</h3>
                        <p className={`text-xs text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step3.time')}</p>
                      </div>
                    </div>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'pr-14' : 'pl-14'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step3.tasks.t1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step3.tasks.t2')}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 4 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">4</div>
                      <div>
                        <h3 className={`font-heading text-base font-bold text-white mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step4.title')}</h3>
                        <p className={`text-xs text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step4.time')}</p>
                      </div>
                    </div>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'pr-14' : 'pl-14'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step4.tasks.t1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step4.tasks.t2')}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Step 5 */}
                  <div className="border border-white/10 rounded-2xl p-6 bg-card/30">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-10 h-10 rounded-full bg-accent text-white flex items-center justify-center text-base font-bold flex-shrink-0">5</div>
                      <div>
                        <h3 className={`font-heading text-base font-bold text-white mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step5.title')}</h3>
                        <p className={`text-xs text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.steps.step5.time')}</p>
                      </div>
                    </div>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'pr-14' : 'pl-14'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step5.tasks.t1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.steps.step5.tasks.t2')}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Official Timeline */}
            <ScrollReveal>
              <div id="timeline">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  {t('regularizacionExcepcionalPage.timeline.title')}
                </h2>
                <div className="rounded-2xl border border-white/10 overflow-hidden">
                  {/* Header */}
                  <div className="grid grid-cols-3 bg-card/80 backdrop-blur-sm border-b border-white/10">
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.headers.date')}</div>
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.headers.event')}</div>
                    <div className={`p-4 text-white text-sm font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.headers.action')}</div>
                  </div>
                  
                  {/* Row 1 */}
                  <div className="grid grid-cols-3 border-b border-white/10 bg-accent/5">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r1.date')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r1.event')}</div>
                    <div className={`p-4 text-sm text-accent font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r1.action')}</div>
                  </div>
                  
                  {/* Row 2 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r2.date')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r2.event')}</div>
                    <div className={`p-4 text-sm text-accent font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r2.action')}</div>
                  </div>
                  
                  {/* Row 3 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r3.date')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r3.event')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r3.action')}</div>
                  </div>
                  
                  {/* Row 4 */}
                  <div className="grid grid-cols-3 border-b border-white/10">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r4.date')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r4.event')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r4.action')}</div>
                  </div>
                  
                  {/* Row 5 */}
                  <div className="grid grid-cols-3">
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r5.date')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'border-l' : 'border-r'} border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r5.event')}</div>
                    <div className={`p-4 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.timeline.rows.r5.action')}</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Immediate Benefits */}
            <ScrollReveal>
              <div id="benefits-after">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  {t('regularizacionExcepcionalPage.benefitsAfter.title')}
                </h2>
                <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-6 border border-accent/30">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-white/90">
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b1')}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b2')}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b3')}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b4')}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b5')}</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b6')}</span>
                    </li>
                    <li className="flex items-start gap-3 md:col-span-2">
                      <span className="text-accent text-lg flex-shrink-0">✓</span>
                      <span className={isRTL ? 'text-right' : 'text-left'}>{t('regularizacionExcepcionalPage.benefitsAfter.b7')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </ScrollReveal>

            {/* Common Mistakes */}
            <ScrollReveal>
              <div id="mistakes">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10">
                  {t('regularizacionExcepcionalPage.mistakes.title')}
                </h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m1')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m2')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m3')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m4')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m5')}</p>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <span className="text-red-500 text-lg flex-shrink-0">✗</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('regularizacionExcepcionalPage.mistakes.m6')}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Latest Updates */}
            <ScrollReveal>
              <div id="updates">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.updates.title') }} />
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.updates.u1') }} />
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.updates.u2') }} />
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.updates.u3') }} />
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-card/30 border border-white/10 rounded-xl">
                    <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.updates.u4') }} />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* FAQ */}
            <ScrollReveal>
              <div id="faq">
                <h2 className="font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/10" dangerouslySetInnerHTML={{ __html: t('regularizacionExcepcionalPage.faq.title') }} />
                <div className="space-y-0">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num, index) => (
                    <div key={num} className={`${index < 9 ? 'border-b border-white/10' : ''} py-5`}>
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">{isRTL ? '؟' : '?'}</div>
                        <h3 className={`font-heading text-base font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>{t(`regularizacionExcepcionalPage.faq.q${num}.q`)}</h3>
                      </div>
                      <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'pr-10 text-right' : 'pl-10 text-left'}`}>{t(`regularizacionExcepcionalPage.faq.q${num}.a`)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
            </div>

            {/* Sidebar */}
            <Sidebar isRTL={isRTL} t={t} lang={lang} />
          </div>
        </div>
      </section>

      <CTAStrip 
        title={t('regularizacionExcepcionalPage.cta.title')} 
        highlight={t('regularizacionExcepcionalPage.cta.highlight')} 
        buttonText={t('cta.button')}
      />
    </div>
  );
}








