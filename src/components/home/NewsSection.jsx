import { memo, useMemo } from "react";
import articles from "@/data/articles";
import { useTranslation } from 'react-i18next';
import { AnimatedH2 } from "@/components/ui/animated-title";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";

function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const isRTL = currentLang === 'ar';

  const sortedArticles = useMemo(() =>
    [...articles]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    []
  );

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

      <div className="container mx-auto px-12 md:px-16 relative">
        <ScrollReveal>
          <Carousel
            opts={{
              direction: isRTL ? 'rtl' : 'ltr',
              align: 'start',
              loop: sortedArticles.length > 3,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {sortedArticles.map((article) => (
                <CarouselItem key={article.id} className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3">
                  <a
                    href={`/${currentLang}/article/${article.id}`}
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
                        {formatDate(article.created_at)}
                      </div>
                      <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                        {article.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                        {article.content.substring(0, 130) + "…"}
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
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:inline-flex" />
            <CarouselNext className="hidden md:inline-flex" />
          </Carousel>
        </ScrollReveal>
      </div>
    </div>
  );
}

export default memo(NewsSection);
