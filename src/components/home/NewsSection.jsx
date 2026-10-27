import React, { memo, useMemo, useState, useEffect } from "react";
import { articles, rss } from "@/api/apiClient";
import staticArticles from "@/data/articles";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { motion } from "framer-motion";

function NewsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const [articlesData, setArticlesData] = useState(staticArticles);
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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

        // Sort newest first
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
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const isRssArticle = (article) => article.source === "espanaenarabe.com";
  const isParaArticle = (article) => article.source === "parainmigrantes.info";
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);

  const sortedArticles = useMemo(() => {
    const combined = [...articlesData, ...rssData, ...paraData];
    return combined.sort((a, b) => {
      const dateA = new Date(a.created_at || a.pubDate);
      const dateB = new Date(b.created_at || b.pubDate);
      return dateB - dateA;
    });
  }, [articlesData, rssData, paraData]);

  // Mixed distribution:
  // 1 Featured Card + Title Card (Slot 1 in List) + 2 List items + 3 Grid cards
  const featuredArticle = sortedArticles[0] || null;
  const listArticles = sortedArticles.slice(1, 3);
  const gridArticles = sortedArticles.slice(3, 6);

  const getArticleSourceBadge = (article, isHero = false) => {
    if (isHero) return isRTL ? "أحدث الأخبار" : "Latest News";
    if (isParaArticle(article)) return !isRTL ? "Para Inmigrantes" : "بارا إنميغرانتس";
    if (isRssArticle(article)) return !isRTL ? "Spain in Arabic" : "إسبانيا بالعربي";
    return "CrossWorld";
  };

  const getArticleImage = (article) => {
    if (article.image && !article.image.includes("123.svg")) {
      if (isRssArticle(article)) {
        const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
        return `${apiBaseUrl}/v1/rss/image-proxy?url=${encodeURIComponent(article.image)}`;
      }
      return article.image;
    }
    return "/images/sspp11.jpeg";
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

    let cleaned = text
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

  return (
    <section
      id="news"
      dir={isRTL ? "rtl" : "ltr"}
      className="relative py-14 sm:py-16 lg:py-20 bg-[#EAF0F5] text-[#032C48] overflow-hidden font-opensans"
    >
      {/* Background Ambient Mesh Gradients - slightly deeper tones */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-24 left-1/4 w-[500px] h-[350px] rounded-full blur-3xl opacity-30"
          style={{
            background: "radial-gradient(circle, rgba(3, 44, 72, 0.15) 0%, rgba(3, 44, 72, 0) 70%)",
          }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[550px] h-[400px] rounded-full blur-3xl opacity-25"
          style={{
            background: "radial-gradient(circle, rgba(241, 95, 34, 0.12) 0%, rgba(241, 95, 34, 0) 70%)",
          }}
        />
      </div>

      {/* 100% Width Full Container (No Title or Description) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-[#032C48]/20 border-t-[#F15F22] rounded-full animate-spin" />
          </div>
        ) : sortedArticles.length === 0 ? (
          <div className="text-center py-20 text-[#032C48]/60 text-sm">
            {t("news.noResults") || (isRTL ? "لا توجد أخبار متاحة حالياً" : "No news available")}
          </div>
        ) : (
          <div className="flex flex-col gap-6 sm:gap-8">
            
            {/* Mobile View: Title Card is the FIRST card on small/tablet screens */}
            <div className="block lg:hidden">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "120px 0px" }}
                transition={{ duration: 0.35 }}
                className="p-5 sm:p-6 rounded-md bg-[#D9E3EC] transition-all duration-300 relative overflow-hidden shadow-xs"
              >
                {/* Logo Stencil Watermark in Section Background Color (#EAF0F5) */}
                <div
                  className="absolute -bottom-8 -right-8 rtl:-left-8 rtl:right-auto w-44 h-44 sm:w-56 sm:h-56 pointer-events-none select-none z-0"
                  aria-hidden="true"
                >
                  <img
                    src="/images/logostencil-news-bg.svg"
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>

                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#032C48] leading-tight mb-2 rtl:font-cairo relative z-10">
                  {isRTL ? (
                    <>
                      أخبار <span className="text-[#F15F22]">و</span>مستجدات
                    </>
                  ) : (
                    <>
                      News <span className="text-[#F15F22]">&</span> Updates
                    </>
                  )}
                </h2>

                <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed relative z-10">
                  {t(
                    "news.description",
                    "متابعة شاملة ويومية لآخر الأخبار والمستجدات، الشؤون القانونية والمجتمعية، وكل ما يهم المقيمين والقادمين إلى إسبانيا."
                  )}
                </p>
              </motion.div>
            </div>

            {/* PART 1: Top Mixed Block (Featured Card + List View Side-by-Side) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Featured Large Card (60% / 7 cols) */}
              {featuredArticle && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "150px 0px 50px 0px" }}
                  transition={{ duration: 0.4 }}
                  className="lg:col-span-7 flex flex-col"
                >
                  {isExternalArticle(featuredArticle) ? (
                    <a
                      href={featuredArticle.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative block w-full h-full min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] rounded-md overflow-hidden border border-black/10 hover:border-black/25 shadow-md hover:shadow-xl transition-all duration-300"
                    >
                      <img
                        src={getArticleImage(featuredArticle)}
                        alt={getArticleTitle(featuredArticle)}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 via-50% to-transparent pointer-events-none group-hover:via-black/45 transition-colors duration-300" />
                      
                      {/* Badge */}
                      <div className="absolute top-3.5 ltr:left-3.5 rtl:right-3.5 z-10">
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-sm bg-black/60 backdrop-blur-md border border-white/20 text-white shadow-sm">
                          {getArticleSourceBadge(featuredArticle, true)}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 z-10 flex flex-col justify-end text-white">
                        <div className="flex items-center gap-1.5 text-white/75 text-xs mb-2">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatDate(featuredArticle.pubDate || featuredArticle.created_at)}</span>
                        </div>
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 leading-tight group-hover:text-white/90 transition-colors line-clamp-2">
                          {getArticleTitle(featuredArticle)}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-4 line-clamp-2 sm:line-clamp-3">
                          {getArticleContent(featuredArticle, 160)}
                        </p>
                        <div className="pt-1">
                          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/15 group-hover:bg-white text-white group-hover:text-black text-xs font-semibold rounded-md border border-white/30 backdrop-blur-sm transition-all duration-300 shadow-sm">
                            <span>{t("services.readMore")}</span>
                            {isRTL ? (
                              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            )}
                          </span>
                        </div>
                      </div>
                    </a>
                  ) : (
                    <Link
                      to={`/${currentLang}/article/${getArticleSlug(featuredArticle)}/`}
                      className="group relative block w-full h-full min-h-[360px] sm:min-h-[420px] lg:min-h-[460px] rounded-md overflow-hidden border border-black/10 hover:border-black/25 shadow-md hover:shadow-xl transition-all duration-300"
                    >
                      <img
                        src={getArticleImage(featuredArticle)}
                        alt={getArticleTitle(featuredArticle)}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 via-50% to-transparent pointer-events-none group-hover:via-black/45 transition-colors duration-300" />
                      
                      {/* Badge */}
                      <div className="absolute top-3.5 ltr:left-3.5 rtl:right-3.5 z-10">
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-sm bg-black/60 backdrop-blur-md border border-white/20 text-white shadow-sm">
                          {getArticleSourceBadge(featuredArticle, true)}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 z-10 flex flex-col justify-end text-white">
                        <div className="flex items-center gap-1.5 text-white/75 text-xs mb-2">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatDate(featuredArticle.created_at)}</span>
                        </div>
                        <h3 className={`text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 leading-tight group-hover:text-white/90 transition-colors line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {getArticleTitle(featuredArticle)}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-4 line-clamp-2 sm:line-clamp-3">
                          {getArticleContent(featuredArticle, 160)}
                        </p>
                        <div className="pt-1">
                          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/15 group-hover:bg-white text-white group-hover:text-black text-xs font-semibold rounded-md border border-white/30 backdrop-blur-sm transition-all duration-300 shadow-sm">
                            <span>{t("services.readMore")}</span>
                            {isRTL ? (
                              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            )}
                          </span>
                        </div>
                      </div>
                    </Link>
                  )}
                </motion.div>
              )}

              {/* List View Beside Featured (40% / 5 cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-3.5 sm:gap-4">
                {/* 1. Title Slot (Desktop only - on mobile it appears as the first card above) */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "120px 0px" }}
                  transition={{ duration: 0.35 }}
                  className="hidden lg:flex flex-1 flex-col justify-center p-5 sm:p-6 rounded-md bg-[#D9E3EC] transition-all duration-300 relative overflow-hidden"
                >
                  {/* Logo Stencil Watermark in Section Background Color (#EAF0F5) */}
                  <div
                    className="absolute -bottom-8 -right-8 rtl:-left-8 rtl:right-auto w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 pointer-events-none select-none z-0"
                    aria-hidden="true"
                  >
                    <img
                      src="/images/logostencil-news-bg.svg"
                      alt=""
                      width="256"
                      height="256"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-3xl font-black tracking-tight text-[#032C48] leading-tight mb-2 rtl:font-cairo relative z-10">
                    {isRTL ? (
                      <>
                        أخبار <span className="text-[#F15F22]">و</span>مستجدات
                      </>
                    ) : (
                      <>
                        News <span className="text-[#F15F22]">&</span> Updates
                      </>
                    )}
                  </h2>

                  <p className="text-xs sm:text-sm lg:text-[15px] text-[#032C48]/80 leading-relaxed relative z-10">
                    {t(
                      "news.description",
                      "متابعة شاملة ويومية لآخر الأخبار والمستجدات، الشؤون القانونية والمجتمعية، وكل ما يهم المقيمين والقادمين إلى إسبانيا."
                    )}
                  </p>
                </motion.div>

                {/* 2. Remaining List Articles */}
                {listArticles.map((article, index) => {
                  const content = (
                      <div className="group flex items-center gap-3.5 sm:gap-4 p-3.5 sm:p-4 rounded-md bg-white/80 hover:bg-white border border-black/10 hover:border-black/20 shadow-sm hover:shadow-md transition-all duration-300 h-full">
                        {/* Thumbnail Image */}
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-md overflow-hidden shrink-0 border border-black/5 relative bg-slate-100">
                          <img
                            src={getArticleImage(article)}
                            alt={getArticleTitle(article)}
                            width="112"
                            height="112"
                            loading="lazy"
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        {/* List Content */}
                        <div className="flex flex-col justify-center flex-1 min-w-0">
                          <div className="flex items-center gap-2 text-[#032C48]/60 text-[11px] mb-1">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{formatDate(article.pubDate || article.created_at)}</span>
                            <span className="text-[#032C48]/40">•</span>
                            <span className="font-semibold text-[#032C48]/75 truncate">
                              {getArticleSourceBadge(article)}
                            </span>
                          </div>

                          <h3 className={`text-sm sm:text-base font-bold text-[#032C48] group-hover:text-black line-clamp-2 leading-snug mb-1 transition-colors ${isRTL ? "font-cairo" : "font-heading"}`}>
                            {getArticleTitle(article)}
                          </h3>

                          <p className="text-xs text-[#032C48]/75 line-clamp-1 leading-relaxed">
                            {getArticleContent(article, 90)}
                          </p>

                          <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#032C48] group-hover:text-black">
                            <span>{t("services.readMore")}</span>
                            {isRTL ? (
                              <ArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
                            ) : (
                              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                            )}
                          </div>
                        </div>
                      </div>
                    );

                    return (
                      <motion.div
                        key={article.link || article.id || index}
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "150px 0px 50px 0px" }}
                        transition={{ duration: 0.35, delay: index * 0.05 }}
                        className="flex-1"
                      >
                        {isExternalArticle(article) ? (
                          <a href={article.link} target="_blank" rel="noopener noreferrer" className="block h-full">
                            {content}
                          </a>
                        ) : (
                          <Link to={`/${currentLang}/article/${getArticleSlug(article)}/`} className="block h-full">
                            {content}
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

            {/* PART 2: Secondary Grid View (Next 3 Cards) */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-2">
                {gridArticles.map((article, index) => {
                  const cardContent = (
                    <div className="group relative block w-full min-h-[300px] sm:min-h-[330px] rounded-md overflow-hidden border border-black/10 hover:border-black/25 shadow-md hover:shadow-xl transition-all duration-300">
                      {/* Background Image */}
                      <img
                        src={getArticleImage(article)}
                        alt={getArticleTitle(article)}
                        width="380"
                        height="330"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />

                      {/* Neutral Cinematic Dark Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 via-50% to-transparent pointer-events-none group-hover:via-black/45 transition-colors duration-300" />

                      {/* Source Badge */}
                      <div className="absolute top-3.5 ltr:left-3.5 rtl:right-3.5 z-10">
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-sm bg-black/60 backdrop-blur-md border border-white/20 text-white shadow-sm">
                          {getArticleSourceBadge(article)}
                        </span>
                      </div>

                      {/* Bottom Content Area */}
                      <div className="absolute inset-x-0 bottom-0 p-5 z-10 flex flex-col justify-end text-white">
                        <div className="flex items-center gap-1.5 text-white/75 text-xs mb-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatDate(article.pubDate || article.created_at)}</span>
                        </div>

                        <h3 className={`text-base sm:text-lg font-bold text-white mb-1.5 leading-tight group-hover:text-white/90 transition-colors line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {getArticleTitle(article)}
                        </h3>

                        <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-3.5 line-clamp-2">
                          {getArticleContent(article, 100)}
                        </p>

                        <div className="pt-1">
                          <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 group-hover:bg-white text-white group-hover:text-black text-xs font-semibold rounded-md border border-white/30 backdrop-blur-sm transition-all duration-300 shadow-sm">
                            <span>{t("services.readMore")}</span>
                            {isRTL ? (
                              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );

                  return (
                    <motion.div
                      key={article.link || article.id || index}
                      initial={{ opacity: 0, y: 15 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "160px 0px 50px 0px" }}
                      transition={{ duration: 0.35, delay: index * 0.05 }}
                    >
                      {isExternalArticle(article) ? (
                        <a href={article.link} target="_blank" rel="noopener noreferrer" className="block">
                          {cardContent}
                        </a>
                      ) : (
                        <Link to={`/${currentLang}/article/${getArticleSlug(article)}/`} className="block">
                          {cardContent}
                        </Link>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* PART 3: Bottom CTA to View All Articles (Clickable text aligned Left in Arabic, Right in English) */}
            <div className="mt-6 sm:mt-8 flex justify-end">
              <Link
                to={`/${currentLang}/articles`}
                className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200 cursor-pointer select-none"
              >
                <span>{t("news.exploreAll") || (isRTL ? "عرض جميع الأخبار" : "View All News")}</span>
                {isRTL ? (
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                ) : (
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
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
