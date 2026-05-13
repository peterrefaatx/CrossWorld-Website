import { AnimatedButton } from "@/components/ui/animated-button";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { memo } from "react";
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

function CTAStrip({ title, highlight, buttonText }) {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const isRTL = i18n.language === 'ar';
  
  // Use translation if no props provided
  const finalTitle = title || t('cta.title');
  const finalHighlight = highlight || t('cta.highlight');
  const finalButtonText = buttonText || t('cta.button');
  
  return (
    <section dir={isRTL ? "rtl" : "ltr"} className="py-16 bg-gradient-to-b from-background/95 via-card/60 to-card relative overflow-hidden">
      <div className="absolute inset-0 bg-radial-glow opacity-50"></div>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className={`flex flex-col lg:flex-row items-center justify-between gap-8 text-center ${isRTL ? 'lg:text-right' : 'lg:text-left'} relative`}>
          
          <div className="max-w-2xl relative z-10">
            <AnimatedH2 
              variant="zoom-blur"
              className="font-changa text-2xl lg:text-4xl font-bold text-[#032c48] dark:text-white mb-4 leading-tight drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
            >
              {finalTitle}{" "}
              <span className="text-accent">{finalHighlight}</span>
            </AnimatedH2>
            <p className="text-[#0a5a8a] dark:text-muted-foreground text-base lg:text-lg">
              {t('cta.description')}
            </p>
          </div>
          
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
        </div>
      </div>
    </section>
  );
}

export default memo(CTAStrip);

