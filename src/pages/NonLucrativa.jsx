import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { memo, useMemo } from "react";
import ScrollReveal from "../components/ui/ScrollReveal";
import SEO from "../components/SEO";
import CTAStrip from "../components/home/CTAStrip";
import { AlertTriangle } from "lucide-react";
import ParticleBackground from "../components/ui/ParticleBackground";
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

// Sidebar component
function Sidebar({ isRTL, t, lang }) {
  const tocItems = [
    { id: "what-is", label: t('nonLucrativa.sidebar.toc.whatIs') },
    { id: "facts", label: t('nonLucrativa.sidebar.toc.facts') },
    { id: "eligibility", label: t('nonLucrativa.sidebar.toc.eligibility') },
    { id: "paths", label: t('nonLucrativa.sidebar.toc.paths') },
    { id: "notes", label: t('nonLucrativa.sidebar.toc.notes') },
    { id: "faq", label: t('nonLucrativa.sidebar.toc.faq') },
  ];

  return (
  <aside className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block">
    {/* CTA Card */}
    <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />
      <h3 className="font-heading text-base font-bold text-white mb-3 pb-3 border-b border-white/10">{t('nonLucrativa.sidebar.cta.title')}</h3>
      <p className="text-sm text-white/60 leading-relaxed mb-5">{t('nonLucrativa.sidebar.cta.desc')}</p>
      <Link to={`/${lang}/contact`} className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">
        {t('nonLucrativa.sidebar.cta.button')}
      </Link>
      <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">
        {t('nonLucrativa.sidebar.cta.whatsapp')}
      </a>
    </div>

    {/* TOC */}
    <div className="glass-card rounded-2xl p-6 border border-white/10">
      <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('nonLucrativa.sidebar.toc.title')}</h3>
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
      <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">{t('nonLucrativa.sidebar.contact.title')}</h3>
      <div className="space-y-3">
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.sidebar.contact.whatsapp')}</div>
          <div className={`text-xs font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">+34 624 78 35 98</div>
        </div>
        <div>
          <div className={`text-[9px] font-bold uppercase text-accent mb-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.sidebar.contact.email')}</div>
          <div className={`text-[11px] font-semibold text-white ${isRTL ? 'text-right' : 'text-left'}`} dir="ltr">info@crossworldspain.com</div>
        </div>
      </div>
    </div>
  </aside>
);
}

function NonLucrativa() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const isRTL = i18n.language === 'ar';
  
  const heroStats = useMemo(() => [
    { value: isRTL ? "١ سنة" : "1 year", label: t('nonLucrativa.hero.stats.validity') },
    { value: isRTL ? "٢٨٬٨٠٠€" : "€28,800", label: t('nonLucrativa.hero.stats.income') },
    { value: isRTL ? "٠٪" : "0%", label: t('nonLucrativa.hero.stats.work') },
    { value: isRTL ? "٢٩ دولة" : "29 countries", label: t('nonLucrativa.hero.stats.freedom') },
  ], [t, isRTL]);

  const quickFacts = useMemo(() => [
    { label: t('nonLucrativa.quickFacts.validity'), value: t('nonLucrativa.quickFacts.validityValue') },
    { label: t('nonLucrativa.quickFacts.renewal'), value: t('nonLucrativa.quickFacts.renewalValue') },
    { label: t('nonLucrativa.quickFacts.minIncome'), value: t('nonLucrativa.quickFacts.minIncomeValue') },
    { label: t('nonLucrativa.quickFacts.work'), value: t('nonLucrativa.quickFacts.workValue') },
    { label: t('nonLucrativa.quickFacts.conversion'), value: t('nonLucrativa.quickFacts.conversionValue') },
  ], [t]);

  const faqs = useMemo(() => [
    { q: t('nonLucrativa.faq.q1.q'), a: t('nonLucrativa.faq.q1.a') },
    { q: t('nonLucrativa.faq.q2.q'), a: t('nonLucrativa.faq.q2.a') },
    { q: t('nonLucrativa.faq.q3.q'), a: t('nonLucrativa.faq.q3.a') },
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
      <SEO titleKey="seo.nonLucrativa.title" descriptionKey="seo.nonLucrativa.desc" />
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden h-screen flex items-center">
        {/* Particle Background */}
        <ParticleBackground 
          imageUrl="/images/Elegant_retired_couple_202604220537.jpeg" 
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
                  <span className="text-accent inline-block mt-6">Non-Lucrativa</span>
                </>
              ) : (
                <>
                  <span className="text-accent inline-block">Non-Lucrativa</span> <br />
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
              {/* What is Non Lucrativa */}
              <ScrollReveal>
                <div id="what-is">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('nonLucrativa.whatIs.title').split('Non-Lucrativa')[0]}<span className="text-accent">Non-Lucrativa</span>{t('nonLucrativa.whatIs.title').split('Non-Lucrativa')[1]}
                  </h2>
                  <div className={`space-y-4 text-[15px] text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                    <p>
                      {t('nonLucrativa.whatIs.intro1')}
                    </p>
                    <p>
                      {t('nonLucrativa.whatIs.intro2')}
                    </p>
                    <ul className={`space-y-2 text-sm ${isRTL ? 'pr-6' : 'pl-6'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.whatIs.types.savings')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.whatIs.types.investors')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.whatIs.types.retirees')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.whatIs.types.passive')}</span>
                      </li>
                    </ul>
                    <p>
                      {t('nonLucrativa.whatIs.conclusion')}
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Benefits */}
              <ScrollReveal>
                <div id="benefits">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.benefits.title')}</h2>
                  <div className="bg-card/50 backdrop-blur-sm rounded-xl p-5 border border-white/10">
                    <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.benefits.intro')}</h3>
                    <ul className={`space-y-2 text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.legal')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.noWork')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.renewal')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.schengen')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.family')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-accent mt-1">•</span>
                        <span>{t('nonLucrativa.benefits.conversion')}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </ScrollReveal>

              {/* Alert */}
              <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
                <div className={`flex items-center gap-2 mb-2 ${isRTL ? 'flex-row' : 'flex-row'}`}>
                  <AlertTriangle className="w-4 h-4 text-accent" />
                  <span className="text-[10px] font-bold uppercase text-accent">{t('nonLucrativa.alert.title')}</span>
                </div>
                <p className={`text-sm text-white/80 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                  {t('nonLucrativa.alert.text')}
                </p>
              </div>

              {/* Quick Facts */}
              <ScrollReveal>
                <div id="facts">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('nonLucrativa.quickFacts.title')}
                  </h2>
                  {quickFactsTable}
                </div>
              </ScrollReveal>

              {/* Eligibility */}
              <ScrollReveal>
                <div id="eligibility">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('nonLucrativa.eligibility.title')}
                  </h2>
                  <p className={`text-[15px] text-white/70 leading-relaxed mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.intro')}</p>

                  <h3 className={`font-heading text-base font-bold text-white mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.financial.title')}</h3>
                  <div className="rounded-2xl border border-white/10 overflow-hidden mb-4">
                    <div className="flex bg-card/80 backdrop-blur-sm text-white text-xs font-semibold">
                      <div className={`flex-1 p-3 text-center ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.financial.tableHeaders.family')}</div>
                      <div className={`flex-1 p-3 text-center ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.financial.tableHeaders.annual')}</div>
                    </div>
                    {[
                      [t('nonLucrativa.eligibility.financial.rows.main'), isRTL ? "٢٨٬٨٠٠€" : "€28,800"],
                      [t('nonLucrativa.eligibility.financial.rows.spouse'), isRTL ? "٧٬٢٠٠€" : "€7,200"],
                      [t('nonLucrativa.eligibility.financial.rows.child'), isRTL ? "+ ٧٬٢٠٠€" : "+ €7,200"],
                    ].map((row, i) => (
                      <div key={i} className={`flex text-sm ${i % 2 === 0 ? "bg-card/30" : "bg-card/10"}`}>
                        <div className={`flex-1 p-3 text-center text-white font-medium ${isRTL ? 'text-right' : 'text-left'}`}>{row[0]}</div>
                        <div className={`flex-1 p-3 text-center text-accent font-bold ${isRTL ? 'text-right' : 'text-left'}`}>{row[1]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 mb-6 border border-white/10">
                    <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.financial.tip')}</p>
                  </div>

                  <h3 className={`font-heading text-base font-bold text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.eligibility.basic.title')}</h3>
                  <ul className={`list-disc ${isRTL ? 'pr-6 text-right' : 'pl-6 text-left'} space-y-2 text-sm text-white/70 leading-relaxed`}>
                    <li>{t('nonLucrativa.eligibility.basic.passport')}</li>
                    <li>{t('nonLucrativa.eligibility.basic.income')}</li>
                    <li>{t('nonLucrativa.eligibility.basic.insurance')}</li>
                    <li>{t('nonLucrativa.eligibility.basic.criminal')}</li>
                    <li>{t('nonLucrativa.eligibility.basic.medical')}</li>
                  </ul>
                </div>
              </ScrollReveal>

              {/* Path */}
              <ScrollReveal>
                <div id="paths">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.paths.title')}</h2>
                  <div className="bg-accent/10 border border-accent/30 rounded-xl p-5 mb-4">
                    <div className={`flex items-center gap-2 mb-2 ${isRTL ? 'flex-row' : 'flex-row'}`}>
                      <AlertTriangle className="w-4 h-4 text-accent" />
                      <span className={`text-sm font-bold text-accent ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.paths.alert')}</span>
                    </div>
                  </div>
                  <div className="glass-card border-t-4 border-t-white/30 rounded-2xl p-6">
                    <span className={`text-[10px] font-bold uppercase text-white/70 mb-2 block ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.paths.only.label')}</span>
                    <h4 className={`font-heading text-base font-bold text-white mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.paths.only.title')}</h4>
                    <p className={`text-sm text-white/70 leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.paths.only.desc')}</p>
                  </div>
                </div>
              </ScrollReveal>

              {/* Important Notes */}
              <ScrollReveal>
                <div id="notes">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.notes.title')}</h2>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.notes.noWork')}</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.notes.conversion')}</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.notes.maintain')}</p>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-card/30 rounded-xl border border-white/10">
                      <span className="text-accent text-lg flex-shrink-0">•</span>
                      <p className={`text-sm text-white/70 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.notes.permanent')}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* FAQ */}
              <ScrollReveal>
                <div id="faq">
                  <h2 className={`font-heading text-xl font-bold text-white mb-5 pb-3 border-b-2 border-white/20 ${isRTL ? 'text-right' : 'text-left'}`}>{t('nonLucrativa.faq.title')}</h2>
                  <div className="space-y-0">
                    {faqs.map((f, i) => (
                      <div key={i} className="border-b border-white/10 py-5">
                        <div className={`flex items-start gap-3 mb-2 ${isRTL ? 'flex-row' : 'flex-row'}`}>
                          <div className="w-7 h-7 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold flex-shrink-0">?</div>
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
        title={t('nonLucrativa.cta.title')} 
        highlight={t('nonLucrativa.cta.highlight')}
        buttonText={t('cta.button')}
      />
    </div>
  );
}

export default memo(NonLucrativa);
