import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Link } from "react-router-dom";
import ScrollReveal from "../ui/ScrollReveal";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

export default function NewsSection() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [desktopPage, setDesktopPage] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  useEffect(() => {
    setLoading(true);
    api.articles.getAll()
      .then(data => {
        console.log('Articles loaded successfully:', data);
        if (data && data.length > 0) {
          setArticles(data.slice(0, 9));
        } else {
          console.warn('No articles returned from API');
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load articles:', err);
        const errorMsg = err.status 
          ? `HTTP ${err.status}: ${err.message}` 
          : err.message || 'Unknown error';
        setError(errorMsg);
        setLoading(false);
      });
  }, []);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
    // Prevent page scroll while swiping horizontally
    if (Math.abs(touchStart - e.targetTouches[0].clientX) > 10) {
      e.preventDefault();
    }
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isRightSwipe && mobileIndex < articles.length - 1) {
      setMobileIndex((prev) => prev + 1);
    }
    if (isLeftSwipe && mobileIndex > 0) {
      setMobileIndex((prev) => prev - 1);
    }

    setTouchStart(0);
    setTouchEnd(0);
  };

  // Mobile navigation - one article at a time
  const nextMobile = () => {
    if (mobileIndex < articles.length - 1) {
      setMobileIndex((prev) => prev + 1);
    }
  };

  const prevMobile = () => {
    if (mobileIndex > 0) {
      setMobileIndex((prev) => prev - 1);
    }
  };

  // Desktop navigation - one page (3 articles) at a time
  const totalPages = Math.ceil(articles.length / 3);
  
  const nextDesktop = () => {
    if (desktopPage < totalPages - 1) {
      setDesktopPage((prev) => prev + 1);
    }
  };

  const prevDesktop = () => {
    if (desktopPage > 0) {
      setDesktopPage((prev) => prev - 1);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <section dir="rtl" className="py-20 bg-[#032c48]" id="news">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-sm text-muted-foreground">جاري تحميل الأخبار...</p>
          </div>
        </div>
      </section>
    );
  }

  // Show error state
  if (error) {
    return (
      <section dir="rtl" className="py-20 bg-[#032c48]" id="news">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center py-12">
            <p className="text-sm text-red-500">حدث خطأ في تحميل الأخبار: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  // Don't render if no articles
  if (!articles || articles.length === 0) {
    console.log('No articles to display - component will not render');
    return null;
  }

  return (
    <section dir="rtl" className="py-20 bg-gradient-to-b from-[#032c48] to-[#04365a]" id="news">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            أخبار ومستجدات
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            آخر التحديثات القانونية والمعلومات المهمة لعام 2026
          </p>
        </div>

        {/* Mobile Carousel */}
        <div className="sm:hidden relative">
          <div 
            className="overflow-hidden touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div 
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(${mobileIndex * 100}%)` }}
            >
              {articles.map((article) => (
                <div key={article.id} className="w-full flex-shrink-0 px-2">
                  <Link
                    to={`/article/${article.id}`}
                    className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col"
                  >
                    <div className="aspect-video overflow-hidden bg-secondary relative">
                      {article.image ? (
                        <img 
                          src={article.image} 
                          alt={article.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-secondary to-muted" />
                      )}
                      <div className="absolute top-4 right-4">
                        <span className="bg-accent text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                          أخبار
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(article.created_at).toLocaleDateString('ar-SA', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</span>
                      </div>
                      
                      <h3 className="font-changa text-xl font-bold text-primary leading-snug mb-3 line-clamp-2 group-hover:text-accent transition-colors">
                        {article.title}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
                        {article.content?.substring(0, 150)}...
                      </p>
                      
                      <div className="pt-4 border-t border-border">
                        <span className="text-sm font-semibold text-accent group-hover:gap-2 inline-flex items-center gap-1 transition-all">
                          اقرأ المزيد
                          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
          
          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {articles.map((_, index) => (
              <button
                key={index}
                onClick={() => setMobileIndex(index)}
                className={`transition-all ${
                  index === mobileIndex
                    ? "w-8 h-2 bg-accent rounded-full"
                    : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى المقال ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid with Carousel */}
        <div className="hidden sm:block">
          <div className="relative">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500 ease-out gap-6"
                style={{ transform: `translateX(${desktopPage * 100}%)` }}
              >
                {articles.map((article, i) => (
                  <div key={article.id} className="w-[calc(33.333%-16px)] flex-shrink-0">
                    <ScrollReveal delay={(i % 3) * 0.1}>
                      <Link
                        to={`/article/${article.id}`}
                        className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col"
                      >
                        {/* Image */}
                        <div className="aspect-video overflow-hidden bg-secondary relative">
                          {article.image ? (
                            <img 
                              src={article.image} 
                              alt={article.title} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-secondary to-muted" />
                          )}
                          <div className="absolute top-4 right-4">
                            <span className="bg-accent text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                              أخبار
                            </span>
                          </div>
                        </div>

                        {/* Body */}
                        <div className="p-6 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(article.created_at).toLocaleDateString('ar-SA', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}</span>
                          </div>
                          
                          <h3 className="font-changa text-xl font-bold text-primary leading-snug mb-3 line-clamp-2 group-hover:text-accent transition-colors">
                            {article.title}
                          </h3>
                          
                          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
                            {article.content?.substring(0, 150)}...
                          </p>
                          
                          <div className="pt-4 border-t border-border">
                            <span className="text-sm font-semibold text-accent group-hover:gap-2 inline-flex items-center gap-1 transition-all">
                              اقرأ المزيد
                              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                              </svg>
                            </span>
                          </div>
                        </div>
                      </Link>
                    </ScrollReveal>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Dots for Desktop - Show pages of 3 */}
          {articles.length > 3 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }).map((_, pageIndex) => (
                <button
                  key={pageIndex}
                  onClick={() => setDesktopPage(pageIndex)}
                  className={`transition-all ${
                    pageIndex === desktopPage
                      ? "w-8 h-2 bg-accent rounded-full"
                      : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
                  }`}
                  aria-label={`انتقل إلى الصفحة ${pageIndex + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


