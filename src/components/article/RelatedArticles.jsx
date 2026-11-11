import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowLeft, ArrowRight } from 'lucide-react';
import staticArticles from '@/data/articles';
import { getOptimizedImageUrl } from '@/utils/imageOptimizer';

// Categorize articles into coherent thematic clusters
const detectArticleTopic = (art) => {
  if (!art) return 'general';
  const id = Number(art.id);
  if ([10, 11, 12, 13, 14, 15, 17, 18, 29, 30, 31, 32, 33].includes(id)) return 'nomad';
  if ([24, 25, 26, 27, 28].includes(id)) return 'student';
  if ([21, 22, 23].includes(id)) return 'nonlucrative';
  if ([19, 20].includes(id)) return 'schengen';
  if ([1, 2, 3, 4, 5, 34].includes(id)) return 'regularization_nationality';

  const text = [
    art.slug || '',
    art.slug_ar || '',
    art.slug_en || '',
    art.title || '',
    art.title_ar || '',
    art.title_en || '',
    art.category || '',
    art.category_ar || '',
    art.category_en || '',
  ].join(' ').toLowerCase();

  if (/nomad|nomada|رحال|رحل|autonomo|freelancer|مستقل|عن بعد|remoto|beckham|بيكهام|uge/.test(text)) return 'nomad';
  if (/estudiant|طالب|طلاب|جامع|homologac|معادلة الشهادات|تأشيرة الدراسة/.test(text) || (/\bstudy\b|\bstudent\b/.test(text))) return 'student';
  if (/non-lucrat|no lucrat|غير ربحي|غير الربحي/.test(text)) return 'nonlucrative';
  if (/schengen|شنغن/.test(text)) return 'schengen';
  if (/menor|nacido|مولود|مواليد|جنسية|nacionalidad|regulariz|تسوية|تطوع|voluntari|asociac|جمعيات/.test(text)) return 'regularization_nationality';

  return 'general';
};

export default function RelatedArticles({
  currentArticle,
  allArticles = [],
  currentLang = 'ar',
  isRTL = true,
}) {
  // Select top 3 relevant articles using topic clustering & actual cover images
  const relatedList = useMemo(() => {
    if (!currentArticle) return [];

    // Ensure we always have full staticArticles as base pool
    const pool = (allArticles && allArticles.length >= staticArticles.length) ? allArticles : staticArticles;
    const currentId = currentArticle.id?.toString() || currentArticle._id?.toString() || '';
    const currentSlug = currentArticle.slug || currentArticle.slug_ar || currentArticle.slug_en || '';
    const currentTopic = detectArticleTopic(currentArticle);
    const isApproval = Number(currentArticle.id) === 33 || Number(currentArticle.id) === 34;

    // Exclude current article
    const candidates = pool.filter((art) => {
      const artId = art.id?.toString() || art._id?.toString() || '';
      const artSlug = art.slug || art.slug_ar || art.slug_en || '';
      return artId !== currentId && artSlug !== currentSlug;
    });

    // 1. Same topic candidates, sorted newest first
    const sameTopic = candidates
      .filter((art) => {
        if (isApproval && (Number(art.id) === 33 || Number(art.id) === 34)) return true;
        return detectArticleTopic(art) === currentTopic;
      })
      .sort((a, b) => new Date(b.created_at || b.date || 0) - new Date(a.created_at || a.date || 0));

    // 2. Fallbacks from remaining newest articles
    const remaining = candidates
      .filter((art) => !sameTopic.includes(art))
      .sort((a, b) => new Date(b.created_at || b.date || 0) - new Date(a.created_at || a.date || 0));

    const combined = [...sameTopic, ...remaining];
    return combined.slice(0, 3);
  }, [currentArticle, allArticles]);

  if (!relatedList || relatedList.length === 0) {
    return null;
  }

  const getArticleTitle = (art) => {
    if (!isRTL) {
      return art.title_en || art.titleEn || art.title || '';
    }
    return art.title_ar || art.title || '';
  };

  const getArticleSlug = (art) => {
    if (!isRTL && (art.slug_en || art.slugEn)) {
      return art.slug_en || art.slugEn;
    }
    return art.slug_ar || art.slug || art.id;
  };

  const getArticleCategory = (art) => {
    if (!isRTL) {
      return art.category_en || art.categoryEn || art.category || '';
    }
    return art.category_ar || art.category || '';
  };

  const getArticleExcerpt = (art) => {
    const raw = !isRTL
      ? (art.content_en || art.content || art.description || '')
      : (art.content_ar || art.content || art.description || '');
    return raw
      .replace(/[#*`_•\-]/g, '')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 110);
  };

  const formatDate = (date) => {
    if (!date) return '';
    try {
      return new Date(date).toLocaleDateString(isRTL ? 'ar-EG' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <section aria-label={isRTL ? "مقالات ذات صلة" : "Related Articles"} className="pt-12 sm:pt-16 border-t border-[#032C48]/10 mt-12 sm:mt-16">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-1.5 h-4.5 bg-[#F15F22] rounded-full inline-block" />
            <h2 className="text-xl sm:text-2xl font-bold text-[#032C48]">
              {isRTL ? "مقالات وأخبار ذات صلة" : "Related Articles & Guides"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#032C48]/70">
            {isRTL
              ? "اطلع على المزيد من التحليلات والأدلة القانونية المتعلقة بالهجرة والإقامة في إسبانيا."
              : "Explore more insights and legal guides regarding immigration and residency in Spain."}
          </p>
        </div>

        <Link
          to={`/${currentLang}/articles/`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F15F22] hover:text-[#d94f18] transition-colors self-start sm:self-auto shrink-0"
        >
          <span>{isRTL ? "تصفح جميع المقالات" : "View All Articles"}</span>
          {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
        </Link>
      </div>

      {/* 3-Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedList.map((item, idx) => {
          const title = getArticleTitle(item);
          const slug = getArticleSlug(item);
          const cat = getArticleCategory(item);
          const excerpt = getArticleExcerpt(item);
          const dateStr = formatDate(item.created_at || item.date);
          const rawImgUrl = item.image || item.image_url || item.imageUrl || '/images/articles/nomad-visa-requirements.jpg';
          const imgUrl = getOptimizedImageUrl(rawImgUrl, { variant: 'thumb', width: 520 });

          return (
            <article
              key={item.id || item._id || idx}
              className="group bg-white rounded-[6px] border border-[#032C48]/10 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col"
            >
              {/* Image Container */}
              <Link
                to={`/${currentLang}/article/${slug}/`}
                className="aspect-video w-full overflow-hidden bg-[#032C48]/5 relative block"
              >
                <img
                  src={imgUrl}
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    if (!e.currentTarget.dataset.fallbackApplied) {
                      e.currentTarget.dataset.fallbackApplied = '1';
                      e.currentTarget.src = '/images/articles/nomad-visa-requirements-thumb.webp';
                    }
                  }}
                />
                {cat && (
                  <span className="absolute top-3 end-3 bg-[#032C48]/85 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-[4px]">
                    {cat}
                  </span>
                )}
              </Link>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  {dateStr && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#032C48]/60 font-medium">
                      <Calendar className="w-3 h-3 text-[#F15F22]" />
                      <span>{dateStr}</span>
                    </div>
                  )}

                  <h3 className="font-bold text-sm sm:text-base text-[#032C48] group-hover:text-[#F15F22] transition-colors line-clamp-2 leading-snug">
                    <Link to={`/${currentLang}/article/${slug}/`}>
                      {title}
                    </Link>
                  </h3>

                  {excerpt && (
                    <p className="text-xs text-[#032C48]/70 line-clamp-2 leading-relaxed">
                      {excerpt}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#032C48]/5 flex items-center justify-between">
                  <Link
                    to={`/${currentLang}/article/${slug}/`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F15F22] group-hover:text-[#d94f18] transition-colors"
                  >
                    <span>{isRTL ? "اقرأ المقال" : "Read Article"}</span>
                    {isRTL ? (
                      <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    )}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
