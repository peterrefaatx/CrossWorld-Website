import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import {
  Calendar,
  ArrowRight,
  ArrowLeft,
  Mail,
  Clock,
  MapPin,
  FileText,
  Home,
  Share2
} from "lucide-react";
import { motion } from "framer-motion";
import staticArticles from "@/data/articles";
import { articleSeoMeta } from "@/data/articleSeoData";
import { detectArticleCluster } from "@/data/articleClusters";
import { trackEvent, trackWhatsAppClick } from "@/lib/analytics";
import { articles as apiArticles } from "@/api/apiClient";
import { CONTACT } from "@/config/constants";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import RichArticleBody from "@/components/article/RichArticleBody";
import ArticleIndex from "@/components/article/ArticleIndex";
import ConsultationCard from "@/components/article/ConsultationCard";
import RelatedArticles from "@/components/article/RelatedArticles";
import { extractArticleSections } from "@/components/article/sectionUtils";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";

const HEX_ID_TO_SLUG = {
  "6ac28ae63e8d70c69df97254": "autonomo-freelancer-spain-digital-nomad-guide-2026",
  "6ac28ae63e8d70c69df97255": "best-spanish-cities-digital-nomads-cost-comparison-2026",
  "6ac28948ad08530681f194c7": "digital-nomad-spain-consulate-vs-uge-application-2026",
  "6ac28948ad08530681f194c6": "beckham-law-digital-nomad-spain-taxes-2026",
  "6ac28948ad08530681f194c5": "digital-nomad-visa-spain-requirements-2026",
  "6a1b1c70b69ae6561c054fd4": "regularizacion-menores-formulario-ex25-espana-2026",
  "6a1b1b473b576e9395a31279": "admision-a-tramite-numero-seguridad-social-regularizacion-2026",
  "6a1b1b473b576e9395a31278": "plan-choque-agilizar-nacionalidad-espanola-2026",
  "6a1b1b473b576e9395a31277": "semana-primera-ley-regularizacion-inmigrantes-espana-2026",
  "6a1b1b473b576e9395a31276": "voluntariado-espana-union-europea-cuerpo-solidaridad",
  "6a1b1b473b576e9395a31275": "lista-asociaciones-informe-vulnerabilidad-espana-2026",
  "digital-nomad-visa-egypt-approval-autonomo-2026": "caso-real-aprobacion-nomada-digital-egipto-autonomo-3-anos",
  "approval-residencia-menor-nacido-espana-2026": "aprobacion-residencia-menor-nacido-espana-nacionalidad-un-ano",
  "concesion-nomada-digital-autonomo-madrid-2026": "concesion-oficial-residencia-nomada-digital-egipto-autonomo-madrid",
};

const matchesArticleId = (a, targetId) => {
  if (!a || !targetId) return false;
  return (
    a.slug === targetId ||
    a.slug_ar === targetId ||
    a.slug_en === targetId ||
    a.slugEn === targetId ||
    a.id?.toString() === targetId ||
    a._id?.toString() === targetId
  );
};

export default function Article() {
  const { id, lang } = useParams();
  const currentLang = lang || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const location = useLocation();
  const navigate = useNavigate();

  // Retrieve origin page if reader arrived from a paginated articles list
  const fromPage = useMemo(() => {
    if (location.state?.fromPage && Number(location.state.fromPage) > 1) {
      return Number(location.state.fromPage);
    }
    const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
    return !isNaN(stored) && stored > 1 ? stored : 1;
  }, [location.state]);

  const backToArticlesUrl = fromPage > 1
    ? `/${currentLang}/articles/?tab=articles&page=${fromPage}`
    : `/${currentLang}/articles/?tab=articles`;

  const [article, setArticle] = useState(null);
  const [allArticles, setAllArticles] = useState(staticArticles);
  const [loading, setLoading] = useState(true);
  const [showMobileBar, setShowMobileBar] = useState(false);

  const articleCluster = useMemo(
    () => detectArticleCluster(article),
    [article]
  );

  useEffect(() => {
    const syncMobileBar = () => {
      const isStickyActive = window.scrollY > 360;
      setShowMobileBar(isStickyActive);
      document.body.classList.toggle("article-sticky-bar-active", isStickyActive);
    };
    window.addEventListener("scroll", syncMobileBar, { passive: true });
    syncMobileBar();
    return () => {
      window.removeEventListener("scroll", syncMobileBar);
      document.body.classList.remove("article-sticky-bar-active");
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    // Immediate redirect if accessed via a legacy hex ObjectId (e.g. 6ac28ae63e8d70c69df97254)
    if (id && HEX_ID_TO_SLUG[id]) {
      navigate(`/${currentLang}/article/${HEX_ID_TO_SLUG[id]}/`, { replace: true });
      return;
    }

    const fetchArticle = async () => {
      try {
        setLoading(true);

        // Strict SEO Check: Redirect legacy numeric IDs (e.g. /article/9, /article/13) to articles hub
        // Articles must only be accessed via their official SEO slug
        if (/^\d+$/.test(id?.trim())) {
          navigate(`/${currentLang}/articles/?tab=articles`, { replace: true });
          return;
        }

        // 1. Check local static articles strictly by slug (ar/en) or hex id
        const localFound = staticArticles.find(
          (a) =>
            a.slug === id ||
            a.slug_ar === id ||
            a.slug_en === id ||
            a.slugEn === id ||
            a.id?.toString() === id ||
            a._id?.toString() === id
        );
        if (localFound) {
          setArticle(localFound);
          // Try to load full catalogue in background for related articles without overwriting static catalogue
          apiArticles.getPublished().then(pub => {
            if (Array.isArray(pub) && pub.length > 0) {
              setAllArticles(prev => {
                const base = Array.isArray(prev) && prev.length >= staticArticles.length ? [...prev] : [...staticArticles];
                const seenKeys = new Set(base.map(a => a.slug || a.slug_ar || a.id?.toString()).filter(Boolean));
                pub.forEach(item => {
                  const key = item.slug || item.slug_ar || item.id?.toString();
                  if (key && !seenKeys.has(key)) {
                    seenKeys.add(key);
                    base.push(item);
                  }
                });
                return base;
              });
            }
          }).catch(() => {});
          return;
        }

        // 2. Check published articles list
        try {
          const published = await apiArticles.getPublished();
          if (Array.isArray(published) && published.length > 0) {
            const combined = [...staticArticles];
            const seenKeys = new Set(combined.map(a => a.slug || a.slug_ar || a.id?.toString()).filter(Boolean));
            published.forEach(item => {
              const key = item.slug || item.slug_ar || item.id?.toString();
              if (key && !seenKeys.has(key)) {
                seenKeys.add(key);
                combined.push(item);
              }
            });
            setAllArticles(combined);
            const foundInPublished = combined.find(
              (a) =>
                a.slug === id ||
                a.slug_ar === id ||
                a.slug_en === id ||
                a.slugEn === id ||
                a.id?.toString() === id ||
                a._id?.toString() === id
            );
            if (foundInPublished) {
              setArticle(foundInPublished);
              return;
            }
          }
        } catch (pubErr) {
          console.warn("Could not query published articles:", pubErr);
        }

        // 3. Fall back to backend API
        const data = await apiArticles.getById(id);
        if (data) {
          setArticle(data);
        } else {
          setArticle(null);
        }
      } catch (err) {
        console.warn("Failed to load article from API, checking static data:", err);
        const found = staticArticles.find(
          (a) =>
            a.slug === id ||
            a.slug_ar === id ||
            a.slug_en === id ||
            a.slugEn === id
        );
        setArticle(found || null);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  // Multilingual properties resolution
  const articleTitle = useMemo(() => {
    if (!article) return "";
    if (!isRTL) {
      return article.title_en || article.titleEn || article.title || "";
    }
    return article.title_ar || article.title || "";
  }, [article, isRTL]);

  const articleContent = useMemo(() => {
    if (!article) return "";
    if (!isRTL) {
      return article.content_en || article.contentEn || article.content || "";
    }
    return article.content_ar || article.content || "";
  }, [article, isRTL]);

  const articleCategory = useMemo(() => {
    if (!article) return "";
    if (!isRTL) {
      const rawEn = article.category_en || article.categoryEn || article.category || "";
      if (rawEn && !/[\u0600-\u06FF]/.test(rawEn)) return rawEn;
      return detectArticleCluster(article).categoryEn;
    }
    return article.category_ar || article.category || "";
  }, [article, isRTL]);

  // Extract sections wisely for Table of Contents (Index)
  const sections = useMemo(() => {
    if (!article || !articleContent) return [];
    return extractArticleSections(articleContent, article.steps, article.faqs, isRTL);
  }, [article, articleContent, isRTL]);

  const arSlug = useMemo(() => {
    if (!article) return id;
    return article.slug_ar || article.slug || article.id;
  }, [article, id]);

  const enSlug = useMemo(() => {
    if (!article) return id;
    return article.slug_en || article.slugEn || article.slug || article.id;
  }, [article, id]);

  const currentSlug = isRTL ? arSlug : enSlug;

  // Canonical SEO URL redirect: only run once the loaded article matches the current route id
  useEffect(() => {
    if (loading || !article || !id || !matchesArticleId(article, id)) return;
    const targetSlug = isRTL
      ? (article.slug_ar || article.slug)
      : (article.slug_en || article.slugEn || article.slug);
    if (targetSlug && id !== targetSlug) {
      navigate(`/${currentLang}/article/${targetSlug}/`, { replace: true });
    }
  }, [article, id, loading, isRTL, currentLang, navigate]);



  const articleDesc = useMemo(() => {
    if (!isRTL) {
      if (article?.description_en || article?.descriptionEn) {
        return article.description_en || article.descriptionEn;
      }
    } else {
      if (article?.description_ar || article?.description) {
        return article.description_ar || article.description;
      }
    }
    if (!articleContent) {
      return isRTL ? "خدمات الهجرة والإقامة في إسبانيا" : "Immigration and residency legal services in Spain";
    }
    return articleContent.substring(0, 160).replace(/\s+/g, " ").trim();
  }, [article, articleContent, isRTL]);

  const seoData = article ? articleSeoMeta[article.id] : null;
  const articleMetaTitle = seoData
    ? (isRTL ? seoData.titleAr : seoData.titleEn)
    : (articleTitle || "CrossWorld");
  const articleMetaDesc = seoData
    ? (isRTL ? seoData.descAr : seoData.descEn)
    : articleDesc;

  const articleSchema = useMemo(() => {
    if (!article) return null;
    const schema = {
      "@type": "Article",
      "headline": articleTitle,
      "description": articleMetaDesc,
      "inLanguage": isRTL ? "ar" : "en",
      "author": {
        "@type": "Organization",
        "name": "CrossWorld",
        "url": "https://www.crossworldspain.com",
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://www.crossworldspain.com/${currentLang}/article/${currentSlug}/`,
      },
      "publisher": {
        "@type": "Organization",
        "name": "CrossWorld",
        "url": "https://www.crossworldspain.com",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.crossworldspain.com/images/Navbarlogo.svg",
        },
      },
      "isAccessibleForFree": true,
    };
    if (articleCategory) {
      schema.articleSection = articleCategory;
    }
    if (articleContent) {
      schema.wordCount = articleContent.split(/\s+/).filter(Boolean).length;
    }
    if (article.image) {
      schema.image = article.image.startsWith("http")
        ? article.image
        : `https://www.crossworldspain.com${article.image}`;
    }
    if (article.created_at) {
      schema.datePublished = new Date(article.created_at).toISOString();
      schema.dateModified = article.updated_at
        ? new Date(article.updated_at).toISOString()
        : new Date(article.created_at).toISOString();
    }
    return schema;
  }, [article, articleTitle, articleDesc, articleContent, articleCategory, isRTL, currentLang, currentSlug]);

  // Generate Google Rich Snippet FAQPage Schema if article has FAQs
  const faqSchema = useMemo(() => {
    if (!article) return null;
    let questionsList = [];

    if (Array.isArray(article.faqs) && article.faqs.length > 0) {
      questionsList = article.faqs.map((f) => ({
        "@type": "Question",
        "name": !isRTL ? (f.question_en || f.question || f.q) : (f.question || f.q),
        "acceptedAnswer": {
          "@type": "Answer",
          "text": !isRTL ? (f.answer_en || f.answer || f.a) : (f.answer || f.a),
        },
      }));
    } else if (articleContent && (articleContent.includes("س:") || articleContent.includes("Q:"))) {
      // Auto-extract FAQ from markdown content if explicit faqs array is missing
      const regex = /(?:س|Q):\s*([^\n]+)\s*\n+(?:ج|A):\s*([^\n]+(?:\n(?!(?:س|Q):|---)[^\n]+)*)/gi;
      let match;
      while ((match = regex.exec(articleContent)) !== null) {
        questionsList.push({
          "@type": "Question",
          "name": match[1].trim(),
          "acceptedAnswer": {
            "@type": "Answer",
            "text": match[2].trim(),
          },
        });
      }
    }

    if (questionsList.length === 0) return null;

    return {
      "@type": "FAQPage",
      "mainEntity": questionsList,
    };
  }, [article, articleContent, isRTL]);

  const combinedSchema = useMemo(() => {
    if (!articleSchema) return null;
    if (faqSchema) {
      return [articleSchema, faqSchema];
    }
    return articleSchema;
  }, [articleSchema, faqSchema]);

  // Article-specific OG meta tags
  const articleMetaOG = useMemo(() => {
    if (!article) return null;
    return {
      publishedTime: article.created_at ? new Date(article.created_at).toISOString() : undefined,
      modifiedTime: (article.updated_at || article.created_at)
        ? new Date(article.updated_at || article.created_at).toISOString()
        : undefined,
      author: 'CrossWorld',
      section: articleCategory || undefined,
    };
  }, [article, articleCategory]);

  const articleBreadcrumbs = useMemo(() => {
    return [
      { name: isRTL ? "الرئيسية" : "Home", url: `https://www.crossworldspain.com/${currentLang}/` },
      { name: isRTL ? "المقالات" : "Articles", url: `https://www.crossworldspain.com/${currentLang}/articles/?tab=articles` },
      {
        name: articleTitle || "Article",
        url: `https://www.crossworldspain.com/${currentLang}/article/${currentSlug}/`,
      },
    ];
  }, [isRTL, currentLang, articleTitle, currentSlug]);

  if (loading) {
    return <div className="min-h-screen bg-[#F8FAFB]" />;
  }

  if (!article) {
    return (
      <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen bg-[#F8FAFB] flex items-center justify-center p-6 text-center">
        <SEO
          fallbackTitle={isRTL ? "المقال غير متوفر" : "Article Not Found"}
          noindex={true}
          noHreflang={true}
        />
        <div className="max-w-md bg-white p-8 rounded-[5px] border border-[#032C48]/10 shadow-sm space-y-4">
          <FileText className="w-12 h-12 text-[#032C48]/40 mx-auto" />
          <h2 className="text-xl font-bold text-[#032C48]">
            {isRTL ? "المقال غير متوفر" : "Article Not Found"}
          </h2>
          <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
            {isRTL
              ? "المقال الذي تبحث عنه قد تم نقله أو تحديثه في قواعد البيانات الرسمية."
              : "The article you are looking for may have been moved or updated."}
          </p>
          <Link
            to={backToArticlesUrl}
            className="cta-hover inline-flex items-center gap-2 px-5 py-2.5 bg-[#032C48] hover:bg-[#F15F22] text-white text-xs font-bold rounded-[5px]"
          >
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isRTL ? "العودة لقائمة الأخبار" : "Back to News"}</span>
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = article.created_at
    ? new Date(article.created_at).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-screen bg-[#F8FAFB] text-[#032C48] selection:bg-[#F15F22] selection:text-white pb-20 lg:pb-0"
    >
      <SEO
        fallbackTitle={articleMetaTitle || "CrossWorld"}
        fallbackDesc={articleMetaDesc}
        canonicalPath={`/${currentLang}/article/${currentSlug}/`}
        ogType="article"
        image={article?.image || undefined}
        noHreflang={false}
        hreflangAlternates={{
          ar: `/ar/article/${arSlug}/`,
          en: `/en/article/${enSlug}/`,
          xDefault: `/ar/article/${arSlug}/`,
        }}
        breadcrumbs={articleBreadcrumbs}
        schema={combinedSchema}
        articleMeta={articleMetaOG}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Header Section (Navy Brand Background)
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-[#032C48] text-white pt-24 sm:pt-28 pb-10 sm:pb-14 relative overflow-hidden">
        {/* Watermark Stencil */}
        <div
          className="absolute -bottom-10 -right-10 rtl:-left-10 rtl:right-auto w-56 h-56 opacity-5 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img src="/images/logostencil.svg" alt="" className="w-full h-full object-contain" />
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumbs Navigation */}
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-[13px] text-white/80 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-[5px] border border-white/15">
              <li className="flex items-center gap-1.5">
                <Link
                  to={`/${currentLang}/`}
                  className="hover:text-[#F15F22] transition-colors flex items-center gap-1 font-medium"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{isRTL ? "الرئيسية" : "Home"}</span>
                </Link>
                <span className="opacity-40">/</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Link
                  to={backToArticlesUrl}
                  onClick={(e) => {
                    if (window.history.length > 1 && (location.state?.fromPage || sessionStorage.getItem("crossworld_last_articles_page"))) {
                      e.preventDefault();
                      navigate(backToArticlesUrl);
                    }
                  }}
                  className="hover:text-[#F15F22] transition-colors font-medium"
                >
                  <span>{isRTL ? "المقالات" : "Articles"}</span>
                </Link>
                <span className="opacity-40">/</span>
              </li>
              <li className="text-white font-bold truncate max-w-[200px] sm:max-w-[340px] md:max-w-[460px]">
                <span aria-current="page" title={articleTitle}>{articleTitle}</span>
              </li>
            </ol>
          </nav>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="flex flex-col sm:flex-row sm:items-center items-start gap-3 sm:gap-4 mb-5">
              {articleCategory && (
                <span className="bg-[#F15F22] text-white text-xs font-bold px-3 py-1 rounded-[5px] inline-block max-w-full">
                  {articleCategory}
                </span>
              )}

              <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto sm:flex-1">
                {formattedDate && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-white/85 font-medium whitespace-nowrap">
                    <Calendar className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                    <span>{formattedDate}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const shareUrl = `https://www.crossworldspain.com/${currentLang}/article/${currentSlug}/`;
                    if (navigator.share) {
                      navigator.share({ title: articleTitle, url: shareUrl }).catch(() => {});
                    } else {
                      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(articleTitle + '\n' + shareUrl)}`, '_blank', 'noopener,noreferrer');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold rounded-[5px] transition-colors shadow-xs shrink-0 sm:ms-auto cursor-pointer"
                  title={isRTL ? "مشاركة المقال عبر واتساب" : "Share via WhatsApp"}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isRTL ? "مشاركة" : "Share"}</span>
                </button>
              </div>
            </div>

            <h1 className={`text-xl sm:text-3xl lg:text-4xl font-black text-white leading-normal sm:leading-[1.55] lg:leading-[1.6] max-w-4xl drop-shadow-sm ${isRTL ? "font-cairo" : "font-heading"}`}>
              {articleTitle}
            </h1>
          </motion.div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. Content & Sticky Sidebar
         ───────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          
          {/* Main Article Body (8 cols) - Image is kept ONLY on this side */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-8 space-y-6"
          >
            {/* Featured Image (Only on main article side, NOT above sidebar) */}
            {article.image && (
              <div className="w-full rounded-[6px] overflow-hidden shadow-xs border border-[#032C48]/10 bg-white aspect-video max-h-[460px]">
                <img
                  src={getOptimizedImageUrl(article.image, { variant: "full", width: 960 })}
                  alt={articleTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Mobile-only Table of Contents (Shown at top of article on mobile, never at bottom) */}
            {sections && sections.length >= 2 && (
              <div className="lg:hidden">
                <ArticleIndex sections={sections} isRTL={isRTL} isMobile={true} />
              </div>
            )}

            <RichArticleBody
              content={articleContent}
              steps={article.steps}
              faqs={article.faqs}
              sections={sections}
              category={articleCategory}
              formattedDate={formattedDate}
              currentLang={currentLang}
              isRTL={isRTL}
              articleId={article?.id}
              articleSlug={currentSlug}
            />

            {/* Back to articles button */}
            <div className="pt-2 flex justify-start">
              <Link
                to={backToArticlesUrl}
                className="cta-hover inline-flex items-center gap-2 px-5 py-2.5 bg-[#032C48] hover:bg-[#F15F22] text-white text-xs sm:text-sm font-bold rounded-[5px] shadow-xs"
              >
                {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{isRTL ? "العودة لجميع المقالات" : "Back to All Articles"}</span>
              </Link>
            </div>
          </motion.article>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24 self-start">
            {/* 1. Article Index / Table of Contents (Desktop Sticky Sidebar only) */}
            <div className="hidden lg:block">
              <ArticleIndex sections={sections} isRTL={isRTL} isMobile={false} />
            </div>

            {/* 2. Free Consultation Card (Shown below article on mobile/tablet; hidden on desktop where wide 3-button in-article CTA renders) */}
            <div className="lg:hidden">
              <ConsultationCard
                currentLang={currentLang}
                isRTL={isRTL}
                category={articleCategory}
                articleId={article?.id}
                articleSlug={currentSlug}
              />
            </div>

            {/* 3. Madrid Headquarters Office Card */}
            <div className="bg-[#F8FAFB] p-5 rounded-[6px] border border-[#032C48]/10 shadow-xs text-xs space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-2 border-b border-[#032C48]/10">
                <MapPin className="w-4 h-4 text-[#032C48]/75" />
                <span>{isRTL ? "مقرنا في مدريد" : "Madrid Headquarters"}</span>
              </div>
              <p className="text-[#032C48]/80 leading-relaxed font-medium">
                {CONTACT.address}
              </p>
              <div className="flex items-center gap-2 text-[#032C48]/80">
                <Clock className="w-3.5 h-3.5 text-[#032C48]/60 shrink-0" />
                <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
              </div>
              <div className="flex items-center gap-2 text-[#032C48]/80">
                <Mail className="w-3.5 h-3.5 text-[#032C48]/60 shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-[#032C48] font-medium transition-colors" dir="ltr">
                  {CONTACT.email}
                </a>
              </div>
            </div>
          </aside>

        </div>

        {/* 4. Related Articles at the Bottom */}
        <RelatedArticles
          currentArticle={article}
          allArticles={allArticles}
          currentLang={currentLang}
          isRTL={isRTL}
        />
      </div>

      {/* 5. Sticky Mobile Conversion Bar */}
      {showMobileBar && (
        <div
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#032C48]/15 px-3 py-2.5 shadow-lg"
          role="region"
          aria-label={isRTL ? "تواصل واستشارة سريعة" : "Quick Consultation Actions"}
        >
          <div className="max-w-lg mx-auto flex items-center gap-2">
            <Link
              to={`/${currentLang}/contact/?service=${articleCluster.serviceParam}`}
              onClick={() =>
                trackEvent("service_cta_click", {
                  placement: "mobile_sticky_bar",
                  service: articleCluster.serviceParam,
                  article_slug: currentSlug,
                  lang: currentLang,
                })
              }
              className="cta-hover flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-xs shadow-xs"
            >
              <span>{isRTL ? articleCluster.stickyBtnAr : articleCluster.stickyBtnEn}</span>
            </Link>

            <a
              href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
                isRTL ? articleCluster.waMessageAr : articleCluster.waMessageEn
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackWhatsAppClick();
                trackEvent("article_whatsapp_click", {
                  placement: "mobile_sticky_bar",
                  service: articleCluster.serviceParam,
                  article_slug: currentSlug,
                  lang: currentLang,
                });
              }}
              className="cta-hover inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-[#032C48] hover:bg-[#021D30] text-white font-bold text-xs shadow-xs shrink-0"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>{isRTL ? "تحدث معنا" : "Chat with us"}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
