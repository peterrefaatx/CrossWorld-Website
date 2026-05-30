import { AnimatedButton } from "@/components/ui/animated-button";

import { AnimatedH2 } from "@/components/ui/animated-title";

import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";

import { memo } from "react";

import { useTranslation } from 'react-i18next';

import { useParams } from 'react-router-dom';

import { SOCIAL_LINKS, WHATSAPP_MESSAGES } from "@/config/constants";



function CTAStrip({ title, highlight, buttonText }) {

  const { t, i18n } = useTranslation();

  const { lang } = useParams();

  const isRTL = i18n.language === 'ar';

  

  // Use translation if no props provided

  const finalTitle = title || t('cta.title');

  const finalHighlight = highlight || t('cta.highlight');

  const finalButtonText = buttonText || t('cta.button');

  

  const whatsappUrl = `${SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(WHATSAPP_MESSAGES.default)}`;



  return (

    <section dir={isRTL ? "rtl" : "ltr"} className="py-20 bg-gradient-to-b from-background/95 via-card/60 to-card relative overflow-hidden">

      <div className="absolute inset-0 bg-radial-glow opacity-50"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">

        <div className={`flex flex-col lg:flex-row items-center justify-between gap-8 text-center ${isRTL ? 'lg:text-right' : 'lg:text-left'} relative`}>

          

          <div className="max-w-2xl relative z-10">

            {/* Section header with orange background */}

            <div className="w-full relative overflow-hidden rounded-2xl bg-gradient-to-r from-accent/5 via-accent/10 to-accent/5 backdrop-blur-sm border border-accent/10 mb-6">

              <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-accent/10 to-accent/5 animate-gradient-x" />

              <div className="relative px-6 py-8 sm:px-8 sm:py-10">

                <AnimatedH2 

                  variant="zoom-blur"

                  className="font-heading text-2xl lg:text-4xl font-bold text-foreground dark:text-white leading-tight dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]"

                >

                  {finalTitle}{" "}

                  <span className="text-accent">{finalHighlight}</span>

                </AnimatedH2>

              </div>

            </div>

            <p className="text-muted-foreground dark:text-muted-foreground text-base lg:text-lg mb-4">

              {t('cta.description')}

            </p>



          </div>

          

          <div className={`flex flex-col items-center gap-3`}>

            <AnimatedButton to={`/${lang}/contact`} className="text-lg font-bold px-10 py-5">

              <span className="flex items-center gap-2">

                {finalButtonText}

                {isRTL ? (

                  <ArrowLeft className="w-5 h-5" />

                ) : (

                  <ArrowRight className="w-5 h-5" />

                )}

              </span>

            </AnimatedButton>

            {/* WhatsApp secondary link */}

            <a

              href={whatsappUrl}

              target="_blank"

              rel="noopener noreferrer"

              className="inline-flex items-center gap-2 text-sm text-muted-foreground dark:text-white/60 hover:text-green-500 dark:hover:text-green-400 transition-colors duration-200"

            >

              <MessageCircle className="w-4 h-4" />

              {isRTL ? 'أو تواصل عبر واتساب مباشرة' : 'Or chat on WhatsApp'}

            </a>

          </div>

        </div>

      </div>

    </section>

  );

}



export default memo(CTAStrip);



