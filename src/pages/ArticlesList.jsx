import { useState, useMemo, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, Calendar, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Home, LayoutGrid, List, AlignJustify, ExternalLink } from "lucide-react";
import SEO from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import staticArticles from "@/data/articles";
import { articles as apiArticles, rss } from "@/api/apiClient";
import { Input } from "@/components/ui/input";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getArticleTitle, getArticleContent as getLocalizedContent } from "@/utils/getLocalizedContent";

export default function ArticlesList() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = currentLang === 'ar';

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState("list");
  const articlesPerPage = 15;

  const [articlesData, setArticlesData] = useState([]);
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Fetch local articles and Spain in Arabic / Para Inmigrantes RSS feeds in parallel on component mount
  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        const [articlesResult, rssResult, paraResult] = await Promise.allSettled([
          apiArticles.getPublished(),
          rss.getSpainInArabic(),
          rss.getParaInmigrantes()
        ]);

        if (articlesResult.status === "fulfilled") {
          setArticlesData(articlesResult.value);
        } else {
          console.warn("Failed to load articles from API, checking static data:", articlesResult.reason);
          setArticlesData(staticArticles);
        }

        if (rssResult.status === "fulfilled") {
          setRssData(rssResult.value.articles || []);
        } else {
          console.error("Failed to load RSS feed:", rssResult.reason);
          setRssData([]);
        }

        if (paraResult.status === "fulfilled") {
          setParaData(paraResult.value.articles || []);
        } else {
          console.error("Failed to load Para Inmigrantes feed:", paraResult.reason);
          setParaData([]);
        }
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, []);

  // Reset page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // 1. Merge, Sort & Filter Articles
  const filteredArticles = useMemo(() => {
    const combined = [...articlesData, ...rssData, ...paraData];
    const sorted = combined.sort((a, b) => {
      const dateA = new Date(a.created_at || a.pubDate);
      const dateB = new Date(b.created_at || b.pubDate);
      return dateB - dateA;
    });
    
    if (!searchQuery.trim()) return sorted;

    const query = searchQuery.toLowerCase().trim();
    return sorted.filter((article) => 
      article.title.toLowerCase().includes(query) || 
      (article.content || article.description || '').toLowerCase().includes(query)
    );
  }, [searchQuery, articlesData, rssData, paraData]);

  // 2. Pagination calculation
  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage);
  
  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    return filteredArticles.slice(startIndex, startIndex + articlesPerPage);
  }, [filteredArticles, currentPage]);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(isRTL ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const isRssArticle = (article) => article.source === 'espanaenarabe.com';
  const isParaArticle = (article) => article.source === 'parainmigrantes.info';
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);
  const getArticleSourceBadge = (article) => {
    if (isRssArticle(article)) return t('news.spainInArabic');
    if (isParaArticle(article)) return t('news.paraInmigrantes');
    return null;
  };
  const getArticleDate = (article) => article.created_at || article.pubDate;
  const getArticleContent = (article) => {
    // For Parainmigrantes, use translated description instead of full content
    if (isParaArticle(article)) {
      return article.description || article.content || '';
    }
    // Use localized content based on current language
    return getLocalizedContent(article, currentLang);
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

  // Smart Pagination helper (scales nicely to 100+ pages)
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const handlePageChange = (page) => {
    if (page === '...' || page < 1 || page > totalPages) return;
    setCurrentPage(page);
    // Smooth scroll to top of the articles grid area
    const element = document.getElementById("articles-grid-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="bg-background min-h-screen text-foreground relative overflow-hidden">
      <SEO titleKey="seo.articles.title" descriptionKey="seo.articles.desc" />
      {/* Top Ambient Glows */}
      <div className="absolute left-[-5%] top-[10%] w-[400px] h-[400px] bg-accent/5 rounded-full blur-[120px] pointer-events-none z-[1]" />
      <div className="absolute right-[-5%] top-[25%] w-[350px] h-[350px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none z-[1]" />

      {/* Hero Section */}
      <section className="relative pt-36 pb-14 border-b border-border/40 bg-gradient-to-b from-card/30 to-background/50 z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link to={`/${currentLang}`} className="hover:text-accent flex items-center gap-1.5 transition-colors">
              <Home className="w-3.5 h-3.5" />
              <span>{t('news.backToHome')}</span>
            </Link>
            <span className="text-muted-foreground/45">/</span>
            <span className="text-foreground font-medium">{t('nav.news')}</span>
          </div>

          <div className="max-w-3xl flex flex-col gap-4">
            <h1 className="font-heading text-4xl md:text-5xl font-extrabold text-[#032c48] dark:text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)] dark:drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
              {t('news.allNews')}
            </h1>
            <p className="text-muted-foreground dark:text-white/75 text-base md:text-lg leading-relaxed">
              {t('news.description')}
            </p>
          </div>



          {/* Search Bar & View Mode Switcher Container */}
          <div className="flex flex-row items-center justify-between gap-3 mt-8 relative z-20">
            {/* Search Bar Container */}
            <div className="flex-1 relative">
              <div className="relative">
                <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground`} />
                <Input
                  type="text"
                  placeholder={t('news.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} w-full bg-card/60 backdrop-blur-md border-border/80 focus:border-accent`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground transition-colors`}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* View switcher container */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm font-medium text-[#032c48] dark:text-white hidden sm:inline">
                {t('news.viewMode')}:
              </span>
              <div className="flex items-center bg-card/65 backdrop-blur-md border border-border/80 rounded-xl p-1 shadow-md">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === "grid"
                      ? "bg-[#032c48] dark:bg-accent text-white shadow-md shadow-accent/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-card/90"
                  }`}
                  title={t('news.grid')}
                  aria-label={t('news.grid')}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === "list"
                      ? "bg-[#032c48] dark:bg-accent text-white shadow-md shadow-accent/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-card/90"
                  }`}
                  title={t('news.list')}
                  aria-label={t('news.list')}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("compact")}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === "compact"
                      ? "bg-[#032c48] dark:bg-accent text-white shadow-md shadow-accent/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-card/90"
                  }`}
                  title={t('news.compact')}
                  aria-label={t('news.compact')}
                >
                  <AlignJustify className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Grid section */}
      <section id="articles-grid-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-16 relative z-10">
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
            </div>
          ) : paginatedArticles.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center text-center py-20 gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-card flex items-center justify-center luxury-border text-muted-foreground/60 shadow-inner">
                <Search className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground text-lg">{t('news.noResults')}</p>
            </motion.div>
          ) : (
            <motion.div
              key={currentPage + searchQuery}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >

              {/* Grid Mode View */}
              {viewMode === "grid" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {paginatedArticles.map((article, i) => (
                    <ScrollReveal key={article.id || article.link} delay={i * 0.05} className="h-full">
                      {isExternalArticle(article) ? (
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 h-full relative"
                        >
                          {/* Image container */}
                          <div className="relative h-52 overflow-hidden flex-shrink-0">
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
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-90" />
                            {/* Source label */}
                            <div className="absolute top-3 right-3 bg-accent/90 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm shadow-md">
                              {getArticleSourceBadge(article)}
                            </div>
                          </div>

                          {/* Content box */}
                          <div className={`flex flex-col flex-1 p-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatDate(getArticleDate(article))}</span>
                            </div>
                            
                            <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-3 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                              {article.title}
                            </h3>
                            
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 flex-1">
                              {getArticleContent(article).substring(0, 140) + "…"}
                            </p>

                            <div className="mt-5 flex items-center gap-1.5 text-accent text-sm font-semibold border-t border-border/20 pt-4 w-full">
                              <ExternalLink className="w-4 h-4" />
                              {isRTL ? t('news.readMore') : t('news.readMore')}
                            </div>
                          </div>
                        </a>
                      ) : (
                        <Link
                          to={`/${currentLang}/article/${article.id}`}
                          className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 h-full relative"
                        >
                          {/* Image container */}
                          <div className="relative h-52 overflow-hidden flex-shrink-0">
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
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-90" />
                          </div>

                          {/* Content box */}
                          <div className={`flex flex-col flex-1 p-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatDate(getArticleDate(article))}</span>
                            </div>
                            
                            <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-3 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                              {article.title}
                            </h3>
                            
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 flex-1">
                              {getArticleContent(article).substring(0, 140) + "…"}
                            </p>

                            <div className="mt-5 flex items-center gap-1.5 text-accent text-sm font-semibold border-t border-border/20 pt-4 w-full">
                              {isRTL ? (
                                <><ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> {t('news.readMore')}</>
                              ) : (
                                <>{t('news.readMore')} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></>
                              )}
                            </div>
                          </div>
                        </Link>
                      )}
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {/* List Mode View */}
              {viewMode === "list" && (
                <div className="glass-card luxury-border rounded-2xl overflow-hidden divide-y divide-border/20">
                  {paginatedArticles.map((article, i) => (
                    <ScrollReveal key={article.id || article.link} delay={i * 0.05}>
                      {isExternalArticle(article) ? (
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex flex-col md:flex-row gap-6 p-6 hover:bg-card/45 transition-all duration-300 w-full relative ${isRTL ? 'text-right' : 'text-left'}`}
                        >
                          {/* Image container - Strict Fixed Size */}
                          <div className="w-full md:w-60 h-48 md:h-40 rounded-xl overflow-hidden flex-shrink-0 shadow-md border border-border/10 relative">
                            <img
                              src={getArticleImage(article)}
                              alt={article.title}
                              className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                getArticleImage(article).includes('123.svg')
                                  ? "bg-white object-contain p-4"
                                  : "object-cover"
                              }`}
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-40" />
                            {/* Source label */}
                            <div className="absolute top-3 right-3 bg-accent/90 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur-sm shadow-md">
                              {getArticleSourceBadge(article)}
                            </div>
                          </div>

                          {/* Content box */}
                          <div className="flex flex-col flex-1 min-w-0 justify-between py-1">
                            <div>
                              <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/40 text-xs mb-2">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{formatDate(getArticleDate(article))}</span>
                              </div>
                              
                              <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground dark:text-white leading-snug mb-3 group-hover:text-accent transition-colors duration-200">
                                {article.title}
                              </h3>
                              
                              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 md:line-clamp-3 mb-4">
                                {getArticleContent(article).substring(0, 180) + "…"}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 text-accent text-sm font-semibold pt-3 border-t border-border/10 w-full mt-auto">
                              <ExternalLink className="w-4 h-4" />
                              {isRTL ? t('news.readMore') : t('news.readMore')}
                            </div>
                          </div>
                        </a>
                      ) : (
                        <Link
                          to={`/${currentLang}/article/${article.id}`}
                          className={`group flex flex-col md:flex-row gap-6 p-6 hover:bg-card/45 transition-all duration-300 w-full relative ${isRTL ? 'text-right' : 'text-left'}`}
                        >
                          {/* Image container - Strict Fixed Size */}
                          <div className="w-full md:w-60 h-48 md:h-40 rounded-xl overflow-hidden flex-shrink-0 shadow-md border border-border/10 relative">
                            <img
                              src={getArticleImage(article)}
                              alt={article.title}
                              className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                getArticleImage(article).includes('123.svg')
                                  ? "bg-white object-contain p-4"
                                  : "object-cover"
                              }`}
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-40" />
                          </div>

                          {/* Content box */}
                          <div className="flex flex-col flex-1 min-w-0 justify-between py-1">
                            <div>
                              <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/40 text-xs mb-2">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{formatDate(getArticleDate(article))}</span>
                              </div>
                              
                              <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground dark:text-white leading-snug mb-3 group-hover:text-accent transition-colors duration-200">
                                {article.title}
                              </h3>
                              
                              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 md:line-clamp-3 mb-4">
                                {getArticleContent(article).substring(0, 180) + "…"}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 text-accent text-sm font-semibold pt-3 border-t border-border/10 w-full mt-auto">
                              {isRTL ? (
                                <><ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> {t('news.readMore')}</>
                              ) : (
                                <>{t('news.readMore')} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></>
                              )}
                            </div>
                          </div>
                        </Link>
                      )}
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {/* Compact Mode View */}
              {viewMode === "compact" && (
                <div className="glass-card luxury-border rounded-2xl overflow-hidden divide-y divide-border/20">
                  {paginatedArticles.map((article, i) => (
                    <ScrollReveal key={article.id || article.link} delay={i * 0.02} className="w-full">
                      {isExternalArticle(article) ? (
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group flex flex-col sm:flex-row sm:items-center justify-between p-5 hover:bg-card/45 transition-all duration-300 w-full gap-4 ${isRTL ? 'text-right' : 'text-left'}`}
                        >
                          <div className="flex flex-col gap-1 flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-heading text-base sm:text-lg font-bold text-foreground dark:text-white leading-snug group-hover:text-accent transition-colors duration-200">
                                {article.title}
                              </h3>
                              <span className="bg-accent/90 text-white text-xs font-bold px-2.5 py-0.5 rounded-full backdrop-blur-sm shadow-md">
                                {getArticleSourceBadge(article)}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-1 max-w-3xl">
                              {getArticleContent(article).substring(0, 120) + "…"}
                            </p>
                          </div>
                          <div className={`flex items-center justify-between sm:justify-end gap-6 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/40 text-xs">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatDate(getArticleDate(article))}</span>
                            </div>
                            <div className="text-accent transition-transform duration-200">
                              <ExternalLink className="w-4 h-4" />
                            </div>
                          </div>
                        </a>
                      ) : (
                        <Link
                          to={`/${currentLang}/article/${article.id}`}
                          className={`group flex flex-col sm:flex-row sm:items-center justify-between p-5 hover:bg-card/45 transition-all duration-300 w-full gap-4 ${isRTL ? 'text-right' : 'text-left'}`}
                        >
                          <div className="flex flex-col gap-1 flex-1">
                            <h3 className="font-heading text-base sm:text-lg font-bold text-foreground dark:text-white leading-snug group-hover:text-accent transition-colors duration-200">
                              {article.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-1 max-w-3xl">
                              {getArticleContent(article).substring(0, 120) + "…"}
                            </p>
                          </div>
                          <div className={`flex items-center justify-between sm:justify-end gap-6 flex-shrink-0 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/40 text-xs">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{formatDate(getArticleDate(article))}</span>
                            </div>
                            <div className={`text-accent transition-transform duration-200 ${isRTL ? 'group-hover:-translate-x-1.5' : 'group-hover:translate-x-1.5'}`}>
                              {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                            </div>
                          </div>
                        </Link>
                      )}
                    </ScrollReveal>
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-16 flex-wrap">
                  {/* Prev Button */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-10 w-10 flex items-center justify-center rounded-lg border border-border bg-card/40 backdrop-blur-sm text-muted-foreground hover:text-foreground hover:bg-card/85 disabled:opacity-30 disabled:pointer-events-none transition-all"
                    aria-label="Previous Page"
                  >
                    {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                  </button>

                  {/* Page numbers */}
                  {getPageNumbers().map((page, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePageChange(page)}
                      disabled={page === '...'}
                      className={`h-10 px-4 flex items-center justify-center rounded-lg font-medium text-sm transition-all border ${
                        currentPage === page
                          ? "bg-accent border-accent text-white shadow-md shadow-accent/15"
                          : page === '...'
                          ? "border-transparent bg-transparent text-muted-foreground/60 cursor-default"
                          : "border-border bg-card/40 backdrop-blur-sm hover:bg-card/85 text-foreground"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  {/* Next Button */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="h-10 w-10 flex items-center justify-center rounded-lg border border-border bg-card/40 backdrop-blur-sm text-muted-foreground hover:text-foreground hover:bg-card/85 disabled:opacity-30 disabled:pointer-events-none transition-all"
                    aria-label="Next Page"
                  >
                    {isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
