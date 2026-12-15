import { useState, useMemo, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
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
  Search,
  X,
} from "lucide-react";
import SEO from "@/components/SEO";
import ScrollReveal from "@/components/ui/ScrollReveal";
import staticArticles from "@/data/articles";
import { articles as apiArticles, rss } from "@/api/apiClient";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";
import { safeHref } from "@/lib/utils";
import { detectArticleCluster } from "@/data/articleClusters";

const TOPIC_FILTERS = [
  { key: "all", labelEn: "All", labelAr: "الكل" },
  { key: "digital_nomad", labelEn: "Digital Nomad", labelAr: "الرحل الرقميين" },
  { key: "non_lucrative", labelEn: "Non-Lucrative", labelAr: "غير الربحية" },
  { key: "study_fp", labelEn: "Study & FP", labelAr: "الدراسة والمهني" },
  { key: "arraigo_regularization", labelEn: "Arraigo & Citizenship", labelAr: "التسوية والجنسية" },
  { key: "schengen", labelEn: "Schengen", labelAr: "شنغن" },
  { key: "approvals", labelEn: "Approvals", labelAr: "الموافقات" },
];

const APPROVAL_IDS = new Set([33, 34, 40, 44, 45]);

function isApprovalArticle(article) {
  if (!article) return false;
  const numId = Number(article.id);
  const slug = String(article.slug || article.slug_en || "");
  return APPROVAL_IDS.has(numId) || slug.startsWith("approval-");
}

function matchesTopicKey(article, topicKey) {
  if (!topicKey || topicKey === "all") return true;
  if (topicKey === "approvals") return isApprovalArticle(article);
  const clusterKey = detectArticleCluster(article).key;
  if (topicKey === "study_fp") {
    return clusterKey === "study_spain" || clusterKey === "vocational_fp";
  }
  return clusterKey === topicKey;
}

function cleanExcerpt(raw, maxLength) {
  if (!raw) return "";
  const cleaned = raw
    .replace(/<[^>]*>?/gm, " ")
    .replace(/^#{1,6}\s+[^\n]+/gm, " ")
    .replace(/^\|[^\n]+\|$/gm, " ")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/https?:\/\/[^\s]+/g, "")
    .replace(/^[•\-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  const truncated = cleaned.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  return (lastSpace > maxLength * 0.72 ? truncated.substring(0, lastSpace) : truncated) + "…";
}

function ArticleCardMedia({ src, alt, isPriority = false, isParaLogo = false, className = "" }) {
  const isFullVariant = className.includes("aspect-[16/10]") || isPriority;
  const dims = isFullVariant ? { width: 960, height: 540 } : { width: 520, height: 293 };

  return (
    <div className={`relative overflow-hidden bg-slate-100 shrink-0 ${className}`}>
      <img
        src={src}
        alt={alt}
        width={dims.width}
        height={dims.height}
        loading={isPriority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={isPriority ? "high" : undefined}
        className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
          isParaLogo ? "bg-white object-contain p-5" : "object-cover object-center"
        }`}
      />
    </div>
  );
}

export default function ArticlesList() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab: 'articles' (CrossWorld), 'spain-in-arabic', 'parainmigrantes'
  const currentTab = searchParams.get("tab") || "articles";
  const selectedTopic = searchParams.get("topic") || "all";
  const legacyCategory = searchParams.get("category") || "";

  const [searchInput, setSearchInput] = useState(() => searchParams.get("q") || "");

  const [currentPage, setCurrentPage] = useState(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    if (!isNaN(pageFromUrl) && pageFromUrl >= 1) return pageFromUrl;
    const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
    if (!isNaN(stored) && stored >= 1) return stored;
    return 1;
  });
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const articlesPerPage = 12;

  const [articlesData, setArticlesData] = useState(() =>
    [...(staticArticles || [])].sort(
      (a, b) => new Date(b.created_at || b.date || 0) - new Date(a.created_at || a.date || 0)
    )
  );
  const [rssData, setRssData] = useState([]);
  const [paraData, setParaData] = useState([]);
  const [feedsLoading, setFeedsLoading] = useState(true);

  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    if (!isNaN(pageFromUrl) && pageFromUrl >= 1) {
      if (pageFromUrl !== currentPage) setCurrentPage(pageFromUrl);
      sessionStorage.setItem("crossworld_last_articles_page", pageFromUrl.toString());
    } else {
      const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
      setCurrentPage(!isNaN(stored) && stored > 1 ? stored : 1);
    }
  }, [searchParams]);

  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get("page") || "", 10);
    const stored = parseInt(sessionStorage.getItem("crossworld_last_articles_page") || "", 10);
    const targetPage =
      !isNaN(pageFromUrl) && pageFromUrl > 1
        ? pageFromUrl
        : !isNaN(stored) && stored > 1
        ? stored
        : 1;

    if (targetPage > 1) {
      setTimeout(() => {
        document.getElementById("articles-main-section")?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, []);

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setFeedsLoading(true);
        const [articlesResult, rssResult, paraResult] = await Promise.allSettled([
          apiArticles.getPublished(),
          rss.getSpainInArabic(),
          rss.getParaInmigrantes(),
        ]);

        const combined = [...(staticArticles || [])];
        if (articlesResult.status === "fulfilled" && Array.isArray(articlesResult.value)) {
          const seenTitles = new Set(combined.map((a) => a.title?.trim()));
          articlesResult.value.forEach((apiArt) => {
            if (apiArt && apiArt.title && !seenTitles.has(apiArt.title.trim())) {
              seenTitles.add(apiArt.title.trim());
              combined.push(apiArt);
            }
          });
        }

        combined.sort(
          (a, b) =>
            new Date(b.created_at || b.date || 0) - new Date(a.created_at || a.date || 0)
        );
        setArticlesData(combined);
        setRssData(rssResult.status === "fulfilled" ? rssResult.value.articles || [] : []);
        setParaData(paraResult.status === "fulfilled" ? paraResult.value.articles || [] : []);
      } catch (err) {
        console.error("Error loading articles data:", err);
      } finally {
        setFeedsLoading(false);
      }
    };
    loadAllData();
  }, []);

  const isRssArticle = (article) => article?.source === "espanaenarabe.com";
  const isParaArticle = (article) => article?.source === "parainmigrantes.info";
  const isExternalArticle = (article) => isRssArticle(article) || isParaArticle(article);

  const getArticleDate = (article) => article?.created_at || article?.pubDate;

  const getArticleTitle = (article) => {
    if (!article) return "";
    if (!isRTL) return article.title_en || article.titleEn || article.title || "";
    return article.title_ar || article.title || "";
  };

  const getArticleDescription = (article, maxLength = 155) => {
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
    return cleanExcerpt(raw, maxLength);
  };

  const getArticleSlug = (article) => {
    if (!article) return "";
    if (!isRTL && (article.slug_en || article.slugEn)) {
      return article.slug_en || article.slugEn;
    }
    return article.slug_ar || article.slug || article.id;
  };

  const getArticleImage = (article, variant = "thumb") => {
    if (isParaArticle(article)) return "/images/123.svg";
    const targetWidth = variant === "full" ? 960 : 520;
    if (isRssArticle(article) && article.image) {
      const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
        /\/$/,
        ""
      );
      return getOptimizedImageUrl(
        `${apiBaseUrl}/v1/rss/image-proxy?url=${encodeURIComponent(article.image)}`,
        { variant, width: targetWidth }
      );
    }
    return getOptimizedImageUrl(
      article.image || "/images/articles/v2-ngo-vulnerability-report.jpg",
      { variant, width: targetWidth }
    );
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

  const getArticleCategory = (article) => {
    if (!article) return "";
    if (!isRTL) {
      const rawEn = article.category_en || article.categoryEn || article.category || "";
      if (rawEn && !/[\u0600-\u06FF]/.test(rawEn)) return rawEn;
      return detectArticleCluster(article).categoryEn;
    }
    return article.category_ar || article.category || "";
  };

  const getReadingTime = (article) => {
    const text =
      (article.content || article.content_ar || article.content_en || "") +
      " " +
      (article.description || "");
    const wordCount = text.trim().split(/\s+/).length;
    const minutes = Math.max(3, Math.ceil(wordCount / 180));
    return isRTL ? `${minutes} دقائق قراءة` : `${minutes} min read`;
  };

  const baseTabArticles = useMemo(() => {
    if (currentTab === "spain-in-arabic") return rssData;
    if (currentTab === "parainmigrantes") return paraData;
    return articlesData;
  }, [currentTab, rssData, paraData, articlesData]);

  // Topic counts when on CrossWorld Guides tab
  const topicCounts = useMemo(() => {
    const counts = {
      all: articlesData.length,
      digital_nomad: 0,
      non_lucrative: 0,
      study_fp: 0,
      arraigo_regularization: 0,
      schengen: 0,
      approvals: 0,
    };
    articlesData.forEach((art) => {
      if (isApprovalArticle(art)) counts.approvals += 1;
      const clusterKey = detectArticleCluster(art).key;
      if (clusterKey === "study_spain" || clusterKey === "vocational_fp") {
        counts.study_fp += 1;
      } else if (typeof counts[clusterKey] === "number") {
        counts[clusterKey] += 1;
      }
    });
    return counts;
  }, [articlesData]);

  // Filtered dataset combining tab + topic/category + keyword search
  const currentTabArticles = useMemo(() => {
    let pool = baseTabArticles;

    if (currentTab === "articles") {
      if (selectedTopic && selectedTopic !== "all") {
        pool = pool.filter((art) => matchesTopicKey(art, selectedTopic));
      } else if (legacyCategory && legacyCategory !== "all") {
        const needle = legacyCategory.trim().toLowerCase();
        pool = pool.filter((art) => getArticleCategory(art)?.trim().toLowerCase() === needle);
      }
    }

    const q = searchInput.trim().toLowerCase();
    if (!q) return pool;

    return pool.filter((art) => {
      const haystack = [
        art.title_en,
        art.titleEn,
        art.title_ar,
        art.title,
        art.description_en,
        art.descriptionEn,
        art.description_ar,
        art.description,
        art.category_en,
        art.category_ar,
        art.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [baseTabArticles, currentTab, selectedTopic, legacyCategory, searchInput, isRTL]);

  const totalPages = Math.ceil(currentTabArticles.length / articlesPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedArticles = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * articlesPerPage;
    return currentTabArticles.slice(startIndex, startIndex + articlesPerPage);
  }, [currentTabArticles, safeCurrentPage, articlesPerPage]);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (safeCurrentPage <= 3) {
      pages.push(1, 2, 3, 4, "...", totalPages);
    } else if (safeCurrentPage >= totalPages - 2) {
      pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "...", safeCurrentPage - 1, safeCurrentPage, safeCurrentPage + 1, "...", totalPages);
    }
    return pages;
  };

  const handleTabChange = (newTab, scrollToFeed = false) => {
    if (newTab === currentTab) return;
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");

    const newParams = new URLSearchParams(searchParams);
    if (newTab === "articles") {
      newParams.delete("tab");
    } else {
      newParams.set("tab", newTab);
    }
    newParams.delete("topic");
    newParams.delete("category");
    newParams.delete("page");
    setSearchParams(newParams, { replace: false });

    if (scrollToFeed) {
      document.getElementById("articles-main-section")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleTopicChange = (topicKey) => {
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");

    const newParams = new URLSearchParams(searchParams);
    newParams.delete("category");
    newParams.delete("page");
    if (!topicKey || topicKey === "all") {
      newParams.delete("topic");
    } else {
      newParams.set("topic", topicKey);
    }
    setSearchParams(newParams, { replace: false });
  };

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");

    const newParams = new URLSearchParams(searchParams);
    newParams.delete("page");
    if (value.trim()) {
      newParams.set("q", value.trim());
    } else {
      newParams.delete("q");
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setCurrentPage(1);
    sessionStorage.removeItem("crossworld_last_articles_page");
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("topic");
    newParams.delete("category");
    newParams.delete("q");
    newParams.delete("page");
    setSearchParams(newParams, { replace: false });
  };

  const handlePageChange = (page) => {
    if (page === "..." || page < 1 || page > totalPages) return;
    setCurrentPage(page);
    sessionStorage.setItem("crossworld_last_articles_page", page.toString());

    const newParams = new URLSearchParams(searchParams);
    if (page === 1) {
      newParams.delete("page");
    } else {
      newParams.set("page", page.toString());
    }
    setSearchParams(newParams, { replace: false });
    document.getElementById("articles-main-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const getArticleLinkMeta = (article) => {
    const isCrossWorld = currentTab === "articles";
    const isExternal = isExternalArticle(article) || !isCrossWorld;
    const articleUrl = isExternal
      ? safeHref(article.link)
      : `/${currentLang}/article/${getArticleSlug(article)}/`;

    return {
      isCrossWorld,
      isExternal,
      CardWrapper: isExternal ? "a" : Link,
      linkProps: isExternal
        ? { href: articleUrl, target: "_blank", rel: "noopener noreferrer" }
        : { to: articleUrl, state: { fromPage: safeCurrentPage } },
      sourceLabel: isCrossWorld
        ? "CrossWorld"
        : isParaArticle(article)
        ? "Parainmigrantes"
        : isRTL
        ? "إسبانيا بالعربي"
        : "Spain in Arabic",
    };
  };

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.default || "مرحباً، أود الاستفسار بخصوص مستجدات الهجرة والإقامة في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const listBreadcrumbs = useMemo(() => {
    const crumbs = [
      { name: isRTL ? "الرئيسية" : "Home", url: `https://www.crossworldspain.com/${currentLang}/` },
      { name: isRTL ? "المقالات" : "Articles", url: `https://www.crossworldspain.com/${currentLang}/articles/` },
    ];
    if (currentTab === "spain-in-arabic") {
      crumbs.push({
        name: isRTL ? "إسبانيا بالعربي" : "Spain in Arabic",
        url: `https://www.crossworldspain.com/${currentLang}/articles/?tab=spain-in-arabic`,
      });
    } else if (currentTab === "parainmigrantes") {
      crumbs.push({
        name: "Parainmigrantes",
        url: `https://www.crossworldspain.com/${currentLang}/articles/?tab=parainmigrantes`,
      });
    }
    return crumbs;
  }, [isRTL, currentLang, currentTab]);

  const articlesListSchema = useMemo(() => {
    const list = articlesData && articlesData.length > 0 ? articlesData : staticArticles;
    const topItems = (list || []).slice(0, 10).map((art, idx) => {
      const slug = isRTL ? art.slug || art.id : art.slug_en || art.slug || art.id;
      const title = !isRTL ? art.title_en || art.title : art.title;
      return {
        "@type": "ListItem",
        position: idx + 1,
        name: title,
        url: `https://www.crossworldspain.com/${currentLang}/article/${slug}/`,
      };
    });

    return {
      "@type": "CollectionPage",
      name: isRTL
        ? "أحدث مقالات الهجرة والإقامة في إسبانيا | CrossWorld"
        : "Latest Spain Immigration & Residency Articles | CrossWorld",
      description: isRTL
        ? "أدلة قانونية ومقالات محدثة حول تأشيرات وإقامات إسبانيا، قواعد الهجرة، وتجارب المتقدمين الفعلية."
        : "Updated legal articles and practical guides on Spanish visas, residency rules, immigration law, and filing procedures.",
      url: `https://www.crossworldspain.com/${currentLang}/articles/`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: (list || []).length,
        itemListElement: topItems,
      },
    };
  }, [articlesData, isRTL, currentLang]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    (currentTab === "articles" &&
      (selectedTopic !== "all" || (legacyCategory && legacyCategory !== "all")));

  const showLeadShowcase =
    viewMode === "grid" &&
    safeCurrentPage === 1 &&
    !hasActiveFilters &&
    paginatedArticles.length >= 3;

  const leadArticle = showLeadShowcase ? paginatedArticles[0] : null;
  const secondaryPair = showLeadShowcase ? paginatedArticles.slice(1, 3) : [];
  const gridArticles = showLeadShowcase ? paginatedArticles.slice(3) : paginatedArticles;

  const renderDirectionArrow = () =>
    isRTL ? (
      <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
    ) : (
      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    );

  const renderEditorialCard = (article, isFirstOnPage = false) => {
    const { isCrossWorld, isExternal, CardWrapper, linkProps, sourceLabel } =
      getArticleLinkMeta(article);
    const categoryName = getArticleCategory(article);
    const imgSrc = getArticleImage(article, "thumb");
    const isParaLogo = imgSrc.includes("123.svg");

    return (
      <CardWrapper
        key={article.id || article.link || article.slug}
        {...linkProps}
        className="group flex flex-col bg-[var(--articles-surface)] rounded-[var(--articles-radius-card)] border border-[var(--articles-hairline)] hover:border-[#032C48]/25 shadow-[var(--articles-card-shadow)] hover:shadow-[var(--articles-card-shadow-hover)] transition-[transform,box-shadow,border-color] duration-200 overflow-hidden hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
      >
        <ArticleCardMedia
          src={imgSrc}
          alt={getArticleTitle(article)}
          isPriority={isFirstOnPage}
          isParaLogo={isParaLogo}
          className="aspect-video w-full"
        />

        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
          <div className="space-y-2.5">
            {/* Compact Single-Line Editorial Meta */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[var(--articles-ink-muted)] tabular-nums">
              <span className="font-semibold text-[#F15F22]">
                {isCrossWorld ? categoryName || "CrossWorld" : sourceLabel}
              </span>
              {getArticleDate(article) && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{formatDate(getArticleDate(article))}</span>
                </>
              )}
              {isCrossWorld && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>{getReadingTime(article)}</span>
                </>
              )}
            </div>

            <h3
              className={`font-bold text-[17px] sm:text-lg text-[#032C48] group-hover:text-[#F15F22] transition-colors line-clamp-3 [line-height:var(--articles-card-title-lh)] [text-wrap:balance] ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {getArticleTitle(article)}
            </h3>

            <p className="text-[13px] text-slate-600 leading-relaxed line-clamp-2">
              {getArticleDescription(article, 150)}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors">
            <span>
              {isCrossWorld
                ? isRTL ? "اقرأ الدليل بالكامل" : "Read Full Guide"
                : isRTL ? "قراءة الخبر في المصدر" : "Read on Source"}
            </span>
            {isExternal ? (
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              renderDirectionArrow()
            )}
          </div>
        </div>
      </CardWrapper>
    );
  };

  const renderConsultationSpotlight = () => (
    <div className="bg-[#032C48] text-white rounded-[var(--articles-radius-card)] p-6 sm:p-8 lg:px-10 shadow-md relative overflow-hidden border border-[#032C48]">
      <div
        className="absolute -bottom-10 ltr:-right-6 rtl:-left-6 w-44 h-44 opacity-[0.08] pointer-events-none select-none"
        aria-hidden="true"
      >
        <img src="/images/logostencil.svg" alt="" width="176" height="176" className="w-full h-full object-contain" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h3 className={`text-xl sm:text-2xl font-bold text-white leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
            {isRTL
              ? "هل تحتاج خطة قانونية واضحة لإقامتك في إسبانيا؟"
              : "Need clear legal advice on Spanish residency or visas?"}
          </h3>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {isRTL
              ? "يراجع مستشارونا في مدريد ملفك المالي وعقودك ويحددون المسار الأسرع والأكثر أماناً لوضعك."
              : "Our Madrid specialists check your profile, income proof, and documents to pick the right filing route."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            to={`/${currentLang}/contact/`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-6 bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-sm rounded-[var(--articles-radius-control)] shadow-md transition-[background-color,transform] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>{isRTL ? "احجز استشارتك المجانية" : "Book Free Consultation"}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-5 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm rounded-[var(--articles-radius-control)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
            <span>{isRTL ? "واتساب مباشر" : "Chat on WhatsApp"}</span>
          </a>
        </div>
      </div>
    </div>
  );

  const tabs = [
    {
      key: "articles",
      label: "CrossWorld",
      count: articlesData.length,
    },
    {
      key: "spain-in-arabic",
      label: isRTL ? "إسبانيا بالعربي" : "Spain in Arabic",
      count: rssData.length,
    },
    {
      key: "parainmigrantes",
      label: "Parainmigrantes",
      count: paraData.length,
    },
  ];

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="bg-[var(--articles-canvas)] min-h-screen text-[var(--articles-ink-primary)] selection:bg-[#F15F22] selection:text-white overflow-x-clip"
    >
      <SEO
        titleKey="seo.articles.title"
        descriptionKey="seo.articles.description"
        breadcrumbs={listBreadcrumbs}
        schema={articlesListSchema}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Photographic Hero Banner + Clean Editorial Tab Bar
         ───────────────────────────────────────────────────────────── */}
      <section className="relative bg-[#032C48] border-b border-slate-200 overflow-hidden">
        <div className="relative pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-10 lg:pb-12 h-[260px] sm:h-[290px] lg:h-[320px] flex items-end">
          {/* Background Architectural & Press Photography */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              src="/images/articles-hero.webp"
              alt=""
              width="1376"
              height="768"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-[center_35%]"
            />
            <div className="absolute inset-0 bg-[#021A2B]/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#021A2B]/95 via-[#032C48]/70 to-[#032C48]/35" />
            <div className="absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[#021A2B]/85 via-[#032C48]/45 to-transparent" />
          </div>

          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <nav aria-label="Breadcrumb">
                <ol className="inline-flex flex-wrap items-center gap-2 text-xs text-white/95 bg-[#021A2B]/80 px-3 py-1.5 rounded-[var(--articles-radius-control)] border border-white/15">
                  <li className="flex items-center gap-1.5">
                    <Link
                      to={`/${currentLang}/`}
                      className="hover:text-[#F15F22] transition-colors inline-flex items-center gap-1.5 font-medium focus-visible:outline-none focus-visible:text-[#F15F22]"
                    >
                      <Home className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isRTL ? "الرئيسية" : "Home"}</span>
                    </Link>
                    <span aria-hidden="true" className="opacity-45">/</span>
                  </li>
                  <li>
                    <span aria-current="page" className="font-bold text-white">
                      {currentTab === "articles"
                        ? isRTL ? "المقالات والأدلة" : "Articles & Guides"
                        : currentTab === "spain-in-arabic"
                        ? isRTL ? "إسبانيا بالعربي" : "Spain in Arabic"
                        : "Parainmigrantes"}
                    </span>
                  </li>
                </ol>
              </nav>

              {currentTab !== "articles" && (
                <a
                  href={currentTab === "spain-in-arabic" ? "https://espanaenarabe.com" : "https://www.parainmigrantes.info"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lg:hidden inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[var(--articles-radius-control)] bg-white/15 hover:bg-[#F15F22] text-white border border-white/25 transition-colors text-[11px] font-bold shrink-0"
                >
                  <span>{isRTL ? "المصدر" : "Source"}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-xl space-y-2">
                <h1
                  className={`text-[22px] sm:text-3xl lg:text-[40px] font-black tracking-tight text-white leading-[1.2] whitespace-nowrap truncate ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {currentTab === "articles"
                    ? isRTL ? "المقالات والأدلة" : "Articles & Guides"
                    : currentTab === "spain-in-arabic"
                    ? isRTL ? "إسبانيا بالعربي" : "Spain in Arabic"
                    : "Parainmigrantes"}
                </h1>

                <p className="text-[13px] sm:text-[15px] text-white/85 leading-[1.48] max-w-md sm:max-w-xl line-clamp-2 min-h-[2.96em]">
                  {currentTab === "articles"
                    ? isRTL
                      ? "أدلة قانونية محدثة لتأشيرات العمل والدراسة والإقامات والموافقات في إسبانيا."
                      : "Updated legal guides for visas, residency, study pathways, and approvals in Spain."
                    : currentTab === "spain-in-arabic"
                    ? isRTL
                      ? "متابعة يومية مترجمة من صحيفة إسبانيا بالعربي لأهم أخبار القوانين والمجتمع."
                      : "Daily translated news from Spain in Arabic covering laws and community updates."
                    : isRTL
                      ? "أحدث أخبار الهجرة والقوانين في إسبانيا مترجمة عن موقع Parainmigrantes."
                      : "Latest Spanish immigration law news and updates translated from Parainmigrantes."}
                </p>
              </div>

              {currentTab !== "articles" && (
                <a
                  href={currentTab === "spain-in-arabic" ? "https://espanaenarabe.com" : "https://www.parainmigrantes.info"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden lg:inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-[var(--articles-radius-control)] bg-white/15 hover:bg-[#F15F22] text-white border border-white/25 hover:border-[#F15F22] transition-colors duration-200 text-xs font-bold shrink-0"
                >
                  <span>{isRTL ? "زيارة المصدر الرسمي" : "Official Source"}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Unified Top Bar: Magazines + Desktop Search & Grid/List Switcher */}
        <div className="bg-white border-t border-slate-200/80 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <nav
                role="tablist"
                aria-label={isRTL ? "أقسام المقالات ومصادر التغطية" : "Editorial sources"}
                className="flex items-center justify-between w-full sm:w-auto sm:justify-start gap-2 sm:gap-6"
              >
                {tabs.map((tab) => {
                  const isActive = currentTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleTabChange(tab.key, false)}
                      className={`relative inline-flex items-center justify-center sm:justify-start gap-2 min-h-[48px] px-1.5 sm:px-2.5 py-2.5 border-b-2 text-[11px] min-[375px]:text-xs sm:text-[15px] font-bold whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:text-[#F15F22] ${
                        isActive
                          ? "border-[#F15F22] text-[#032C48]"
                          : "border-transparent text-slate-500 hover:text-[#032C48]"
                      } ${isRTL ? "font-cairo" : "font-heading"}`}
                    >
                      <span className="leading-[1.6] py-0.5">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Desktop Integrated Search + Grid/List Controls */}
              <div className="hidden lg:flex items-center gap-3 shrink-0 py-1.5">
                <div className="relative w-64 xl:w-72">
                  <label htmlFor="articles-search-desktop" className="sr-only">
                    {isRTL ? "ابحث في المقالات والأدلة" : "Search articles and legal guides"}
                  </label>
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="articles-search-desktop"
                    type="search"
                    value={searchInput}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder={
                      isRTL ? "ابحث في الأدلة والأخبار…" : "Search guides & news…"
                    }
                    className="w-full h-9 bg-[#F8FAFB] border border-slate-200 hover:border-slate-300 focus:bg-white focus:border-[#F15F22] rounded-[var(--articles-radius-control)] ltr:pl-9 ltr:pr-8 rtl:pr-9 rtl:pl-8 text-xs font-medium text-[#032C48] placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange("")}
                      aria-label={isRTL ? "مسح البحث" : "Clear search"}
                      className="absolute top-1/2 -translate-y-1/2 ltr:right-1.5 rtl:left-1.5 w-6 h-6 rounded-[4px] flex items-center justify-center text-slate-400 hover:text-[#032C48] hover:bg-slate-200/70 cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center gap-0.5 bg-[#F8FAFB] p-0.5 rounded-[var(--articles-radius-control)] border border-slate-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-pressed={viewMode === "grid"}
                    aria-label={isRTL ? "عرض شبكي" : "Grid view"}
                    className={`w-8 h-8 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)] ${
                      viewMode === "grid"
                        ? "bg-[#032C48] text-white"
                        : "text-slate-500 hover:text-[#032C48]"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-pressed={viewMode === "list"}
                    aria-label={isRTL ? "عرض قائمة" : "List view"}
                    className={`w-8 h-8 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)] ${
                      viewMode === "list"
                        ? "bg-[#032C48] text-white"
                        : "text-slate-500 hover:text-[#032C48]"
                    }`}
                  >
                    <List className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Topic Filter Strip / Mobile Toolbar + Editorial Feed
         ───────────────────────────────────────────────────────────── */}
      <section
        id="articles-main-section"
        className="py-6 sm:py-8 lg:py-9 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7 min-h-[70vh]"
      >
        {/* Mobile & Tablet Compact Control Bar (< lg): Search + Topic Select + View Toggle */}
        <div className="lg:hidden space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="articles-search-mobile" className="sr-only">
                {isRTL ? "ابحث في المقالات والأدلة" : "Search articles and legal guides"}
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="articles-search-mobile"
                type="search"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={isRTL ? "ابحث…" : "Search…"}
                className="w-full min-h-[42px] bg-white border border-slate-200 focus:border-[#F15F22] rounded-[var(--articles-radius-control)] ltr:pl-8 ltr:pr-7 rtl:pr-8 rtl:pl-7 text-xs font-medium text-[#032C48] placeholder:text-slate-400 shadow-2xs transition-colors focus:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label={isRTL ? "مسح البحث" : "Clear search"}
                  className="absolute top-1/2 -translate-y-1/2 ltr:right-1.5 rtl:left-1.5 w-6 h-6 rounded-[4px] flex items-center justify-center text-slate-400 hover:text-[#032C48] cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>

            {currentTab === "articles" && (
              <div className="relative shrink-0">
                <label htmlFor="articles-topic-select" className="sr-only">
                  {isRTL ? "تصفية حسب الموضوع" : "Filter by topic"}
                </label>
                <select
                  id="articles-topic-select"
                  value={legacyCategory ? "all" : selectedTopic}
                  onChange={(e) => handleTopicChange(e.target.value)}
                  className="appearance-none min-h-[42px] max-w-[140px] bg-white border border-slate-200 focus:border-[#F15F22] rounded-[var(--articles-radius-control)] ltr:pl-3 ltr:pr-7 rtl:pr-3 rtl:pl-7 text-xs leading-normal font-semibold text-[#032C48] shadow-2xs cursor-pointer focus:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                >
                  {TOPIC_FILTERS.map((topic) => {
                    if (topic.key !== "all" && (topicCounts[topic.key] ?? 0) === 0) return null;
                    return (
                      <option key={topic.key} value={topic.key}>
                        {isRTL ? topic.labelAr : topic.labelEn}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-slate-500 absolute top-1/2 -translate-y-1/2 ltr:right-2 rtl:left-2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            )}

            <div className="inline-flex items-center gap-0.5 bg-white p-0.5 rounded-[var(--articles-radius-control)] border border-slate-200 shadow-2xs shrink-0">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label={isRTL ? "عرض شبكي" : "Grid view"}
                className={`w-9 h-9 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer ${
                  viewMode === "grid" ? "bg-[#032C48] text-white" : "text-slate-500"
                }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label={isRTL ? "عرض قائمة" : "List view"}
                className={`w-9 h-9 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer ${
                  viewMode === "list" ? "bg-[#032C48] text-white" : "text-slate-500"
                }`}
              >
                <List className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {(totalPages > 1 || hasActiveFilters) && (
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 tabular-nums px-0.5">
              <span>
                {currentTabArticles.length > 0 && totalPages > 1
                  ? isRTL
                    ? `صفحة ${safeCurrentPage} من ${totalPages}`
                    : `Page ${safeCurrentPage} of ${totalPages}`
                  : ""}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#F15F22] cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                  <span>{isRTL ? "إعادة ضبط" : "Reset"}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop Lightweight Topic Strip + Status Counter (>= lg) */}
        <div className="hidden lg:flex items-center justify-between gap-6 border-b border-slate-200/80 pb-3.5">
          {currentTab === "articles" ? (
            <div
              role="group"
              aria-label={isRTL ? "تصفية حسب الموضوع" : "Filter by legal topic"}
              className="flex items-center flex-wrap gap-1.5"
            >
              {TOPIC_FILTERS.map((topic) => {
                const normalizedTopic =
                  selectedTopic === "study_spain" || selectedTopic === "vocational_fp"
                    ? "study_fp"
                    : selectedTopic;
                const isSelected = normalizedTopic === topic.key && !legacyCategory;
                const count = topicCounts[topic.key] ?? 0;
                if (topic.key !== "all" && count === 0) return null;
                const isApproval = topic.key === "approvals";

                return (
                  <button
                    key={topic.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleTopicChange(topic.key)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[var(--articles-radius-control)] text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)] ${
                      isSelected
                        ? isApproval
                          ? "bg-[#F15F22] text-white"
                          : "bg-[#032C48] text-white"
                        : isApproval
                        ? "bg-[#FFF4EF] text-[#F15F22] hover:bg-[#F15F22]/15"
                        : "bg-transparent text-slate-600 hover:bg-slate-200/70 hover:text-[#032C48]"
                    }`}
                  >
                    <span>{isRTL ? topic.labelAr : topic.labelEn}</span>
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[var(--articles-radius-control)] text-xs font-semibold text-[#F15F22] hover:bg-[#FFF4EF] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isRTL ? "إعادة ضبط" : "Reset"}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="text-xs font-semibold text-[#032C48]">
              {currentTab === "spain-in-arabic"
                ? isRTL
                  ? "تغطية صحيفة إسبانيا بالعربي المترجمة"
                  : "Translated feed from Spain in Arabic"
                : isRTL
                ? "أخبار وتحديثات Parainmigrantes المترجمة"
                : "Translated legal feed from Parainmigrantes"}
            </div>
          )}

          {currentTabArticles.length > 0 && totalPages > 1 && (
            <div
              aria-live="polite"
              className="text-xs font-medium text-slate-500 tabular-nums shrink-0"
            >
              <span>
                {isRTL
                  ? `صفحة ${safeCurrentPage} من ${totalPages}`
                  : `Page ${safeCurrentPage} of ${totalPages}`}
              </span>
            </div>
          )}
        </div>

        {/* Feed Results Area */}
        <div className="space-y-8">
          {currentTab !== "articles" && feedsLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-72 bg-white rounded-[var(--articles-radius-card)] border border-slate-200/80" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-80 bg-white rounded-[var(--articles-radius-card)] border border-slate-200/80" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {paginatedArticles.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white rounded-[var(--articles-radius-card)] border border-slate-200/90 shadow-xs space-y-4">
                  <div className="w-12 h-12 rounded-[var(--articles-radius-control)] bg-slate-100 flex items-center justify-center text-[#032C48]/70">
                    <FileText className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h3 className={`text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {hasActiveFilters
                        ? isRTL ? "لم نعثر على نتائج مطابقة" : "No matching guides found"
                        : t("news.noResults", "لا توجد عناصر متاحة حالياً")}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {hasActiveFilters
                        ? isRTL
                          ? "جرّب البحث بكلمة أخرى أو اختر أحد المسارات القانونية الشائعة."
                          : "Try a broader keyword or jump straight into one of our main residency tracks."
                        : isRTL
                        ? "تابعنا باستمرار للاطلاع على أحدث قرارات وتحديثات الهجرة والإقامة في إسبانيا."
                        : "Stay tuned for the latest immigration decisions and residency updates in Spain."}
                    </p>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="min-h-[42px] px-5 py-2 rounded-[var(--articles-radius-control)] bg-[#032C48] hover:bg-[#0b3d60] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isRTL ? "عرض جميع المقالات" : "Show all guides"}
                    </button>
                  )}
                </div>
              ) : viewMode === "grid" ? (
                <>
                  {/* Top Editorial Trio Showcase (Page 1 Default View) */}
                  {showLeadShowcase && leadArticle && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* Lead Feature Card (7 cols) */}
                      {(() => {
                        const { isCrossWorld, isExternal, CardWrapper, linkProps, sourceLabel } =
                          getArticleLinkMeta(leadArticle);
                        const categoryName = getArticleCategory(leadArticle);
                        const imgSrc = getArticleImage(leadArticle, "full");
                        const isParaLogo = imgSrc.includes("123.svg");

                        return (
                          <CardWrapper
                            {...linkProps}
                            className="group lg:col-span-7 flex flex-col bg-white rounded-[var(--articles-radius-card)] border border-slate-200/90 hover:border-[#032C48]/25 shadow-[var(--articles-card-shadow)] hover:shadow-[var(--articles-card-shadow-hover)] transition-[transform,box-shadow,border-color] duration-200 overflow-hidden hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                          >
                            <ArticleCardMedia
                              src={imgSrc}
                              alt={getArticleTitle(leadArticle)}
                              isPriority
                              isParaLogo={isParaLogo}
                              className="aspect-[16/9] w-full"
                            />

                            <div className="p-6 sm:p-8 flex flex-col flex-1 justify-between gap-5">
                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-slate-500 tabular-nums">
                                  <span className="text-[#F15F22]">
                                    {isCrossWorld ? categoryName || "CrossWorld" : sourceLabel}
                                  </span>
                                  {getArticleDate(leadArticle) && (
                                    <>
                                      <span aria-hidden="true" className="text-slate-300">·</span>
                                      <span>{formatDate(getArticleDate(leadArticle))}</span>
                                    </>
                                  )}
                                  {isCrossWorld && (
                                    <>
                                      <span aria-hidden="true" className="text-slate-300">·</span>
                                      <span>{getReadingTime(leadArticle)}</span>
                                    </>
                                  )}
                                </div>

                                <h2
                                  className={`text-xl sm:text-2xl lg:text-[26px] font-black text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-[1.28] [text-wrap:balance] ${
                                    isRTL ? "font-cairo" : "font-heading"
                                  }`}
                                >
                                  {getArticleTitle(leadArticle)}
                                </h2>

                                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                                  {getArticleDescription(leadArticle, 210)}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-bold text-[#F15F22]">
                                <span>
                                  {isCrossWorld
                                    ? isRTL ? "اقرأ الدليل بالكامل" : "Read Full Guide"
                                    : isRTL ? "قراءة الخبر في المصدر" : "Read on Source"}
                                </span>
                                {isExternal ? (
                                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                ) : (
                                  renderDirectionArrow()
                                )}
                              </div>
                            </div>
                          </CardWrapper>
                        );
                      })()}

                      {/* Stacked Secondary Editorial Picks (5 cols) */}
                      <div className="lg:col-span-5 flex flex-col gap-5">
                        {secondaryPair.map((secArt) => {
                          const { isCrossWorld, isExternal, CardWrapper, linkProps, sourceLabel } =
                            getArticleLinkMeta(secArt);
                          const categoryName = getArticleCategory(secArt);
                          const imgSrc = getArticleImage(secArt, "thumb");
                          const isParaLogo = imgSrc.includes("123.svg");

                          return (
                            <CardWrapper
                              key={secArt.id || secArt.link || secArt.slug}
                              {...linkProps}
                              className="group flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row bg-white rounded-[var(--articles-radius-card)] border border-slate-200/90 hover:border-[#032C48]/25 shadow-[var(--articles-card-shadow)] hover:shadow-[var(--articles-card-shadow-hover)] transition-[transform,box-shadow,border-color] duration-200 overflow-hidden hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                            >
                              <ArticleCardMedia
                                src={imgSrc}
                                alt={getArticleTitle(secArt)}
                                isPriority
                                isParaLogo={isParaLogo}
                                className="aspect-video sm:aspect-auto sm:w-44 lg:w-full lg:aspect-[16/9] xl:aspect-auto xl:w-48 shrink-0"
                              />

                              <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-2.5">
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-slate-500 tabular-nums">
                                    <span className="font-semibold text-[#F15F22]">
                                      {isCrossWorld ? categoryName || "CrossWorld" : sourceLabel}
                                    </span>
                                    {getArticleDate(secArt) && (
                                      <>
                                        <span aria-hidden="true" className="text-slate-300">·</span>
                                        <span>{formatDate(getArticleDate(secArt))}</span>
                                      </>
                                    )}
                                  </div>

                                  <h3
                                    className={`font-bold text-[15px] sm:text-base text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-[1.35] line-clamp-3 ${
                                      isRTL ? "font-cairo" : "font-heading"
                                    }`}
                                  >
                                    {getArticleTitle(secArt)}
                                  </h3>

                                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                    {getArticleDescription(secArt, 110)}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between text-xs font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors pt-1">
                                  <span>
                                    {isCrossWorld
                                      ? isRTL ? "اقرأ الدليل" : "Read Guide"
                                      : isRTL ? "المصدر" : "Read Article"}
                                  </span>
                                  {isExternal ? (
                                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    renderDirectionArrow()
                                  )}
                                </div>
                              </div>
                            </CardWrapper>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Main 3-Column Editorial Grid */}
                  {gridArticles.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                      {gridArticles.map((art, idx) =>
                        renderEditorialCard(art, idx < 3)
                      )}
                    </div>
                  )}
                </>
              ) : (
                /* List Mode View */
                <div className="space-y-4 w-full">
                  {paginatedArticles.map((article, idx) => {
                    const { isCrossWorld, isExternal, CardWrapper, linkProps, sourceLabel } =
                      getArticleLinkMeta(article);
                    const categoryName = getArticleCategory(article);
                    const imgSrc = getArticleImage(article, "thumb");
                    const isParaLogo = imgSrc.includes("123.svg");

                    return (
                      <CardWrapper
                        key={article.id || article.link || article.slug}
                        {...linkProps}
                        className="group flex flex-col sm:flex-row bg-white rounded-[var(--articles-radius-card)] border border-slate-200/90 hover:border-[#032C48]/25 shadow-[var(--articles-card-shadow)] hover:shadow-[var(--articles-card-shadow-hover)] transition-[transform,box-shadow,border-color] duration-200 overflow-hidden gap-5 p-4 sm:p-5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                      >
                        <ArticleCardMedia
                          src={imgSrc}
                          alt={getArticleTitle(article)}
                          isPriority={idx === 0}
                          isParaLogo={isParaLogo}
                          className="aspect-video sm:w-60 md:w-64 rounded-[var(--articles-radius-media)]"
                        />

                        <div className="flex flex-col flex-1 justify-between gap-3">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
                              <span className="font-semibold text-[#F15F22]">
                                {isCrossWorld ? categoryName || "CrossWorld" : sourceLabel}
                              </span>
                              {getArticleDate(article) && (
                                <>
                                  <span aria-hidden="true" className="text-slate-300">·</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                    {formatDate(getArticleDate(article))}
                                  </span>
                                </>
                              )}
                              {isCrossWorld && (
                                <>
                                  <span aria-hidden="true" className="text-slate-300">·</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                    {getReadingTime(article)}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3
                              className={`font-bold text-base sm:text-lg text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug ${
                                isRTL ? "font-cairo" : "font-heading"
                              }`}
                            >
                              {getArticleTitle(article)}
                            </h3>

                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 sm:line-clamp-3">
                              {getArticleDescription(article, 195)}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors">
                            <span>
                              {isCrossWorld
                                ? isRTL ? "اقرأ الدليل بالكامل" : "Read Full Guide"
                                : isRTL ? "قراءة الخبر في المصدر" : "Read on Source"}
                            </span>
                            {isExternal ? (
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              renderDirectionArrow()
                            )}
                          </div>
                        </div>
                      </CardWrapper>
                    );
                  })}
                </div>
              )}

              {/* Persistent Madrid Counsel Banner (never remounts or flashes during search/filter) */}
              {renderConsultationSpotlight()}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav
                  aria-label={isRTL ? "ترقيم صفحات المقالات" : "Articles pagination"}
                  className="flex items-center justify-center gap-2 pt-4 flex-wrap"
                >
                  <button
                    type="button"
                    onClick={() => handlePageChange(safeCurrentPage - 1)}
                    disabled={safeCurrentPage === 1}
                    className="min-h-[40px] px-4 inline-flex items-center justify-center rounded-[var(--articles-radius-control)] border border-slate-200 bg-white text-slate-700 hover:border-[#032C48]/40 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none transition-colors text-xs font-semibold cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                    aria-label={isRTL ? "الصفحة السابقة" : "Previous page"}
                  >
                    {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    <span className="ms-1">{isRTL ? "السابق" : "Prev"}</span>
                  </button>

                  {getPageNumbers().map((page, idx) => (
                    <button
                      key={`${page}-${idx}`}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      disabled={page === "..."}
                      aria-current={safeCurrentPage === page ? "page" : undefined}
                      className={`min-h-[40px] min-w-[40px] px-3.5 inline-flex items-center justify-center rounded-[var(--articles-radius-control)] text-xs font-semibold transition-colors cursor-pointer border tabular-nums focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)] ${
                        safeCurrentPage === page
                          ? "bg-[#032C48] border-[#032C48] text-white shadow-xs"
                          : page === "..."
                          ? "border-transparent bg-transparent text-slate-500 cursor-default"
                          : "border-slate-200 bg-white text-slate-700 hover:border-[#032C48]/40 hover:bg-slate-50 shadow-2xs"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => handlePageChange(safeCurrentPage + 1)}
                    disabled={safeCurrentPage === totalPages}
                    className="min-h-[40px] px-4 inline-flex items-center justify-center rounded-[var(--articles-radius-control)] border border-slate-200 bg-white text-slate-700 hover:border-[#032C48]/40 hover:bg-slate-50 disabled:opacity-35 disabled:pointer-events-none transition-colors text-xs font-semibold cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:[box-shadow:var(--articles-focus-ring)]"
                    aria-label={isRTL ? "الصفحة التالية" : "Next page"}
                  >
                    <span className="me-1">{isRTL ? "التالي" : "Next"}</span>
                    {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </nav>
              )}
            </>
          )}
        </div>

        {/* Bottom Editorial Verification & Madrid Desk Bar (Functional Links Only) */}
        <ScrollReveal
          y={15}
          rootMargin="120px 0px"
          className="pt-8 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="bg-white p-6 rounded-[var(--articles-radius-card)] border border-slate-200/90 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#032C48]">
              <ShieldCheck className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
              <span>{isRTL ? "مصادر التغطية الإخبارية والتشريعية" : "Verified Legal & News Sources"}</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {isRTL
                ? "نراجع باستمرار الجريدة الرسمية للدولة الإسبانية (BOE)، ووزارة الإدماج والضمان الاجتماعي والهجرة، إضافة إلى المصادر المتخصصة أدناه:"
                : "All guides cross-reference Spain's Official State Gazette (BOE), Ministry of Inclusion & Migration filings, and active feed channels:"}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://www.boe.es/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[var(--articles-radius-control)] bg-slate-100 hover:bg-[#032C48] text-slate-700 hover:text-white transition-colors text-xs font-semibold"
              >
                <span>BOE Oficial</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => handleTabChange("spain-in-arabic", true)}
                className={`inline-flex items-center px-3 py-1.5 rounded-[var(--articles-radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${
                  currentTab === "spain-in-arabic"
                    ? "bg-[#032C48] border-[#032C48] text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:border-[#F15F22] hover:text-[#F15F22]"
                }`}
              >
                {isRTL ? "إسبانيا بالعربي" : "Spain in Arabic"}
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("parainmigrantes", true)}
                className={`inline-flex items-center px-3 py-1.5 rounded-[var(--articles-radius-control)] text-xs font-semibold border transition-colors cursor-pointer ${
                  currentTab === "parainmigrantes"
                    ? "bg-[#F15F22] border-[#F15F22] text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:border-[#F15F22] hover:text-[#F15F22]"
                }`}
              >
                Parainmigrantes
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[var(--articles-radius-card)] border border-slate-200/90 shadow-2xs space-y-3 text-xs sm:text-[13px]">
            <div className="flex items-center gap-2 font-bold text-sm text-[#032C48]">
              <MapPin className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
              <span>{isRTL ? "المقر الرئيسي في مدريد" : "CrossWorld Madrid Headquarters"}</span>
            </div>
            <p className="text-slate-700 font-medium leading-relaxed">{CONTACT.address}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
                <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
              </span>
              <a
                href={`mailto:${CONTACT.email}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 hover:text-[#F15F22] transition-colors font-medium"
              >
                <Mail className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
                <span>{CONTACT.email}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
