import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import SEO from "@/components/SEO";
import {
  Calendar,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  ArrowUpRight,
  FileText
} from "lucide-react";
import { motion } from "framer-motion";
import staticArticles from "@/data/articles";
import { articles as apiArticles } from "@/api/apiClient";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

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
    ? `/${currentLang}/articles?page=${fromPage}`
    : `/${currentLang}/articles`;

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);

        // Strict SEO Check: Disable numeric IDs completely (e.g. /article/13)
        // Articles must only be accessed via their official SEO slug
        if (/^\d+$/.test(id?.trim())) {
          setArticle(null);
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
          return;
        }

        // 2. Check published articles list
        try {
          const published = await apiArticles.getPublished();
          if (Array.isArray(published)) {
            const foundInPublished = published.find(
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
      return article.category_en || article.categoryEn || article.category || "";
    }
    return article.category_ar || article.category || "";
  }, [article, isRTL]);

  const arSlug = useMemo(() => {
    if (!article) return id;
    return article.slug_ar || article.slug || article.id;
  }, [article, id]);

  const enSlug = useMemo(() => {
    if (!article) return id;
    return article.slug_en || article.slugEn || article.slug || article.id;
  }, [article, id]);

  const currentSlug = isRTL ? arSlug : enSlug;

  const renderContentWithLinks = (text) => {
    if (!text) return null;
    const tokenRegex = /(\[[^\]]+\]\([^\)]+\)|https?:\/\/[^\s]+)/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, index) => {
      if (!part) return null;
      const mdMatch = part.match(/^\[([^\]]+)\]\(([^\)]+)\)$/);
      if (mdMatch) {
        const linkText = mdMatch[1];
        const linkUrl = mdMatch[2];
        const isInternal = linkUrl.startsWith("/");
        if (isInternal) {
          // Dynamically adjust internal language route to match reader's current language
          const localizedLinkUrl = linkUrl.replace(/^\/(?:ar|en)\//, `/${currentLang}/`);
          return (
            <Link
              key={index}
              to={localizedLinkUrl}
              className="text-[#F15F22] hover:underline font-bold"
            >
              {linkText}
            </Link>
          );
        }
        return (
          <a
            key={index}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F15F22] hover:underline font-bold"
          >
            {linkText}
          </a>
        );
      }
      if (part.match(/^https?:\/\//)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#F15F22] hover:underline font-semibold break-all"
          >
            {part}
          </a>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.default || (isRTL ? "مرحباً، أود الاستفسار بخصوص مستجدات الهجرة والإقامة في إسبانيا" : "Hello, I would like to inquire about immigration and residency in Spain")
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const articleDesc = useMemo(() => {
    if (!articleContent) {
      return isRTL ? "خدمات الهجرة والإقامة في إسبانيا" : "Immigration and residency legal services in Spain";
    }
    return articleContent.substring(0, 160).replace(/\s+/g, " ").trim();
  }, [articleContent, isRTL]);

  const articleSchema = useMemo(() => {
    if (!article) return null;
    const schema = {
      "@type": "Article",
      "headline": articleTitle,
      "description": articleDesc,
      "inLanguage": isRTL ? "ar" : "en",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://www.crossworldspain.com/${currentLang}/article/${currentSlug}`,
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
    };
    if (article.image) {
      schema.image = article.image.startsWith("http")
        ? article.image
        : `https://www.crossworldspain.com${article.image}`;
    }
    if (article.created_at) {
      schema.datePublished = new Date(article.created_at).toISOString();
      schema.dateModified = new Date(article.created_at).toISOString();
    }
    return schema;
  }, [article, articleTitle, articleDesc, isRTL, currentLang, currentSlug]);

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

  if (loading) {
    return <div className="min-h-screen bg-[#F8FAFB]" />;
  }

  if (!article) {
    return (
      <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen bg-[#F8FAFB] flex items-center justify-center p-6 text-center">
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
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#032C48] hover:bg-[#F15F22] text-white text-xs font-bold rounded-[5px] transition-colors"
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
      className="min-h-screen bg-[#F8FAFB] text-[#032C48] selection:bg-[#F15F22] selection:text-white"
    >
      <SEO
        fallbackTitle={articleTitle || "CrossWorld"}
        fallbackDesc={articleDesc}
        canonicalPath={`/${currentLang}/article/${currentSlug}`}
        ogType="article"
        image={article?.image || undefined}
        noHreflang={false}
        hreflangAlternates={{
          ar: `/ar/article/${arSlug}`,
          en: `/en/article/${enSlug}`,
          xDefault: `/ar/article/${arSlug}`,
        }}
        schema={combinedSchema}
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
          {/* Back Navigation Link */}
          <Link
            to={backToArticlesUrl}
            onClick={(e) => {
              if (window.history.length > 1 && (location.state?.fromPage || sessionStorage.getItem("crossworld_last_articles_page"))) {
                e.preventDefault();
                navigate(backToArticlesUrl);
              }
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-white/80 hover:text-[#F15F22] transition-colors mb-5 font-semibold"
          >
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isRTL ? "العودة لجميع المقالات والأخبار" : "Back to All Articles"}</span>
          </Link>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="flex items-center gap-3 mb-4">
              {articleCategory && (
                <span className="bg-[#F15F22] text-white text-xs font-bold px-3 py-1 rounded-[5px]">
                  {articleCategory}
                </span>
              )}

              {formattedDate && (
                <span className="flex items-center gap-1.5 text-xs text-white/80 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#F15F22]" />
                  <span>{formattedDate}</span>
                </span>
              )}
            </div>

            <h1 className={`text-xl sm:text-3xl lg:text-4xl font-black text-white leading-snug sm:leading-tight max-w-4xl drop-shadow-sm ${isRTL ? "font-cairo" : "font-heading"}`}>
              {articleTitle}
            </h1>
          </motion.div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. Featured Image (if present)
         ───────────────────────────────────────────────────────────── */}
      {article.image && (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="aspect-video max-h-[460px] w-full rounded-[5px] overflow-hidden shadow-md border border-[#032C48]/15 bg-white"
          >
            <img src={article.image} alt={articleTitle} className="w-full h-full object-cover" />
          </motion.div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. Content & Sticky Sidebar
         ───────────────────────────────────────────────────────────── */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          
          {/* Main Article Body (8 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-8 space-y-8"
          >
            <div className="bg-white rounded-[5px] shadow-xs border border-[#032C48]/10 p-6 sm:p-9 lg:p-10">
              <div className="text-sm sm:text-base lg:text-[17px] text-[#032C48]/90 leading-relaxed sm:leading-loose whitespace-pre-wrap font-normal space-y-4">
                {renderContentWithLinks(articleContent)}
              </div>

              {/* Steps Guide (if present) */}
              {article.steps && article.steps.length > 0 && (
                <div className="mt-10 pt-10 border-t border-[#032C48]/10 space-y-6">
                  <h2 className="text-lg sm:text-xl font-bold text-[#032C48] pb-2 border-b-2 border-[#F15F22] inline-block">
                    {isRTL ? "دليل الخطوات التوضيحي:" : "Step-by-Step Guide:"}
                  </h2>

                  <div className="space-y-5">
                    {article.steps.map((s, index) => (
                      <div
                        key={index}
                        className="bg-[#EEF4F8] rounded-[5px] border border-[#032C48]/10 p-5 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-[5px] bg-[#032C48] text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {s.step}
                          </span>
                          <h3 className="font-bold text-sm sm:text-base text-[#032C48]">
                            {!isRTL ? (s.title_en || s.titleEn || s.title) : (s.title_ar || s.title)}
                          </h3>
                        </div>

                        <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed">
                          {!isRTL ? (s.description_en || s.descriptionEn || s.description) : (s.description_ar || s.description)}
                        </p>

                        {s.image && (
                          <div className="rounded-[5px] overflow-hidden border border-[#032C48]/10 shadow-xs max-w-xl mx-auto bg-white p-2">
                            <img
                              src={s.image}
                              alt={s.title}
                              className="w-full h-auto object-contain max-h-[450px]"
                              loading="lazy"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Back to articles button */}
            <div className="pt-2 flex justify-start">
              <Link
                to={`/${currentLang}/articles`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#032C48] hover:bg-[#F15F22] text-white text-xs sm:text-sm font-bold rounded-[5px] shadow-sm transition-colors"
              >
                {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{isRTL ? "العودة لجميع المقالات والأخبار" : "Back to All Articles"}</span>
              </Link>
            </div>
          </motion.article>

          {/* Sticky Sidebar (4 cols) */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            
            {/* Consultation Card */}
            <div className="bg-[#032C48] text-white p-6 sm:p-7 rounded-[5px] shadow-xl relative overflow-hidden">
              <div className="relative z-10 space-y-3.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold rounded-[5px] bg-[#F15F22] text-white tracking-wide">
                  {isRTL ? "تقييم قانوني أولي" : "Free Assessment"}
                </span>

                <h3 className="text-lg font-bold text-white leading-snug">
                  {isRTL ? "هل تود معرفة أثر هذه القوانين على ملفك؟" : "How do these regulations affect your case?"}
                </h3>

                <p className="text-xs text-white/80 leading-relaxed">
                  {isRTL
                    ? "تواصل مع محامينا المتخصصين في مدريد لمراجعة خيارات الإقامة الأكثر ملاءمة لظروفك."
                    : "Consult with our Madrid-based immigration lawyers to verify your eligibility and requirements."}
                </p>

                <div className="pt-2 space-y-2.5">
                  <Link
                    to={`/${currentLang}/contact`}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-xs sm:text-sm transition-colors rounded-[5px] shadow-md"
                  >
                    <span>{isRTL ? "احجز إستشارتك المجانية" : "Book Free Consultation"}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-xs transition-all rounded-[5px] shadow-xs active:scale-98"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>{isRTL ? "محادثة عبر واتساب" : "Chat on WhatsApp"}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Madrid Office Card */}
            <div className="bg-white p-5 sm:p-6 rounded-[5px] border border-[#032C48]/10 shadow-xs text-xs space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-2 border-b border-[#032C48]/10">
                <MapPin className="w-4 h-4 text-[#F15F22]" />
                <span>{isRTL ? "المقر القانوني في مدريد" : "Madrid Headquarters"}</span>
              </div>
              <p className="text-[#032C48]/80 leading-relaxed font-medium">
                {CONTACT.address}
              </p>
              <div className="flex items-center gap-2 text-[#032C48]/80">
                <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
              </div>
              <div className="flex items-center gap-2 text-[#032C48]/80">
                <Mail className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className="hover:text-[#F15F22] transition-colors" dir="ltr">
                  {CONTACT.email}
                </a>
              </div>
            </div>

          </aside>

        </div>
      </div>
    </div>
  );
}
