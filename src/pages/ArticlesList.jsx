import { useState, useMemo, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Home,
  LayoutGrid,
  List,
  ExternalLink,
  MessageCircle,
  Clock,
  Mail,
  MapPin,
  ArrowUpRight,
  FileText,
  ShieldCheck,
  BookOpen,
  Newspaper,
  Scale
} from "lucide-react";
import SEO from "@/components/SEO";
import { motion, AnimatePresence } from "framer-motion";
import staticArticles from "@/data/articles";
import { articles as apiArticles, rss } from "@/api/apiClient";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

export default function ArticlesList() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab: 'articles' (CrossWorld), 'spain-in-arabic', 'parainmigrantes'
  const currentTab = searchParams.get("tab") || "articles";
  // Active category filter for CrossWorld articles
  const selectedCategory = searchParams.get("category") || "all";

  // Read initial page from URL query string ?page=X or sessionStorage
  const [currentPage, setCurrentPage] = useState(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    if (!isNaN(pageFromUrl) && pageFromUrl >= 1) return pageFromUrl;
    const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
    if (!isNaN(stored) && stored >= 1) return stored;
    return 1;
  });
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const articlesPerPage = 12;

  const [articlesData, setArticlesData] = useState([]);
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync state with URL search params (e.g. browser back/forward)
  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    if (!isNaN(pageFromUrl) && pageFromUrl >= 1) {
      if (pageFromUrl !== currentPage) {
        setCurrentPage(pageFromUrl);
      }
      sessionStorage.setItem("crossworld_last_articles_page", pageFromUrl.toString());
    } else {
      // If no page in URL, check if there's a stored page to restore or default to 1
      const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
      if (!isNaN(stored) && stored > 1) {
        setCurrentPage(stored);
      } else {
        setCurrentPage(1);
      }
    }
  }, [searchParams]);

  // Scroll smoothly to articles section if restoring page > 1, or to top if page 1
  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
    const targetPage = (!isNaN(pageFromUrl) && pageFromUrl > 1) ? pageFromUrl : ((!isNaN(stored) && stored > 1) ? stored : 1);

    if (targetPage > 1) {
      setTimeout(() => {
        const element = document.getElementById("articles-main-section");
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Fetch local articles and Spain in Arabic / Para Inmigrantes RSS feeds in parallel
  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        const [articlesResult, rssResult, paraResult] = await Promise.allSettled([
          apiArticles.getPublished(),
          rss.getSpainInArabic(),
          rss.getParaInmigrantes(),
        ]);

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
            new Date(b.created_at || b.date || 0) -
            new Date(a.created_at || a.date || 0)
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
        console.error("Error loading articles data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, []);

  const isRssArticle = (article) => article.source === "espanaenarabe.com";
  const isParaArticle = (article) => article.source === "parainmigrantes.info";
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);

  const getArticleSourceBadge = (article) => {
    if (isRssArticle(article)) {
      return {
        label: !isRTL ? "Spain in Arabic" : t("news.spainInArabic", "إسبانيا بالعربي"),
        bg: "bg-[#032C48] text-white",
      };
    }
    if (isParaArticle(article)) {
      return {
        label: !isRTL ? "Para Inmigrantes" : t("news.paraInmigrantes", "Para Inmigrantes"),
        bg: "bg-[#F15F22] text-white",
      };
    }
    return {
      label: "CrossWorld",
      bg: "bg-[#032C48] text-white",
    };
  };

  const getArticleDate = (article) => article.created_at || article.pubDate;

  const getArticleTitle = (article) => {
    if (!article) return "";
    if (!isRTL) {
      return article.title_en || article.titleEn || article.title || "";
    }
    return article.title_ar || article.title || "";
  };

  const getArticleDescription = (article, maxLength = 160) => {
    if (!article) return "";
    let raw = "";
    if (!isRTL) {
      raw =
        article.description_en ||
        article.descriptionEn ||
        article.description ||
        article.content_en ||
        article.content ||
        "";
    } else if (isParaArticle(article)) {
      raw = article.description || article.content || "";
    } else {
      raw =
        article.description_ar ||
        article.description ||
        article.content_ar ||
        article.content ||
        "";
    }

    if (!raw) return "";

    // Comprehensive markdown and HTML tag cleanup
    let cleaned = raw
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

    if (cleaned.length <= maxLength) return cleaned;

    const truncated = cleaned.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(" ");
    return (lastSpace > maxLength * 0.75 ? truncated.substring(0, lastSpace) : truncated) + "…";
  };

  const getArticleContent = (article) => getArticleDescription(article, 160);

  const getArticleSlug = (article) => {
    if (!article) return "";
    if (!isRTL && (article.slug_en || article.slugEn)) {
      return article.slug_en || article.slugEn;
    }
    return article.slug_ar || article.slug || article.id;
  };

  const getArticleImage = (article) => {
    if (isParaArticle(article)) {
      return "/images/123.svg";
    }
    if (isRssArticle(article) && article.image) {
      const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
      return `${apiBaseUrl}/v1/rss/image-proxy?url=${encodeURIComponent(article.image)}`;
    }
    return article.image || "/images/sspp11.jpeg";
  };

  const formatDate = (date) => {
    if (!date) return "";
    try {
      return new Date(date).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  // Extract unique categories from CrossWorld articles
  const availableCategories = useMemo(() => {
    const set = new Set();
    articlesData.forEach((art) => {
      const cat = isRTL
        ? (art.category_ar || art.category)
        : (art.category_en || art.categoryEn || art.category);
      if (cat && typeof cat === "string" && cat.trim()) {
        set.add(cat.trim());
      }
    });
    return Array.from(set);
  }, [articlesData, isRTL]);

  const getArticleCategory = (article) => {
    if (!article) return "";
    if (!isRTL) {
      return article.category_en || article.categoryEn || article.category || "";
    }
    return article.category_ar || article.category || "";
  };

  const getReadingTime = (article) => {
    const text = (article.content || article.content_ar || article.content_en || "") + " " + (article.description || "");
    const wordCount = text.trim().split(/\s+/).length;
    const minutes = Math.max(3, Math.ceil(wordCount / 180));
    return isRTL ? `${minutes} دقائق قراءة` : `${minutes} min read`;
  };

  // Filtered dataset according to current tab and category
  const currentTabArticles = useMemo(() => {
    if (currentTab === "spain-in-arabic") {
      return rssData;
    }
    if (currentTab === "parainmigrantes") {
      return paraData;
    }
    // Tab "articles" (CrossWorld's original articles & guides)
    if (selectedCategory && selectedCategory !== "all") {
      return articlesData.filter((art) => {
        const cat = isRTL
          ? (art.category_ar || art.category)
          : (art.category_en || art.categoryEn || art.category);
        return cat?.trim().toLowerCase() === selectedCategory.trim().toLowerCase();
      });
    }
    return articlesData;
  }, [currentTab, rssData, paraData, articlesData, selectedCategory, isRTL]);

  // Pagination calculation based on active tab
  const totalPages = Math.ceil(currentTabArticles.length / articlesPerPage) || 1;

  const paginatedArticles = useMemo(() => {
    const startIndex = (currentPage - 1) * articlesPerPage;
    return currentTabArticles.slice(startIndex, startIndex + articlesPerPage);
  }, [currentTabArticles, currentPage, articlesPerPage]);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  const handleTabChange = (newTab) => {
    if (newTab === currentTab) return;
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");

    const newParams = new URLSearchParams(searchParams);
    if (newTab === "articles") {
      newParams.delete("tab");
    } else {
      newParams.set("tab", newTab);
    }
    newParams.delete("category");
    newParams.delete("page");
    setSearchParams(newParams, { replace: false });

    const element = document.getElementById("articles-main-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleCategoryChange = (cat) => {
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");

    const newParams = new URLSearchParams(searchParams);
    if (!cat || cat === "all") {
      newParams.delete("category");
    } else {
      newParams.set("category", cat);
    }
    newParams.delete("page");
    setSearchParams(newParams, { replace: false });

    const element = document.getElementById("articles-main-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handlePageChange = (page) => {
    if (page === "..." || page < 1 || page > totalPages) return;
    setCurrentPage(page);
    sessionStorage.setItem("crossworld_last_articles_page", page.toString());

    // Update URL query parameters cleanly
    const newParams = new URLSearchParams(searchParams);
    if (page === 1) {
      newParams.delete("page");
    } else {
      newParams.set("page", page.toString());
    }
    setSearchParams(newParams, { replace: false });

    const element = document.getElementById("articles-main-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // WhatsApp support message
  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.default || "مرحباً، أود الاستفسار بخصوص مستجدات الهجرة والإقامة في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const listBreadcrumbs = useMemo(() => {
    const crumbs = [
      { name: isRTL ? "الرئيسية" : "Home", url: `https://www.crossworldspain.com/${currentLang}` },
      { name: isRTL ? "المقالات" : "Articles", url: `https://www.crossworldspain.com/${currentLang}/articles` },
    ];
    if (currentTab === "spain-in-arabic") {
      crumbs.push({
        name: isRTL ? "إسبانيا بالعربي" : "Spain in Arabic",
        url: `https://www.crossworldspain.com/${currentLang}/articles?tab=spain-in-arabic`,
      });
    } else if (currentTab === "parainmigrantes") {
      crumbs.push({
        name: "Parainmigrantes",
        url: `https://www.crossworldspain.com/${currentLang}/articles?tab=parainmigrantes`,
      });
    }
    return crumbs;
  }, [isRTL, currentLang, currentTab]);

  const articlesListSchema = useMemo(() => {
    const list = articlesData && articlesData.length > 0 ? articlesData : staticArticles;
    const topItems = (list || []).slice(0, 10).map((art, idx) => {
      const slug = isRTL ? (art.slug || art.id) : (art.slug_en || art.slug || art.id);
      const title = !isRTL ? (art.title_en || art.title) : art.title;
      return {
        "@type": "ListItem",
        "position": idx + 1,
        "name": title,
        "url": `https://www.crossworldspain.com/${currentLang}/article/${slug}/`,
      };
    });

    return {
      "@type": "CollectionPage",
      "name": isRTL
        ? "أحدث مقالات الهجرة والإقامة في إسبانيا | CrossWorld"
        : "Latest Spain Immigration & Residency Articles | CrossWorld",
      "description": isRTL
        ? "دليل شامل ومقالات قانونية محدثة حول تأشيرات وإقامات إسبانيا، قانون الهجرة، وتجارب المستفيدين."
        : "Comprehensive guide and updated legal articles on Spanish visas, residency, immigration law, and practical procedures.",
      "url": `https://www.crossworldspain.com/${currentLang}/articles`,
      "mainEntity": {
        "@type": "ItemList",
        "numberOfItems": (list || []).length,
        "itemListElement": topItems,
      },
    };
  }, [articlesData, isRTL, currentLang]);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="bg-[#F8FAFB] min-h-screen text-[#032C48] selection:bg-[#F15F22] selection:text-white"
    >
      <SEO
        titleKey="seo.articles.title"
        descriptionKey="seo.articles.description"
        breadcrumbs={listBreadcrumbs}
        schema={articlesListSchema}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Photographic Asymmetric Brand Style)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 lg:pb-12 min-h-[270px] sm:min-h-[300px] lg:min-h-[330px] flex items-end overflow-hidden">
        {/* Authentic Spanish Architecture / Press Photographic Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/articles-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_35%] transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/30" />
          <div className="absolute inset-0 rtl:bg-gradient-to-l rtl:from-black/85 rtl:via-black/55 rtl:to-transparent ltr:bg-gradient-to-r ltr:from-black/85 ltr:via-black/55 ltr:to-transparent" />
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl text-right rtl:text-right ltr:text-left rtl:mr-0 rtl:ml-auto ltr:ml-0 ltr:mr-auto">
            {/* Breadcrumb Navigation */}
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className="inline-flex flex-wrap items-center gap-2 text-xs text-white/95 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 shadow-xs">
                <li className="flex items-center gap-1.5">
                  <Link
                    to={`/${currentLang}`}
                    className="hover:text-[#F15F22] transition-colors flex items-center gap-1.5 font-medium"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>{t("news.backToHome", "الرئيسية")}</span>
                  </Link>
                  <span className="opacity-40">/</span>
                </li>
                {currentTab === "articles" ? (
                  <li className="text-white font-bold">
                    <span aria-current="page">{isRTL ? "مقالات CrossWorld" : "CrossWorld Articles"}</span>
                  </li>
                ) : currentTab === "spain-in-arabic" ? (
                  <li className="text-white font-bold">
                    <span aria-current="page">{isRTL ? "إسبانيا بالعربي" : "Spain in Arabic"}</span>
                  </li>
                ) : (
                  <li className="text-white font-bold">
                    <span aria-current="page">Parainmigrantes</span>
                  </li>
                )}
              </ol>
            </nav>

            {/* Main Headline */}
            <h1
              className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[40px] font-black tracking-tight text-white leading-snug sm:leading-tight mb-2.5 ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {currentTab === "articles"
                ? isRTL ? "مقالات الهجرة والإقامة" : "Immigration & Residency Articles"
                : currentTab === "spain-in-arabic"
                ? isRTL ? "أخبار إسبانيا بالعربي" : "Spain in Arabic News"
                : isRTL ? "مستجدات Parainmigrantes" : "Parainmigrantes Updates"}
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm lg:text-[15px] text-white/85 leading-relaxed font-normal max-w-3xl">
              {currentTab === "articles"
                ? isRTL
                  ? "مقالات قانونية شاملة، شروط تفصيلية لكافة التأشيرات والإقامات في إسبانيا، وإجابات معتمدة على استفساراتكم."
                  : "Comprehensive legal articles, thorough visa & residency requirements in Spain, and verified answers to your legal inquiries."
                : currentTab === "spain-in-arabic"
                ? isRTL
                  ? "رصد وتغطية يومية منقولة عن صحيفة إسبانيا بالعربي الرسمية لمتابعة أحدث أخبار وقوانين الهجرة والمجتمع."
                  : "Daily syndicated coverage directly from Spain in Arabic tracking current affairs and immigration news."
                : isRTL
                  ? "أحدث التحديثات القانونية الصادرة عن مكاتب المحاماة والهجرة في إسبانيا باللغة الإسبانية نقلاً عن Parainmigrantes."
                  : "The latest legal updates and immigration reports in Spanish syndicated from Parainmigrantes."}
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Main Articles Section & Sticky Architectural Sidebar
         ───────────────────────────────────────────────────────────── */}
      <section
        id="articles-main-section"
        className="py-10 sm:py-14 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 min-h-[75vh]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-start">
          
          {/* Main Articles Stream (8 cols) */}
          <div className="lg:col-span-8 space-y-6">

            {/* Editorial Baseline Tabs (Centered, Clean, 100% Width) */}
            <div className="w-full border-b border-slate-200/90 pb-px">
              <nav
                aria-label={isRTL ? "أقسام المقالات ومصادر التغطية" : "Articles sections and news feeds"}
                className="grid grid-cols-3 -mb-px w-full"
              >
                {/* Tab 1: CrossWorld Articles */}
                <button
                  type="button"
                  onClick={() => handleTabChange("articles")}
                  className={`group relative flex items-center justify-center gap-2 sm:gap-2.5 py-3.5 px-2 sm:px-4 border-b-2 transition-all duration-200 cursor-pointer text-center ${
                    currentTab === "articles"
                      ? "border-[#F15F22] text-[#032C48]"
                      : "border-transparent text-slate-500 hover:text-[#032C48] hover:border-slate-300"
                  }`}
                >
                  <BookOpen
                    className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                      currentTab === "articles"
                        ? "text-[#F15F22]"
                        : "text-slate-400 group-hover:text-[#032C48]"
                    }`}
                  />
                  <span className={`text-xs sm:text-sm lg:text-[15px] font-bold truncate leading-tight ${currentTab === "articles" ? "text-[#032C48]" : "text-slate-700 group-hover:text-[#032C48]"} ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL ? "مقالات CrossWorld" : "CrossWorld Articles"}
                  </span>
                </button>

                {/* Tab 2: Spain in Arabic */}
                <button
                  type="button"
                  onClick={() => handleTabChange("spain-in-arabic")}
                  className={`group relative flex items-center justify-center gap-2 sm:gap-2.5 py-3.5 px-2 sm:px-4 border-b-2 transition-all duration-200 cursor-pointer text-center ${
                    currentTab === "spain-in-arabic"
                      ? "border-[#F15F22] text-[#032C48]"
                      : "border-transparent text-slate-500 hover:text-[#032C48] hover:border-slate-300"
                  }`}
                >
                  <Newspaper
                    className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                      currentTab === "spain-in-arabic"
                        ? "text-[#F15F22]"
                        : "text-slate-400 group-hover:text-[#032C48]"
                    }`}
                  />
                  <span className={`text-xs sm:text-sm lg:text-[15px] font-bold truncate leading-tight ${currentTab === "spain-in-arabic" ? "text-[#032C48]" : "text-slate-700 group-hover:text-[#032C48]"} ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL ? "إسبانيا بالعربي" : "Spain in Arabic"}
                  </span>
                </button>

                {/* Tab 3: Parainmigrantes */}
                <button
                  type="button"
                  onClick={() => handleTabChange("parainmigrantes")}
                  className={`group relative flex items-center justify-center gap-2 sm:gap-2.5 py-3.5 px-2 sm:px-4 border-b-2 transition-all duration-200 cursor-pointer text-center ${
                    currentTab === "parainmigrantes"
                      ? "border-[#F15F22] text-[#032C48]"
                      : "border-transparent text-slate-500 hover:text-[#032C48] hover:border-slate-300"
                  }`}
                >
                  <Scale
                    className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                      currentTab === "parainmigrantes"
                        ? "text-[#F15F22]"
                        : "text-slate-400 group-hover:text-[#032C48]"
                    }`}
                  />
                  <span className={`text-xs sm:text-sm lg:text-[15px] font-bold truncate leading-tight ${currentTab === "parainmigrantes" ? "text-[#032C48]" : "text-slate-700 group-hover:text-[#032C48]"} ${isRTL ? "font-cairo" : "font-heading"}`}>
                    Parainmigrantes
                  </span>
                </button>
              </nav>
            </div>

            {/* 2. Spain in Arabic Disclaimer Header (Visible only when Spain in Arabic tab is selected) */}
            {currentTab === "spain-in-arabic" && (
              <div className="p-4 sm:p-5 bg-white rounded-2xl border-0 shadow-xs flex items-center justify-between gap-4 text-xs text-[#032C48]">
                <h3 className={`font-bold text-sm sm:text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL ? "مستجدات إسبانيا بالعربي" : "Spain in Arabic News Feed"}
                </h3>
                <a
                  href="https://espanaenarabe.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-[#032C48] text-slate-800 hover:text-white transition-all duration-200 font-semibold text-xs shrink-0 cursor-pointer shadow-2xs"
                >
                  <span>{isRTL ? "زيارة الموقع الرسمي" : "Official Website"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* 3. Parainmigrantes Disclaimer Header (Visible only when Parainmigrantes tab is selected) */}
            {currentTab === "parainmigrantes" && (
              <div className="p-4 sm:p-5 bg-white rounded-2xl border-0 shadow-xs flex items-center justify-between gap-4 text-xs text-[#032C48]">
                <h3 className={`font-bold text-sm sm:text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL ? "أحدث الأخبار القانونية من Parainmigrantes" : "Parainmigrantes Legal News"}
                </h3>
                <a
                  href="https://www.parainmigrantes.info"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-orange-50 hover:bg-[#F15F22] text-[#F15F22] hover:text-white transition-all duration-200 font-semibold text-xs shrink-0 cursor-pointer shadow-2xs"
                >
                  <span>{isRTL ? "زيارة الموقع الرسمي" : "Official Website"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <AnimatePresence mode="wait">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 animate-pulse">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-64 bg-white rounded-2xl border border-slate-200/80 shadow-xs" />
                  ))}
                </div>
              ) : paginatedArticles.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex flex-col items-center justify-center text-center py-20 px-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs"
                >
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-[#032C48]/60 mb-4">
                    <FileText className="w-7 h-7" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#032C48] mb-1">
                    {t("news.noResults", "لا توجد عناصر متاحة حالياً")}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md">
                    {isRTL
                      ? "تابعنا باستمرار للاطلاع على أحدث قرارات وتحديثات الهجرة والإقامة في إسبانيا."
                      : "Stay tuned for the latest immigration decisions and residency updates in Spain."}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={currentTab + selectedCategory + currentPage + viewMode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {/* Results Count Headline & View Mode Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#032C48]/10 text-xs text-[#032C48]/70">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#032C48]">
                        {currentTab === "articles"
                          ? isRTL ? "مقالات CrossWorld: " : "CrossWorld Articles: "
                          : currentTab === "spain-in-arabic"
                          ? isRTL ? "أخبار إسبانيا بالعربي: " : "Spain in Arabic News: "
                          : isRTL ? "أخبار Parainmigrantes: " : "Parainmigrantes News: "}
                      </span>
                      <span>
                        {currentTabArticles.length}{" "}
                        {currentTab === "articles"
                          ? isRTL ? "دليل ومقال قانوني" : "legal guides & articles"
                          : isRTL ? "خبر وتقرير" : "news reports"}
                      </span>
                      {currentTabArticles.length > 0 && (
                        <>
                          <span className="text-[#032C48]/30">|</span>
                          <span>
                            {isRTL ? "الصفحة " : "Page "}
                            <span className="font-bold text-[#032C48]">{currentPage}</span>
                            {isRTL ? " من " : " of "}
                            <span className="font-bold text-[#032C48]">{totalPages}</span>
                          </span>
                        </>
                      )}
                    </div>

                    {/* View Mode Switcher (Grid / List) */}
                    <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-slate-200/80 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => setViewMode("grid")}
                        className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                          viewMode === "grid"
                            ? "bg-[#032C48] text-white shadow-2xs"
                            : "text-slate-500 hover:text-[#032C48]"
                        }`}
                        title={isRTL ? "عرض شبكي" : "Grid View"}
                        aria-label="Grid View"
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                          viewMode === "list"
                            ? "bg-[#032C48] text-white shadow-2xs"
                            : "text-slate-500 hover:text-[#032C48]"
                        }`}
                        title={isRTL ? "عرض قائمة" : "List View"}
                        aria-label="List View"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* ─────────────────────────────────────────────────────────
                      Grid Mode View
                     ───────────────────────────────────────────────────────── */}
                  {viewMode === "grid" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                      {paginatedArticles.map((article) => {
                        const isCrossWorld = currentTab === "articles";
                        const isExternal = isExternalArticle(article) || !isCrossWorld;
                        const articleUrl = isExternal
                          ? article.link
                          : `/${currentLang}/article/${getArticleSlug(article)}/`;

                        const CardWrapper = isExternal ? "a" : Link;
                        const linkProps = isExternal
                          ? { href: articleUrl, target: "_blank", rel: "noopener noreferrer" }
                          : { to: articleUrl, state: { fromPage: currentPage } };

                        const categoryName = getArticleCategory(article);

                        return (
                          <CardWrapper
                            key={article.id || article.link || article.slug}
                            {...linkProps}
                            className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden relative hover:-translate-y-0.5"
                          >
                            {/* Card Image */}
                            <div className="relative h-48 sm:h-52 overflow-hidden bg-slate-100 shrink-0">
                              <img
                                src={getArticleImage(article)}
                                alt={getArticleTitle(article)}
                                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                  getArticleImage(article).includes("123.svg")
                                    ? "bg-white object-contain p-6"
                                    : "object-cover"
                                }`}
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-75" />

                              {/* Source Badge */}
                              <div
                                className={`absolute top-3 ${
                                  isRTL ? "right-3" : "left-3"
                                } px-3 py-1 text-[11px] font-semibold rounded-full shadow-sm backdrop-blur-md ${
                                  isCrossWorld
                                    ? "bg-[#032C48]/90 text-white border border-white/20"
                                    : isParaArticle(article)
                                    ? "bg-[#F15F22]/90 text-white border border-white/20"
                                    : "bg-[#032C48]/90 text-white border border-white/20"
                                }`}
                              >
                                {isCrossWorld
                                  ? "CrossWorld"
                                  : isParaArticle(article)
                                  ? "Para Inmigrantes"
                                  : (isRTL ? "إسبانيا بالعربي" : "Spain in Arabic")}
                              </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                              <div className="space-y-2.5">
                                {/* Date & Reading Time */}
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-[#F15F22]" />
                                    <span>{formatDate(getArticleDate(article))}</span>
                                  </div>
                                  {isCrossWorld && (
                                    <div className="flex items-center gap-1 text-slate-500">
                                      <Clock className="w-3 h-3 text-[#F15F22]" />
                                      <span>{getReadingTime(article)}</span>
                                    </div>
                                  )}
                                </div>

                                {/* Category Tag (For CrossWorld Articles) */}
                                {isCrossWorld && categoryName && (
                                  <div className="pt-0.5">
                                    <span className="inline-block text-[11px] font-semibold text-[#F15F22] bg-[#FFF5F0] border border-[#F15F22]/20 px-2.5 py-0.5 rounded-full">
                                      {categoryName}
                                    </span>
                                  </div>
                                )}

                                {/* Title */}
                                <h3 className={`font-bold text-base sm:text-lg text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                                  {getArticleTitle(article)}
                                </h3>

                                {/* Snippet */}
                                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                                  {getArticleDescription(article, 140)}
                                </p>
                              </div>

                              {/* Footer Action */}
                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#F15F22]">
                                <span>
                                  {isCrossWorld
                                    ? (isRTL ? "قراءة الدليل بالكامل" : "Read Full Guide")
                                    : (isRTL ? "قراءة الخبر في المصدر" : "Read on Source")}
                                </span>
                                {isExternal ? (
                                  <ExternalLink className="w-3.5 h-3.5" />
                                ) : isRTL ? (
                                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                                ) : (
                                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                                )}
                              </div>
                            </div>
                          </CardWrapper>
                        );
                      })}
                    </div>
                  )}

                  {/* ─────────────────────────────────────────────────────────
                      List Mode View
                     ───────────────────────────────────────────────────────── */}
                                    {viewMode === "list" && (
                    <div className="space-y-4">
                      {paginatedArticles.map((article) => {
                        const isCrossWorld = currentTab === "articles";
                        const isExternal = isExternalArticle(article) || !isCrossWorld;
                        const articleUrl = isExternal
                          ? article.link
                          : `/${currentLang}/article/${getArticleSlug(article)}/`;

                        const CardWrapper = isExternal ? "a" : Link;
                        const linkProps = isExternal
                          ? { href: articleUrl, target: "_blank", rel: "noopener noreferrer" }
                          : { to: articleUrl, state: { fromPage: currentPage } };

                        const categoryName = getArticleCategory(article);

                        return (
                          <CardWrapper
                            key={article.id || article.link || article.slug}
                            {...linkProps}
                            className="group flex flex-col sm:flex-row bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden relative gap-5 p-4 sm:p-5 hover:-translate-y-0.5"
                          >
                            {/* Image Thumbnail */}
                            <div className="w-full sm:w-48 md:w-56 h-44 sm:h-auto rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                              <img
                                src={getArticleImage(article)}
                                alt={getArticleTitle(article)}
                                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                  getArticleImage(article).includes("123.svg")
                                    ? "bg-white object-contain p-4"
                                    : "object-cover"
                                }`}
                                loading="lazy"
                              />
                              <div
                                className={`absolute top-2.5 ${
                                  isRTL ? "right-2.5" : "left-2.5"
                                } px-2.5 py-0.5 text-[10px] font-semibold rounded-full shadow-sm backdrop-blur-md ${
                                  isCrossWorld
                                    ? "bg-[#032C48]/90 text-white border border-white/20"
                                    : isParaArticle(article)
                                    ? "bg-[#F15F22]/90 text-white border border-white/20"
                                    : "bg-[#032C48]/90 text-white border border-white/20"
                                }`}
                              >
                                {isCrossWorld
                                  ? "CrossWorld"
                                  : isParaArticle(article)
                                  ? "Para Inmigrantes"
                                  : (isRTL ? "إسبانيا بالعربي" : "Spain in Arabic")}
                              </div>
                            </div>

                            {/* Content Body */}
                            <div className="flex flex-col flex-1 justify-between space-y-3">
                              <div>
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-[#F15F22]" />
                                    <span>{formatDate(getArticleDate(article))}</span>
                                  </div>
                                  {isCrossWorld && (
                                    <div className="flex items-center gap-1 text-slate-500">
                                      <Clock className="w-3 h-3 text-[#F15F22]" />
                                      <span>{getReadingTime(article)}</span>
                                    </div>
                                  )}
                                </div>

                                {isCrossWorld && categoryName && (
                                  <div className="mb-2">
                                    <span className="inline-block text-[11px] font-semibold text-[#F15F22] bg-[#FFF5F0] border border-[#F15F22]/20 px-2.5 py-0.5 rounded-full">
                                      {categoryName}
                                    </span>
                                  </div>
                                )}

                                <h3 className={`font-bold text-base sm:text-lg text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug mb-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                                  {getArticleTitle(article)}
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3">
                                  {getArticleDescription(article, 190)}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#F15F22]">
                                <span>
                                  {isCrossWorld
                                    ? (isRTL ? "قراءة الدليل بالكامل" : "Read Full Guide")
                                    : (isRTL ? "قراءة الخبر في المصدر" : "Read on Source")}
                                </span>
                                {isExternal ? (
                                  <ExternalLink className="w-3.5 h-3.5" />
                                ) : isRTL ? (
                                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                                ) : (
                                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                                )}
                              </div>
                            </div>
                          </CardWrapper>
                        );
                      })}
                    </div>
                  )}

                  {/* ─────────────────────────────────────────────────────────
                      Pagination Controls
                     ───────────────────────────────────────────────────────── */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 pt-8 flex-wrap">
                      {/* Prev Button */}
                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="h-9 px-4 flex items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all text-xs font-semibold cursor-pointer shadow-2xs"
                        aria-label="Previous Page"
                      >
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                        <span className="ms-1">{isRTL ? "السابق" : "Prev"}</span>
                      </button>

                      {/* Numbers */}
                      {getPageNumbers().map((page, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          disabled={page === "..."}
                          className={`h-9 min-w-9 px-3.5 flex items-center justify-center rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                            currentPage === page
                              ? "bg-[#032C48] border-[#032C48] text-white shadow-xs"
                              : page === "..."
                              ? "border-transparent bg-transparent text-slate-500 cursor-default"
                              : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 shadow-2xs"
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                      {/* Next Button */}
                      <button
                        type="button"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-9 px-4 flex items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-all text-xs font-semibold cursor-pointer shadow-2xs"
                        aria-label="Next Page"
                      >
                        <span className="me-1">{isRTL ? "التالي" : "Next"}</span>
                        {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              Sticky Architectural Sidebar (4 cols on lg)
             ───────────────────────────────────────────────────────────── */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            
            {/* Card 1: Free Preliminary Case Assessment CTA */}
            <div className="bg-[#032C48] text-white p-6 sm:p-8 rounded-2xl border border-white/10 shadow-xl relative overflow-hidden">
              {/* Subtle Watermark */}
              <div
                className="absolute -bottom-8 -right-8 rtl:-left-8 rtl:right-auto w-36 h-36 opacity-10 pointer-events-none select-none"
                aria-hidden="true"
              >
                <img
                  src="/images/logostencil.svg"
                  alt=""
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="relative z-10 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded-full bg-[#F15F22] text-white tracking-wide shadow-xs">
                  {isRTL ? "استشارة مجانية" : "Free Consultation"}
                </span>

                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {isRTL
                    ? "هل تحتاج استشارة بخصوص قرارات الهجرة الحديثة؟"
                    : "Need guidance on the latest immigration updates?"}
                </h3>

                <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-normal">
                  {isRTL
                    ? "فريقنا في مدريد يراجع وضعك القانوني أو التأشيرة المناسبة لظروفك ويزودك بخطة عمل دقيقة."
                    : "Our team in Madrid reviews your situation and advises on the exact pathway best suited for your profile."}
                </p>

                <div className="pt-2 space-y-3">
                  <Link
                    to={`/${currentLang}/contact`}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm transition-all duration-200 rounded-full shadow-md hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>{isRTL ? "احجز إستشارتك المجانية" : "Book Free Consultation"}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-semibold text-xs sm:text-sm transition-all duration-200 rounded-full shadow-xs hover:-translate-y-0.5 cursor-pointer active:scale-98"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>{isRTL ? "تحدث معنا عبر واتساب" : "Chat on WhatsApp"}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Card 2: Sources & Verification Methodology */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#F15F22]" />
                  <h4 className="text-xs sm:text-sm font-bold text-[#032C48]">
                    {isRTL ? "مصادر التغطية الإخبارية" : "Verified News Sources"}
                  </h4>
                </div>
                <span className="w-2 h-2 rounded-full bg-[#F15F22]" />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isRTL
                  ? "تعتمد تغطيتنا على الجريدة الرسمية للدولة الإسبانية (BOE)، ووزارة الإدماج والضمان الاجتماعي والهجرة، بالإضافة إلى أبرز وكالات الإعلام المتخصصة في شؤون المغتربين."
                  : "Our reports are based on the Official State Gazette (BOE), Ministry of Inclusion & Migration announcements, and leading specialized immigration media."}
              </p>
              <div className="pt-1 flex flex-wrap gap-1.5">
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60 text-[11px] font-medium">
                  BOE Oficial
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60 text-[11px] font-medium">
                  España en Árabe
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60 text-[11px] font-medium">
                  Parainmigrantes
                </span>
              </div>
            </div>

            {/* Card 3: Madrid Headquarters Info */}
            <div className="bg-[#F8FAFC] p-6 rounded-2xl border border-slate-200/80 shadow-xs text-xs space-y-3.5">
              <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-3 border-b border-slate-200/60">
                <MapPin className="w-4 h-4 text-[#F15F22]" />
                <span>{isRTL ? "المقر الرئيسي في مدريد" : "Madrid Headquarters"}</span>
              </div>
              <p className="text-slate-700 leading-relaxed font-medium">
                {CONTACT.address}
              </p>
              <div className="flex items-center gap-2 text-slate-600">
                <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-[#F15F22] shrink-0" />
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="hover:text-[#F15F22] transition-colors"
                  dir="ltr"
                >
                  {CONTACT.email}
                </a>
              </div>
            </div>

          </aside>

        </div>
      </section>
    </div>
  );
}
