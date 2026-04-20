import { useState } from "react";
import { Link } from "react-router-dom";
import ScrollReveal from "../ui/ScrollReveal";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import articles from "@/data/articles";

export default function NewsSection() {
  const [mobileIndex, setMobileIndex] = useState(0);
  const [desktopPage, setDesktopPage] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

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

  // Desktop navigation - one page (3 articles) at a time
  const cardsPerPage = 3;
  const totalPages = Math.ceil(articles.length / cardsPerPage);
  
  // Get articles for current page
  const getCurrentPageArticles = () => {
    const startIndex = desktopPage * cardsPerPage;
    return articles.slice(startIndex, startIndex + cardsPerPage);
  };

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
                    className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-[450px]"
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

        {/* Desktop Grid - Show only current page */}
        <div className="hidden sm:block">
          <div className="relative">
            {/* Right Arrow (Previous in RTL) */}
            {desktopPage > 0 && (
              <button
                onClick={() => setDesktopPage(prev => prev - 1)}
                className="absolute right-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 bg-accent hover:bg-accent/90 text-white rounded-full p-3 shadow-lg transition-all hover:scale-110"
                aria-label="الصفحة السابقة"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Left Arrow (Next in RTL) */}
            {desktopPage < totalPages - 1 && (
              <button
                onClick={() => setDesktopPage(prev => prev + 1)}
                className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 bg-accent hover:bg-accent/90 text-white rounded-full p-3 shadow-lg transition-all hover:scale-110"
                aria-label="الصفحة التالية"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {getCurrentPageArticles().map((article, i) => (
                <ScrollReveal key={article.id} delay={i * 0.1}>
                  <Link
                    to={`/article/${article.id}`}
                    className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-[450px]"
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
              ))}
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
