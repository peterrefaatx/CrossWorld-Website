import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { memo, useMemo } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import SEO from "../components/SEO";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";
import ParticleBackground from "../components/ui/ParticleBackground";
import { useTranslation } from 'react-i18next';

// Sidebar component
function Sidebar({ isRTL, t, lang }) {
  const tocItems = [
    { id: "what-is", label: t('arraigoSocioformativoPage.sidebar.toc.whatIs') },
    { id: "benefits", label: t('arraigoSocioformativoPage.sidebar.toc.benefits') },
    { id: "facts", label: t('arraigoSocioformativoPage.sidebar.toc.facts') },
    { id: "eligibility", label: t('arraigoSocioformativoPage.sidebar.toc.eligibility') },
    { id: "checklist", label: t('arraigoSocioformativoPage.sidebar.toc.checklist') },
    { id: "notes", label: t('arraigoSocioformativoPage.sidebar.toc.notes') },
    { id: "faq", label: t('arraigoSocioformativoPage.sidebar.toc.faq') },
  ];

  return (
  <aside className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block">
    {/* CTA Card */}
    <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />
      <h3 className={`font-heading text-base font-bold text-white mb-3 pb-3 border-b border-white/10 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.cta.title')}</h3>
      <p className={`text-sm text-white/60 leading-relaxed mb-5 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.cta.desc')}</p>
      <Link to={`/${lang}/contact`} className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">
        {t('arraigoSocioformativoPage.sidebar.cta.button')}
      </Link>
      <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">
        {t('arraigoSocioformativoPage.sidebar.cta.whatsapp')}
      </a>
    </div>

    {/* TOC */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className={`font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.toc.title')}</h3>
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
      <h3 className={`font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.contact.title')}</h3>
      <div className="space-y-3">
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.contact.whatsapp')}</div>
          <div className={`text-xs font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">+34 624 78 35 98</div>
        </div>
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.sidebar.contact.email')}</div>
          <div className={`text-[11px] font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">info@crossworldspain.com</div>
        </div>
      </div>
    </div>
  </aside>
);
}

function ArraigoSocioformativo() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const isRTL = i18n.language === 'ar';

  const heroStats = [
    { value: isRTL ? "١ سنة" : "1 year", label: t('arraigoSocioformativoPage.hero.stats.validity') },
    { value: t('arraigoSocioformativoPage.hero.training'), label: t('arraigoSocioformativoPage.hero.stats.requirement') },
    { value: isRTL ? "٢ سنة" : "2 years", label: t('arraigoSocioformativoPage.hero.stats.presence') },
    { value: isRTL ? "٣٠ ساعة" : "30 hours", label: t('arraigoSocioformativoPage.hero.stats.work') },
  ];

  const quickFacts = [
    { label: t('arraigoSocioformativoPage.quickFacts.validity'), value: t('arraigoSocioformativoPage.quickFacts.validityValue') },
    { label: t('arraigoSocioformativoPage.quickFacts.renewal'), value: t('arraigoSocioformativoPage.quickFacts.renewalValue') },
    { label: t('arraigoSocioformativoPage.quickFacts.presence'), value: t('arraigoSocioformativoPage.quickFacts.presenceValue') },
    { label: t('arraigoSocioformativoPage.quickFacts.work'), value: t('arraigoSocioformativoPage.quickFacts.workValue') },
    { label: t('arraigoSocioformativoPage.quickFacts.processing'), value: t('arraigoSocioformativoPage.quickFacts.processingValue') },
    { label: t('arraigoSocioformativoPage.quickFacts.location'), value: t('arraigoSocioformativoPage.quickFacts.locationValue') },
  ];

  const steps = [
    { title: t('arraigoSocioformativoPage.steps.step1.title'), desc: t('arraigoSocioformativoPage.steps.step1.desc') },
    { title: t('arraigoSocioformativoPage.steps.step2.title'), desc: t('arraigoSocioformativoPage.steps.step2.desc') },
    { title: t('arraigoSocioformativoPage.steps.step3.title'), desc: t('arraigoSocioformativoPage.steps.step3.desc') },
    { title: t('arraigoSocioformativoPage.steps.step4.title'), desc: t('arraigoSocioformativoPage.steps.step4.desc') },
    { title: t('arraigoSocioformativoPage.steps.step5.title'), desc: t('arraigoSocioformativoPage.steps.step5.desc') },
  ];

  const faqs = [
    { q: t('arraigoSocioformativoPage.faq.q1.q'), a: t('arraigoSocioformativoPage.faq.q1.a') },
    { q: t('arraigoSocioformativoPage.faq.q2.q'), a: t('arraigoSocioformativoPage.faq.q2.a') },
    { q: t('arraigoSocioformativoPage.faq.q3.q'), a: t('arraigoSocioformativoPage.faq.q3.a') },
  ];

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
      <SEO titleKey="seo.arraigoSocioformativo.title" descriptionKey="seo.arraigoSocioformativo.desc" />
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden h-screen flex items-center">
        {/* Particle Background */}
        <ParticleBackground 
          imageUrl="/images/Young_professional_student_202604220537.jpeg" 
          intensity="medium"
        />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.h1 
              className="font-heading text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white mb-8 drop-shadow-lg text-center leading-[1.2]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {isRTL ? (
                <>
                  إقامة <br />
                  <span className="text-accent inline-block mt-6">Arraigo Socioformativo</span>
                </>
              ) : (
                <>
                  <span className="text-accent inline-block">Arraigo Socioformativo</span> <br />
                  Residence
                </>
              )}
            </motion.h1>
            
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
                    className="text-xl lg:text-2xl font-bold text-accent drop-shadow-[0_0_20px_rgba(234,88,12,0.6)] mb-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                  >
                    {s.value}
                  </motion.div>
                  <div className="text-xs lg:text-sm font-medium text-white leading-tight">{s.label}</div>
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
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('arraigoSocioformativoPage.whatIs.title') }} />
                  <div className={`space-y-4 text-[15px] text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                    <p>{t('arraigoSocioformativoPage.whatIs.intro1')}</p>
                    <p>{t('arraigoSocioformativoPage.whatIs.intro2')}</p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Benefits */}
              <ScrollReveal>
                <div id="benefits">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.benefits.title')}</h2>
                  <div className="bg-card/50 backdrop-blur-sm rounded-xl p-5 border border-white/10">
                    <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.benefits.intro')}</h3>
                    <ul className="space-y-2 text-sm text-white/70">
                      <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.benefits.legal')}</span>
                      </li>
                      <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.benefits.work')}</span>
                      </li>
                      <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.benefits.training')}</span>
                      </li>
                      <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.benefits.renewal')}</span>
                      </li>
                      <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                        <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.benefits.regularize')}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </ScrollReveal>

              {/* Alert */}
              <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
                <div className={`flex items-center gap-2 mb-2 ${isRTL ? '' : 'flex-row-reverse justify-end'}`}>
                  <AlertTriangle className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-bold uppercase text-accent">{t('arraigoSocioformativoPage.alert.title')}</span>
                </div>
                <p className={`text-sm text-white/80 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('arraigoSocioformativoPage.alert.text')}
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('arraigoSocioformativoPage.quickFacts.title') }} />
                  {quickFactsTable}
                </div>
              </ScrollReveal>

              {/* Eligibility */}
              <ScrollReveal>
                <div id="eligibility">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`} dangerouslySetInnerHTML={{ __html: t('arraigoSocioformativoPage.eligibility.title') }} />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                      <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.eligibility.general.title')}</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.general.notEU')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.general.presence')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.general.training')}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-card/50 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                      <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.eligibility.criminal.title')}</h3>
                      <ul className="space-y-2 text-sm text-white/70">
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.criminal.clean')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.criminal.noBan')}</span>
                        </li>
                        <li className={`flex gap-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <span className={`text-accent mt-1 ${isRTL ? '' : 'order-first'}`}>•</span>
                          <span className={isRTL ? 'text-right' : 'text-left'}>{t('arraigoSocioformativoPage.eligibility.criminal.noDeportation')}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Steps */}
              <ScrollReveal>
                <div id="checklist">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.steps.title')}</h2>
                  <div className="space-y-4">
                    {steps.map((step, i) => (
                      <div key={i} className={`flex gap-4 items-start ${isRTL ? '' : 'flex-row'}`}>
                        <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <div>
                          <strong className={`text-white text-[15px] block mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{step.title}</strong>
                          <span className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{step.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Important Notes */}
              <ScrollReveal>
                <div id="notes">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.notes.title')}</h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.notes.outside')}</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.notes.training')}</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-xl lg:text-2xl flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.notes.workLimit')}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* FAQ */}
              <ScrollReveal>
                <div id="faq">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('arraigoSocioformativoPage.faq.title')}</h2>
                  <div className="space-y-0">
                    {faqs.map((f, i) => (
                      <div key={i} className="border-b border-white/10 py-5">
                        <div className={`flex gap-3 mb-2 items-start ${isRTL ? '' : 'flex-row'}`}>
                          <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">{isRTL ? '؟' : '?'}</div>
                          <h3 className={`font-heading text-base font-bold text-white ${isRTL ? 'text-right' : 'text-left'}`}>{f.q}</h3>
                        </div>
                        <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'pr-10 text-right' : 'pl-10 text-left'}`}>{f.a}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>

            <Sidebar isRTL={isRTL} t={t} lang={lang} />
          </div>
        </div>
      </section>

      <CTAStrip 
        title={t('arraigoSocioformativoPage.cta.title')} 
        highlight={t('arraigoSocioformativoPage.cta.highlight')}
        buttonText={t('cta.button')}
      />
    </div>
  );
}

export default memo(ArraigoSocioformativo);
