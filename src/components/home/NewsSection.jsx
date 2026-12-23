import React, { memo, useMemo, useState, useEffect, useRef } from "react";
import { articles, rss } from "@/api/apiClient";
import staticArticles from "@/data/articles";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";
import { safeHref } from "@/lib/utils";

const FALLBACK_ARTICLE_IMAGE = "/images/articles/v2-ngo-vulnerability-report.jpg";

function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const [articlesData, setArticlesData] = useState(staticArticles);
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shouldFetchLive, setShouldFetchLive] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (shouldFetchLive) return;
    if (typeof IntersectionObserver === "undefined" || !sectionRef.current) {
      setShouldFetchLive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldFetchLive(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px", threshold: 0.01 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [shouldFetchLive]);

  useEffect(() => {
    if (!shouldFetchLive) return;
    let isMounted = true;
    const loadAllData = async () => {
      try {
        const [articlesResult, rssResult, paraResult] = await Promise.allSettled([
          articles.getPublished(),
          rss.getSpainInArabic(),
          rss.getParaInmigrantes(),
        ]);

        if (!isMounted) return;

        let combined = [...(staticArticles || [])];

        if (articlesResult.status === "fulfilled" && Array.isArray(articlesResult.value)) {
          const apiArticlesList = articlesResult.value;
          const seenTitles = new Set(combined.map((a) => a.title?.trim()));

          apiArticlesList.forEach((apiArt) => {
            if (apiArt && apiArt.title && !seenTitles.has(apiArt.title.trim())) {
              seenTitles.add(apiArt.title.trim());
              combined.push(apiArt);
            }
          });
        }

        combined.sort(
          (a, b) =>
            new Date(b.created_at || b.pubDate || b.date || 0) -
            new Date(a.created_at || a.pubDate || a.date || 0)
        );

        setArticlesData(combined);

        if (rssResult.status === "fulfilled") {
          setRssData(rssResult.value.articles || []);
        } else {
          setRssData([]);
        }

        if (paraResult.status === "fulfilled") {
          setParaData(paraResult.value.articles || []);
        } else {
          setParaData([]);
        }
      } catch (err) {
        console.error("Error loading homepage news data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAllData();
    return () => {
      isMounted = false;
    };
  }, [shouldFetchLive]);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const isRssArticle = (article) => article.source === "espanaenarabe.com";
  const isParaArticle = (article) => article.source === "parainmigrantes.info";
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);

  // Prioritize CrossWorld's own legal guides & approvals ahead of external RSS feeds
  const sortedArticles = useMemo(() => {
    const internal = [...articlesData].sort(
      (a, b) => new Date(b.created_at || b.pubDate || 0) - new Date(a.created_at || a.pubDate || 0)
    );
    const external = [...rssData, ...paraData].sort(
      (a, b) => new Date(b.created_at || b.pubDate || 0) - new Date(a.created_at || a.pubDate || 0)
    );
    return [...internal, ...external];
  }, [articlesData, rssData, paraData]);

  const featuredArticle = sortedArticles[0] || null;
  const listArticles = sortedArticles.slice(1, 3);
  const gridArticles = sortedArticles.slice(3, 6);

  const getArticleSourceLabel = (article) => {
    if (isParaArticle(article)) return !isRTL ? "Para Inmigrantes" : "بارا إنميغرانتس";
    if (isRssArticle(article)) return !isRTL ? "Spain in Arabic" : "إسبانيا بالعربي";
    return null;
  };

  const sectionTitle = isRTL ? "أدلة ومقالات كروس وورلد" : "CrossWorld Guides & Insights";
  const sectionDesc = isRTL
    ? "أدلة قانونية عملية، وتحديثات الإقامة والعمل في إسبانيا، وقصص موافقات حقيقية من مكتبنا في مدريد."
    : "Practical legal guides, Spain residency and work updates, and real approval cases from our Madrid office.";

  const getArticleImage = (article, variant = "thumb", width = 520) => {
    if (article?.image && !article.image.includes("123.svg")) {
      if (isRssArticle(article)) {
        const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
        const proxyUrl = `${apiBaseUrl}/v1/rss/image-proxy?url=${encodeURIComponent(article.image)}`;
        return getOptimizedImageUrl(proxyUrl, { variant, width });
      }
      return getOptimizedImageUrl(article.image, { variant, width });
    }
    return getOptimizedImageUrl(FALLBACK_ARTICLE_IMAGE, { variant, width });
  };

  const handleImageError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = "true";
    e.currentTarget.src = FALLBACK_ARTICLE_IMAGE;
  };

  const getArticleSlug = (article) => {
    if (!article) return "";
    let target = article;
    if (!target.slug && !target.slug_ar && !target.slug_en) {
      const match = staticArticles.find(
        (s) => s.id?.toString() === target.id?.toString() || s.title?.trim() === target.title?.trim()
      );
      if (match) target = match;
    }
    if (!isRTL && (target.slug_en || target.slugEn)) {
      return target.slug_en || target.slugEn;
    }
    return target.slug_ar || target.slug || target.id;
  };

  const getArticleTitle = (article) => {
    if (!article) return "";
    if (!isRTL) {
      return article.title_en || article.titleEn || article.title || "";
    }
    return article.title_ar || article.title || "";
  };

  const getArticleContent = (article, limit = 130) => {
    if (!article) return "";
    let text = "";
    if (!isRTL) {
      text =
        article.description_en ||
        article.descriptionEn ||
        article.description ||
        article.content_en ||
        article.content ||
        "";
    } else {
      text =
        article.description_ar ||
        article.description ||
        article.content_ar ||
        article.content ||
        "";
    }

    if (!text) return "";

    const cleaned = text
      .replace(/<[^>]*>?/gm, " ")
      .replace(/^#{1,6}\s+[^\n]+/gm, " ")
      .replace(/^\|[^\n]+\|$/gm, " ")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/__([^_]+)__/g, "$1")
      .replace(/_([^_]+)_/g, "$1")
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
      .replace(/https?:\/\/[^\s]+/g, "")
      .replace(/^[•\-\*]\s+/gm, "")
      .replace(/^\d+\.\s+/gm, "")
      .replace(/\s+/g, " ")
      .trim();

    if (cleaned.length <= limit) return cleaned;
    const truncated = cleaned.substring(0, limit);
    const lastSpace = truncated.lastIndexOf(" ");
    return (lastSpace > limit * 0.75 ? truncated.substring(0, lastSpace) : truncated) + "…";
  };

  const renderArticleWrapper = (article, children, className = "block h-full") =>
    isExternalArticle(article) ? (
      <a
        href={safeHref(article.link)}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    ) : (
      <Link
        to={`/${currentLang}/article/${getArticleSlug(article)}/`}
        className={className}
      >
        {children}
      </Link>
    );

  return (
    <section
      ref={sectionRef}
      id="news"
      dir={isRTL ? "rtl" : "ltr"}
      className="relative py-16 sm:py-20 lg:py-24 bg-[#F8FAFB] text-[#032C48] overflow-hidden border-t border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-[#032C48]/20 border-t-[#F15F22] rounded-full animate-spin" />
          </div>
        ) : sortedArticles.length === 0 ? (
          <div className="text-center py-20 text-[#64748B] text-sm">
            {t("news.noResults") || (isRTL ? "لا توجد أخبار متاحة حالياً" : "No news available")}
          </div>
        ) : (
          <div className="flex flex-col gap-5 sm:gap-6">
            {/* Mobile Heading Well */}
            <div className="block lg:hidden">
              <ScrollReveal
                y={15}
                rootMargin="120px 0px"
                className="p-6 rounded-lg bg-[#EEF4F8] space-y-2.5"
              >
                <h2
                  className={`text-2xl sm:text-[26px] font-bold tracking-[-0.01em] text-[#032C48] leading-tight ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {sectionTitle}
                </h2>
                <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {sectionDesc}
                </p>
              </ScrollReveal>
            </div>

            {/* Part 1: Featured Clean Editorial Card + Heading & 2 Horizontal Story Rows */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {featuredArticle && (
                <ScrollReveal
                  y={15}
                  rootMargin="150px 0px 40px 0px"
                  className="lg:col-span-7 flex"
                >
                  {renderArticleWrapper(
                    featuredArticle,
                    <article className="group w-full h-full flex flex-col bg-white hover:bg-[#EEF4F8]/55 rounded-lg overflow-hidden transition-colors duration-200">
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]">
                        <img
                          src={getArticleImage(featuredArticle, "full", 960)}
                          alt={getArticleTitle(featuredArticle)}
                          width="720"
                          height="450"
                          loading="lazy"
                          onError={handleImageError}
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>

                      <div className="p-5 sm:p-7 flex flex-col flex-1 justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B]">
                            {getArticleSourceLabel(featuredArticle) && (
                              <>
                                <span className="font-bold text-[#F15F22]">
                                  {getArticleSourceLabel(featuredArticle)}
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              {formatDate(featuredArticle.pubDate || featuredArticle.created_at)}
                            </span>
                          </div>
                          <h3
                            className={`text-xl sm:text-2xl font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug line-clamp-2 ${
                              isRTL ? "font-cairo" : "font-heading"
                            }`}
                          >
                            {getArticleTitle(featuredArticle)}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3">
                            {getArticleContent(featuredArticle, 170)}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#E2E8F0] inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors">
                          <span>{t("services.readMore")}</span>
                          {isRTL ? (
                            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                          )}
                        </div>
                      </div>
                    </article>,
                    "block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg"
                  )}
                </ScrollReveal>
              )}

              {/* Right Column: Title Well + 2 Story Rows */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                <ScrollReveal
                  y={15}
                  rootMargin="120px 0px"
                  className="hidden lg:flex flex-col justify-center p-7 rounded-lg bg-[#EEF4F8] space-y-2.5"
                >
                  <h2
                    className={`text-2xl sm:text-[26px] font-bold tracking-[-0.01em] text-[#032C48] leading-tight ${
                      isRTL ? "font-cairo" : "font-heading"
                    }`}
                  >
                    {sectionTitle}
                  </h2>
                  <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {sectionDesc}
                  </p>
                </ScrollReveal>

                {listArticles.map((article, index) => (
                  <ScrollReveal
                    key={article.link || article.id || index}
                    y={15}
                    delay={index * 0.04}
                    rootMargin="150px 0px 40px 0px"
                    className="flex-1 flex"
                  >
                    {renderArticleWrapper(
                      article,
                      <article className="group flex items-center gap-4 p-4 rounded-lg bg-white hover:bg-[#EEF4F8] transition-colors duration-200 w-full h-full">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden shrink-0 bg-[#E2E8F0]">
                          <img
                            src={getArticleImage(article, "thumb", 240)}
                            alt={getArticleTitle(article)}
                            width="112"
                            height="112"
                            loading="lazy"
                            onError={handleImageError}
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="flex flex-col justify-center flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#64748B]">
                            {getArticleSourceLabel(article) && (
                              <>
                                <span className="font-bold text-[#F15F22] truncate">
                                  {getArticleSourceLabel(article)}
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                              {formatDate(article.pubDate || article.created_at)}
                            </span>
                          </div>

                          <h3
                            className={`text-sm sm:text-[15px] font-bold text-[#032C48] group-hover:text-[#F15F22] line-clamp-2 leading-snug transition-colors ${
                              isRTL ? "font-cairo" : "font-heading"
                            }`}
                          >
                            {getArticleTitle(article)}
                          </h3>

                          <p className="text-xs text-[#64748B] line-clamp-1 leading-relaxed">
                            {getArticleContent(article, 90)}
                          </p>
                        </div>
                      </article>,
                      "block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg"
                    )}
                  </ScrollReveal>
                ))}
              </div>
            </div>

            {/* Part 2: Secondary 3-Column Row (Zero overlay badges, clean image + text) */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {gridArticles.map((article, index) => (
                  <ScrollReveal
                    key={article.link || article.id || index}
                    y={15}
                    delay={index * 0.04}
                    rootMargin="150px 0px 40px 0px"
                    className="flex"
                  >
                    {renderArticleWrapper(
                      article,
                      <article className="group flex flex-col w-full h-full bg-white hover:bg-[#EEF4F8]/70 rounded-lg overflow-hidden transition-colors duration-200">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]">
                          <img
                            src={getArticleImage(article, "thumb", 520)}
                            alt={getArticleTitle(article)}
                            width="380"
                            height="238"
                            loading="lazy"
                            onError={handleImageError}
                            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#64748B]">
                              {getArticleSourceLabel(article) && (
                                <>
                                  <span className="font-bold text-[#F15F22]">
                                    {getArticleSourceLabel(article)}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                                {formatDate(article.pubDate || article.created_at)}
                              </span>
                            </div>

                            <h3
                              className={`text-base font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug line-clamp-2 ${
                                isRTL ? "font-cairo" : "font-heading"
                              }`}
                            >
                              {getArticleTitle(article)}
                            </h3>

                            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed line-clamp-2">
                              {getArticleContent(article, 110)}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#E2E8F0] inline-flex items-center gap-1.5 text-xs font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors">
                            <span>{t("services.readMore")}</span>
                            {isRTL ? (
                              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                            )}
                          </div>
                        </div>
                      </article>,
                      "block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg"
                    )}
                  </ScrollReveal>
                ))}
              </div>
            )}

            {/* Bottom CTA */}
            <div className="pt-2 flex justify-end">
              <Link
                to={`/${currentLang}/articles/`}
                className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] rounded-lg px-2 py-1"
              >
                <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
                {isRTL ? (
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                )}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default memo(NewsSection);
