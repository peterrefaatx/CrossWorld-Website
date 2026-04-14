import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Link } from "react-router-dom";
import ScrollReveal from "../ui/ScrollReveal";
import { Calendar } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

export default function NewsSection() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [api2, setApi2] = useState(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    setLoading(true);
    api.articles.getAll()
      .then(data => {
        console.log('Articles loaded successfully:', data);
        if (data && data.length > 0) {
          setArticles(data.slice(0, 9)); // Show up to 9 articles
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

  useEffect(() => {
    if (!api2) return;
    setCurrent(api2.selectedScrollSnap());
    api2.on("select", () => {
      setCurrent(api2.selectedScrollSnap());
    });
  }, [api2]);

  // Show loading state
  if (loading) {
    return (
      <section dir="rtl" className="py-20 bg-white" id="news">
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
      <section dir="rtl" className="py-20 bg-white" id="news">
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
    <section dir="rtl" className="py-20 bg-white" id="news">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            آخر الأخبار
          </span>
          <h2 className="font-changa text-4xl lg:text-5xl font-bold text-primary mb-4">
            أخبار ومستجدات
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            آخر التحديثات القانونية والمعلومات المهمة لعام 2026
          </p>
        </div>

        {/* Mobile Carousel */}
        <div className="sm:hidden relative">
          <Carousel
            setApi={setApi2}
            opts={{
              align: "start",
              loop: true,
              direction: "rtl",
            }}
            className="w-full"
          >
            <CarouselContent className="-mr-4">
              {articles.map((article) => (
                <CarouselItem key={article.id} className="pr-4 basis-[85%]">
                  <Link
                    to={`/article/${article.id}`}
                    className="group bg-white rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col"
                  >
                    {/* Image */}
                    <div className="aspect-video overflow-hidden bg-secondary relative">
                      {article.image ? (
                        <img 
                          src={article.image} 
                          alt={article.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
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
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          
          {/* Dots for Mobile */}
          <div className="flex justify-center gap-2 mt-6">
            {articles.map((_, index) => (
              <button
                key={index}
                onClick={() => api2?.scrollTo(index)}
                className={`transition-all ${
                  index === current
                    ? "w-8 h-2 bg-accent rounded-full"
                    : "w-2 h-2 bg-border rounded-full hover:bg-accent/50"
                }`}
                aria-label={`انتقل إلى المقال ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop Grid - Show 3 at a time */}
        <div className="hidden sm:block">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {articles.slice(0, 3).map((article, i) => (
              <ScrollReveal key={article.id} delay={i * 0.1}>
                <Link
                  to={`/article/${article.id}`}
                  className="group bg-white rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col"
                >
                  {/* Image */}
                  <div className="aspect-video overflow-hidden bg-secondary relative">
                    {article.image ? (
                      <img 
                        src={article.image} 
                        alt={article.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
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

          {/* View All Button if more than 3 articles */}
          {articles.length > 3 && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                يوجد {articles.length} مقالات - يتم عرض أحدث 3 مقالات
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
