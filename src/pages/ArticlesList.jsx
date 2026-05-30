import { useState, useMemo, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, Calendar, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { articles } from "@/api/apiClient";
import { Input } from "@/components/ui/input";
import ScrollReveal from "@/components/ui/ScrollReveal";

export default function ArticlesList() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = currentLang === 'ar';

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [articlesData, setArticlesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const articlesPerPage = 9;

  // Load articles on mount
  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true);
        const data = await articles.getPublished();
        setArticlesData(data);
        setError(null);
      } catch (err) {
        console.error('Failed to load articles:', err);
        setError('Failed to load articles');
        setArticlesData([]);
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, []);

  // Set page document title
  useEffect(() => {
    document.title = `${t('nav.news')} | CrossWorld`;
    // Scroll to top on mount
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [t]);

  // Reset page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // 1. Sort & Filter Articles
  const filteredArticles = useMemo(() => {
    const sorted = [...articlesData].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    if (!searchQuery.trim()) return sorted;

    const query = searchQuery.toLowerCase().trim();
    return sorted.filter((article) =>
      article.title.toLowerCase().includes(query) ||
      article.content.toLowerCase().includes(query)
    );
  }, [searchQuery, articlesData]);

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

          {/* Search Bar Container */}
          <div className="max-w-lg mt-8 relative z-20">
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
        </div>
      </section>

      {/* Grid section */}
      <section id="articles-grid-section" className="max-w-7xl mx-auto px-6 lg:px-12 py-16 relative z-10">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20 text-muted-foreground">
            {error}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {paginatedArticles.length === 0 ? (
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
                {/* Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {paginatedArticles.map((article, i) => (
                    <ScrollReveal key={article.id} delay={i * 0.05} className="h-full">
                      <Link
                        to={`/${currentLang}/article/${article.id}`}
                        className="group flex flex-col rounded-2xl overflow-hidden glass-card luxury-border hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 h-full relative"
                      >
                        {/* Image container */}
                        <div className="relative h-52 overflow-hidden flex-shrink-0">
                          <img
                            src={article.image}
                            alt={article.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-90" />
                        </div>

                        {/* Content box */}
                        <div className={`flex flex-col flex-1 p-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                          <div className="flex items-center gap-1.5 text-muted-foreground dark:text-white/50 text-xs mb-3">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{formatDate(article.created_at)}</span>
                          </div>
                          
                          <h3 className="font-heading text-lg font-bold text-foreground dark:text-white leading-snug mb-3 line-clamp-2 group-hover:text-accent transition-colors duration-200">
                            {article.title}
                          </h3>
                          
                          <p className="text-sm text-muted-foreground dark:text-white/70 leading-relaxed line-clamp-3 flex-1">
                            {article.content.substring(0, 140) + "…"}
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
                    </ScrollReveal>
                  ))}
                </div>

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
        )}
      </section>
    </div>
  );
}
