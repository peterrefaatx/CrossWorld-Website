import { memo, useMemo, useState, useEffect } from "react";
import { articles, rss } from "@/api/apiClient";
import staticArticles from "@/data/articles";
import { useTranslation } from 'react-i18next';
import { Link } from "react-router-dom";
import { AnimatedH2 } from "@/components/ui/animated-title";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getArticleTitle, getArticleContent as getLocalizedContent } from "@/utils/getLocalizedContent";
function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const isRTL = currentLang === 'ar';
  const [articlesData, setArticlesData] = useState([]);
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        const [articlesResult, rssResult, paraResult] = await Promise.allSettled([
          articles.getPublished(),
          rss.getSpainInArabic(),
          rss.getParaInmigrantes()
        ]);

        if (articlesResult.status === "fulfilled") {
          setArticlesData(articlesResult.value);
        } else {
          console.warn('Failed to load articles from API, falling back to static data:', articlesResult.reason);
          setArticlesData(staticArticles);
        }

        if (rssResult.status === "fulfilled") {
          setRssData(rssResult.value.articles || []);
        } else {
          console.error('Failed to load RSS feed:', rssResult.reason);
          setRssData([]);
        }

        if (paraResult.status === "fulfilled") {
          setParaData(paraResult.value.articles || []);
        } else {
          console.error('Failed to load Para Inmigrantes feed:', paraResult.reason);
          setParaData([]);
        }
        setError(null);
      } catch (err) {
        console.error('Error loading data for homepage news:', err);
        setArticlesData(staticArticles);
        setRssData([]);
        setParaData([]);
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(isRTL ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const isRssArticle = (article) => article.source === 'espanaenarabe.com';
  const isParaArticle = (article) => article.source === 'parainmigrantes.info';
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);

  const sortedArticles = useMemo(() => {
    const combined = [...articlesData, ...rssData, ...paraData];
    return combined.sort((a, b) => {
      const dateA = new Date(a.created_at || a.pubDate);
      const dateB = new Date(b.created_at || b.pubDate);
      return dateB - dateA;
    });
  }, [articlesData, rssData, paraData]);

  // Ensure variety: pick articles from different sources
  const { featuredArticle, gridArticles } = useMemo(() => {
    if (sortedArticles.length === 0) {
      return { featuredArticle: null, gridArticles: [] };
    }

    // Get the latest article as featured
    const featured = sortedArticles[0];
    
    // For grid articles, ensure we have at least 1 from each source if available
    const remaining = sortedArticles.slice(1);
    const grid = [];
    
    // Get one from each source first (if available)
    const paraArticle = remaining.find(a => isParaArticle(a));
    const spainArticle = remaining.find(a => isRssArticle(a));
    const ownArticle = remaining.find(a => !isExternalArticle(a));
    
    // Add guaranteed articles from each source
    if (paraArticle) grid.push(paraArticle);
    if (spainArticle) grid.push(spainArticle);
    if (ownArticle) grid.push(ownArticle);
    
    // Fill remaining slots with other articles (sorted by date)
    const usedIds = new Set(grid.map(a => a.id || a.link));
    const fillArticles = remaining.filter(a => !usedIds.has(a.id || a.link));
    
    // Add more articles until we have 6 total
    grid.push(...fillArticles.slice(0, 6 - grid.length));
    
    return { featuredArticle: featured, gridArticles: grid.slice(0, 6) };
  }, [sortedArticles]);

  const getArticleSourceBadge = (article) => {
    if (isRssArticle(article)) return t('news.spainInArabic');
    if (isParaArticle(article)) return t('news.paraInmigrantes');
    return null;
  };
  const getArticleImage = (article) => {
    if (isParaArticle(article)) {
      return "/images/123.svg";
    }
    if (isRssArticle(article) && article.image) {
      const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      return `${apiBaseUrl}/v1/rss/image-proxy?url=${encodeURIComponent(article.image)}`;
    }
    return article.image || "/images/sspp11.jpeg";
  };
  const getArticleContent = (article) => {
    // For Parainmigrantes, use translated description instead of full content
    if (isParaArticle(article)) {
      return article.description || article.content || '';
    }
    // Use localized content based on current language
    return getLocalizedContent(article, currentLang);
  };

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

      <div className="container mx-auto px-4 md:px-12 lg:px-16 relative">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-muted-foreground">
            {error}
          </div>
        ) : sortedArticles.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No articles available
          </div>
        ) : (
          <>
            {/* Featured full-width card for the latest article */}
            {featuredArticle && (
              <ScrollReveal delay={0.1}>
                {isExternalArticle(featuredArticle) ? (
                  <a
                    href={featuredArticle.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block w-full h-[350px] md:h-[450px] rounded-3xl overflow-hidden glass-card luxury-border mb-12 md:hover:shadow-2xl transition-all duration-300"
                  >
                    <img
                      src={getArticleImage(featuredArticle)}
                      alt={featuredArticle.title}
                      className={`absolute inset-0 w-full h-full transition-transform duration-500 md:group-hover:scale-105 ${
                        getArticleImage(featuredArticle).includes('123.svg')
                          ? "bg-white object-contain p-8"
                          : "object-cover"
                      }`}
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                    {/* Featured labels */}
                    <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} flex items-center gap-2 font-bold`}>
                      <span className="bg-accent text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                        {isRTL ? 'أحدث الأخبار' : 'Latest News'}
                      </span>
                      <span className="bg-accent/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm shadow-md">
                        {getArticleSourceBadge(featuredArticle)}
                      </span>
                    </div>

                    <div className={`absolute bottom-0 inset-x-0 p-6 md:p-8 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                      <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(featuredArticle.pubDate || featuredArticle.created_at)}
                      </div>
                      <h3 className="font-heading text-xl md:text-2xl lg:text-3xl font-bold mb-3 leading-snug line-clamp-2">
                        {getArticleTitle(featuredArticle, currentLang)}
                      </h3>
                      <p className="text-white/80 text-sm md:text-base line-clamp-2 mb-4 max-w-2xl leading-relaxed">
                        {getArticleContent(featuredArticle).substring(0, 180) + "…"}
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
                ) : (
                  <Link
                    to={`/${currentLang}/article/${featuredArticle.id}`}
                    className="group relative block w-full h-[350px] md:h-[450px] rounded-3xl overflow-hidden glass-card luxury-border mb-12 md:hover:shadow-2xl transition-all duration-300"
                  >
                    <img
                      src={getArticleImage(featuredArticle)}
                      alt={getArticleTitle(featuredArticle, currentLang)}
                      className={`absolute inset-0 w-full h-full transition-transform duration-500 md:group-hover:scale-105 ${
                        getArticleImage(featuredArticle).includes('123.svg')
                          ? "bg-white object-contain p-8"
                          : "object-cover"
                      }`}
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                    {/* Featured label */}
                    <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'}`}>
                      <span className="bg-accent text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                        {isRTL ? 'أحدث الأخبار' : 'Latest News'}
                      </span>
                    </div>

                    <div className={`absolute bottom-0 inset-x-0 p-6 md:p-8 text-white ${isRTL ? 'text-right' : 'text-left'}`}>
                      <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(featuredArticle.created_at)}
                      </div>
                      <h3 className="font-heading text-xl md:text-2xl lg:text-3xl font-bold mb-3 leading-snug line-clamp-2">
                        {getArticleTitle(featuredArticle, currentLang)}
                      </h3>
                      <p className="text-white/80 text-sm md:text-base line-clamp-2 mb-4 max-w-2xl leading-relaxed">
                        {getArticleContent(featuredArticle).substring(0, 180) + "…"}
                      </p>
                      <span className="inline-flex items-center gap-2 text-accent text-sm font-semibold group-hover:gap-3 transition-all duration-200">
                        {isRTL ? (
                          <><ArrowLeft className="w-4 h-4" /> {t('services.readMore')}</>
                        ) : (
                          <>{t('services.readMore')} <ArrowRight className="w-4 h-4" /></>
                        )}
                      </span>
                    </div>
                  </Link>
                )}
              </ScrollReveal>
            )}

            {/* Grid for next articles (merged native & RSS) */}
            {gridArticles.length > 0 && (
              <ScrollReveal delay={0.2}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {gridArticles.map((article) => (
                    <div key={article.link || article.id} className="h-full">
                      {isExternalArticle(article) ? (
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 h-full relative"
                        >
                          <div className="relative h-48 overflow-hidden flex-shrink-0">
                            <img
                              src={getArticleImage(article)}
                              alt={article.title}
                              className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                getArticleImage(article).includes('123.svg')
                                  ? "bg-white object-contain p-6"
                                  : "object-cover"
                              }`}
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                            {/* Source Badge */}
                            <div className="absolute top-3 right-3 bg-accent/90 text-white text-xs font-bold px-2.5 py-0.5 rounded-full backdrop-blur-sm shadow-md">
                              {getArticleSourceBadge(article)}
                            </div>
                          </div>
                          <div className={`flex flex-col flex-1 p-5 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                              <Calendar className="w-3 h-3" />
                              {formatDate(article.pubDate || article.created_at)}
                            </div>
                            <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                              {article.title}
                            </h3>
                            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                              {getArticleContent(article).substring(0, 130) + "…"}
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
                      ) : (
                        <Link
                          to={`/${currentLang}/article/${article.id}`}
                          className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 h-full"
                        >
                          <div className="relative h-48 overflow-hidden flex-shrink-0">
                            <img
                              src={getArticleImage(article)}
                              alt={article.title}
                              className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                getArticleImage(article).includes('123.svg')
                                  ? "bg-white object-contain p-6"
                                  : "object-cover"
                              }`}
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                          </div>
                          <div className={`flex flex-col flex-1 p-5 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(article.created_at)}
                            </div>
                            <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                              {article.title}
                            </h3>
                            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                              {getArticleContent(article).substring(0, 130) + "…"}
                            </p>
                            <div className="mt-4 flex items-center gap-1.5 text-accent text-sm font-semibold">
                              {isRTL ? (
                                <><ArrowLeft className="w-4 h-4" /> {t('services.readMore')}</>
                              ) : (
                                <>{t('services.readMore')} <ArrowRight className="w-4 h-4" /></>
                              )}
                            </div>
                          </div>
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            )}

            <ScrollReveal delay={0.3}>
              <div className="flex justify-center mt-12">
                <Link
                  to={`/${currentLang}/articles`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#032c48] hover:bg-[#021f33] text-white font-semibold transition-all duration-300 shadow-md hover:shadow-lg dark:bg-accent dark:hover:bg-accent/80 hover:-translate-y-0.5 active:translate-y-0 text-sm md:text-base"
                >
                  {t('news.exploreAll')}
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Link>
              </div>
            </ScrollReveal>
          </>
        )}
      </div>
    </div>
  );
}

export default memo(NewsSection);
