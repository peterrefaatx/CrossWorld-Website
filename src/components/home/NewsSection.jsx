import { memo, useMemo } from "react";
import articles from "@/data/articles";
import { useTranslation } from 'react-i18next';
import { AnimatedH2 } from "@/components/ui/animated-title";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";

function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const isRTL = currentLang === 'ar';

  const articlesData = useMemo(() =>
    [...articles]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 4)
      .map((article) => ({
        id: article.id.toString(),
        title: article.title,
        excerpt: article.content.substring(0, 130) + "…",
        href: `/${currentLang}/article/${article.id}`,
        image: article.image,
        date: article.created_at,
      })), [currentLang]
  );

  const featured = articlesData[0];
  const grid = articlesData.slice(1, 4);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(isRTL ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="bg-gradient-to-b from-card/50 via-card to-background/80 relative overflow-hidden py-20"
    >
      {/* Section header */}
      <div className="container mx-auto px-4 mb-10 md:mb-14 flex flex-col items-center text-center gap-4 max-w-3xl">
        <AnimatedH2
          variant="zoom-blur"
          delay={0.1}
          className="text-2xl font-bold md:text-4xl lg:text-5xl font-heading leading-tight text-[#032c48] dark:text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
        >
          {t('news.title')}
        </AnimatedH2>
        <p className="text-muted-foreground dark:text-muted-foreground text-base md:text-lg leading-relaxed">
          {t('news.description')}
        </p>
      </div>

      <div className="container mx-auto px-4">
        {/* Featured Article — large card */}
        {featured && (
          <ScrollReveal delay={0}>
            <a
              href={featured.href}
              className="group block rounded-2xl overflow-hidden relative mb-8 h-[320px] sm:h-[420px] luxury-border shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <img
                src={featured.image}
                alt={featured.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

              {/* Featured label */}
              <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'}`}>
                <span className="bg-accent text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                  {isRTL ? 'أبرز الأخبار' : 'Featured'}
                </span>
              </div>

              <div className={`absolute bottom-0 inset-x-0 p-6 md:p-8 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(featured.date)}
                </div>
                <h3 className="font-heading text-xl md:text-2xl lg:text-3xl font-bold mb-3 leading-snug line-clamp-2">
                  {featured.title}
                </h3>
                <p className="text-white/80 text-sm md:text-base line-clamp-2 mb-4 max-w-2xl">
                  {featured.excerpt}
                </p>
                <span className="inline-flex items-center gap-2 text-accent text-sm font-semibold group-hover:gap-3 transition-all duration-200">
                  {isRTL ? (
                    <><ArrowLeft className="w-4 h-4" /> {t('services.readMore')}</>
                  ) : (
                    <>{t('services.readMore')} <ArrowRight className="w-4 h-4" /></>
                  )}
                </span>
              </div>
            </a>
          </ScrollReveal>
        )}

        {/* 3-card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {grid.map((article, i) => (
            <ScrollReveal key={article.id} delay={i * 0.1}>
              <a
                href={article.href}
                className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1 hover:shadow-xl transition-all duration-300 h-full"
              >
                <div className="relative h-48 overflow-hidden flex-shrink-0">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>
                <div className={`flex flex-col flex-1 p-5 ${isRTL ? 'text-right' : 'text-left'}`}>
                  <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                    <Calendar className="w-3 h-3" />
                    {formatDate(article.date)}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                    {article.excerpt}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-accent text-sm font-semibold">
                    {isRTL ? (
                      <><ArrowLeft className="w-4 h-4" /> {t('services.readMore')}</>
                    ) : (
                      <>{t('services.readMore')} <ArrowRight className="w-4 h-4" /></>
                    )}
                  </div>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(NewsSection);
