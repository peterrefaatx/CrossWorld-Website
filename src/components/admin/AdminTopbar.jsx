import React, { useState, useRef, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  HelpCircle,
  Keyboard,
  Sun,
  Moon,
  ExternalLink,
  LogOut,
  Menu,
  Check,
  User,
  Settings,
  ArrowLeft,
  X,
  Mail,
  Newspaper,
  FileText,
  MessageSquare,
  LayoutDashboard,
  Send,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { api } from "@/api/apiClient";

export function AdminTopbar({
  onOpenMobile,
  onToggleSidebar,
  onOpenShortcuts,
  user,
  onLogout,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchData, setSearchData] = useState({
    submissions: [],
    articles: [],
    invoices: [],
  });
  const [loadingData, setLoadingData] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const searchContainerRef = useRef(null);
  const mobileInputRef = useRef(null);
  const desktopInputRef = useRef(null);
  const lastFetchedAtRef = useRef(0);

  useBodyScrollLock(mobileSearchOpen, 639);

  // Lazy load & auto-refresh search index records when stale or mutated
  const loadSearchData = async (force = false) => {
    const isFresh =
      lastFetchedAtRef.current > 0 && Date.now() - lastFetchedAtRef.current < 60000;
    if (!force && isFresh) return;
    setLoadingData(true);
    try {
      const [subs, arts, invs] = await Promise.allSettled([
        api.submissions.getAll(),
        api.articles.getAllAdmin(),
        api.invoices.getAll(),
      ]);

      setSearchData({
        submissions:
          subs.status === "fulfilled" && Array.isArray(subs.value)
            ? subs.value
            : [],
        articles:
          arts.status === "fulfilled" && Array.isArray(arts.value)
            ? arts.value
            : [],
        invoices:
          invs.status === "fulfilled" && Array.isArray(invs.value)
            ? invs.value
            : [],
      });
      lastFetchedAtRef.current = Date.now();
    } catch {
      // Non-blocking search preload fallback
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    const handleMutated = () => {
      lastFetchedAtRef.current = 0;
    };
    const handleAuthReset = () => {
      lastFetchedAtRef.current = 0;
      setSearchData({ submissions: [], articles: [], invoices: [] });
      setSearchQuery("");
      setSearchOpen(false);
      setMobileSearchOpen(false);
    };
    window.addEventListener("cw:admin-data-mutated", handleMutated);
    window.addEventListener("cw:auth-cleared", handleAuthReset);
    window.addEventListener("cw:auth-switched", handleAuthReset);
    return () => {
      window.removeEventListener("cw:admin-data-mutated", handleMutated);
      window.removeEventListener("cw:auth-cleared", handleAuthReset);
      window.removeEventListener("cw:auth-switched", handleAuthReset);
    };
  }, []);

  // Keyboard shortcut listener ('/' to focus search, 'Escape' to dismiss)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setProfileOpen(false);
        return;
      }

      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === "/") {
        e.preventDefault();
        loadSearchData();
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          setMobileSearchOpen(true);
          setTimeout(() => mobileInputRef.current?.focus(), 80);
        } else {
          desktopInputRef.current?.focus();
          setSearchOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close search dropdown on click outside
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setSearchOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  // Auto-focus mobile search input when mobile overlay opens
  useEffect(() => {
    if (mobileSearchOpen) {
      loadSearchData();
      setTimeout(() => mobileInputRef.current?.focus(), 80);
    }
  }, [mobileSearchOpen]);

  // Real-time ranked & categorized search results filter
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const scoreText = (fields) => {
      let best = 0;
      for (const f of fields) {
        const s = String(f || "").toLowerCase();
        if (!s) continue;
        if (s === q) best = Math.max(best, 3);
        else if (s.startsWith(q)) best = Math.max(best, 2);
        else if (s.includes(q)) best = Math.max(best, 1);
      }
      return best;
    };

    // 1. Navigation Pages
    const pages = [
      {
        title: "Overview",
        desc: "Main Admin Dashboard & KPI statistics",
        path: "/islamworld",
        icon: LayoutDashboard,
      },
      {
        title: "Client Inquiries",
        desc: "Submissions ingestion and lead pipeline",
        path: "/islamworld/submissions",
        icon: Mail,
      },
      {
        title: "Email Campaigns",
        desc: "Direct mail campaign dispatch studio",
        path: "/islamworld/campaigns",
        icon: Send,
      },
      {
        title: "Invoice Generator",
        desc: "Official luxury PDF invoices & receipts",
        path: "/islamworld/invoices",
        icon: FileText,
      },
      {
        title: "Articles",
        desc: "Legal guides and knowledge base articles",
        path: "/islamworld/articles",
        icon: Newspaper,
      },
      {
        title: "Testimonials",
        desc: "Client reviews and moderation",
        path: "/islamworld/testimonials",
        icon: MessageSquare,
      },
      {
        title: "Settings",
        desc: "Admin preferences and configuration",
        path: "/islamworld/settings",
        icon: Settings,
      },
    ]
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
      )
      .map((p) => ({ ...p, _score: scoreText([p.title, p.desc]) }));

    // 2. Client Submissions
    const submissions = (searchData.submissions || [])
      .map((s) => ({
        ...s,
        _score: scoreText([s.name, s.email, s.phone, s.service]),
      }))
      .filter((s) => s._score > 0)
      .sort((a, b) => b._score - a._score)
      .slice(0, 5);

    // 3. Articles
    const articles = (searchData.articles || [])
      .map((a) => ({
        ...a,
        _score: scoreText([a.title, a.content]),
      }))
      .filter((a) => a._score > 0)
      .sort((a, b) => b._score - a._score)
      .slice(0, 4);

    // 4. Invoices
    const invoices = (searchData.invoices || [])
      .map((inv) => ({
        ...inv,
        _score: scoreText([inv.invoiceNumber, inv.clientName, inv.passportNumber]),
      }))
      .filter((inv) => inv._score > 0)
      .sort((a, b) => b._score - a._score)
      .slice(0, 4);

    const totalCount =
      pages.length + submissions.length + articles.length + invoices.length;

    const flatDestinations = [
      ...pages.map((p) => p.path),
      ...submissions.map(
        (s) => `/islamworld/submissions?q=${encodeURIComponent(s.name || s.email || "")}`
      ),
      ...articles.map(
        (a) => `/islamworld/articles?q=${encodeURIComponent(a.title || "")}`
      ),
      ...invoices.map(
        (inv) =>
          `/islamworld/invoices?q=${encodeURIComponent(
            inv.invoiceNumber || inv.clientName || ""
          )}`
      ),
    ];

    return { pages, submissions, articles, invoices, totalCount, flatDestinations };
  }, [searchQuery, searchData]);

  useEffect(() => {
    setHighlightedIdx(-1);
  }, [searchQuery]);

  // Handle explicit form submission (Enter key): navigates to highlighted result or highest-ranked matching category
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    setSearchOpen(false);
    setMobileSearchOpen(false);

    if (
      searchResults &&
      highlightedIdx >= 0 &&
      searchResults.flatDestinations[highlightedIdx]
    ) {
      navigate(searchResults.flatDestinations[highlightedIdx]);
      return;
    }

    if (searchResults && searchResults.totalCount > 0) {
      const topInv = searchResults.invoices[0]?._score || 0;
      const topArt = searchResults.articles[0]?._score || 0;
      const topSub = searchResults.submissions[0]?._score || 0;
      const topPage = searchResults.pages[0]?._score || 0;

      if (topInv >= topSub && topInv >= topArt && topInv > 0) {
        navigate(`/islamworld/invoices?q=${encodeURIComponent(query)}`);
        return;
      }
      if (topArt >= topSub && topArt > 0) {
        navigate(`/islamworld/articles?q=${encodeURIComponent(query)}`);
        return;
      }
      if (topSub > 0) {
        navigate(`/islamworld/submissions?q=${encodeURIComponent(query)}`);
        return;
      }
      if (topPage > 0 && searchResults.pages[0]) {
        navigate(searchResults.pages[0].path);
        return;
      }
    }

    navigate(`/islamworld/submissions?q=${encodeURIComponent(query)}`);
  };

  const handleInputKeyDown = (e) => {
    const total = searchResults?.flatDestinations?.length || 0;
    if (!total) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSearchOpen(true);
      setHighlightedIdx((prev) => (prev + 1) % total);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSearchOpen(true);
      setHighlightedIdx((prev) => (prev <= 0 ? total - 1 : prev - 1));
    }
  };

  const handleSelectResult = (path) => {
    setSearchOpen(false);
    setMobileSearchOpen(false);
    navigate(path);
  };

  // Reusable search results list renderer
  const renderResultsList = () => {
    if (loadingData) {
      return (
        <div className="p-5 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" />
          <span>Searching records...</span>
        </div>
      );
    }

    if (!searchResults) return null;

    if (searchResults.totalCount === 0) {
      return (
        <div className="p-5 text-center text-xs space-y-2">
          <p className="text-[#5F6368] dark:text-[#9AA0A6]">
            No records matched <strong className="text-[#202124] dark:text-[#E8EAED]">"{searchQuery}"</strong>
          </p>
          <button
            type="button"
            onClick={handleSearchSubmit}
            className="text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
          >
            Search all client inquiries for "{searchQuery}" &rarr;
          </button>
        </div>
      );
    }

    return (
      <div className="divide-y divide-[#F0F4F9] dark:divide-[#282A2C] text-xs">
        {/* Navigation Pages Matches */}
        {searchResults.pages.length > 0 && (
          <div className="p-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6] px-2.5 py-1">
              Admin Pages
            </div>
            {searchResults.pages.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.path}
                  type="button"
                  onClick={() => handleSelectResult(p.path)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between hover:bg-[#F0F4F9] dark:hover:bg-[#252729] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-medium text-[#202124] dark:text-[#E8EAED] block truncate">
                        {p.title}
                      </span>
                      <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] block truncate">
                        {p.desc}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                </button>
              );
            })}
          </div>
        )}

        {/* Submissions / Client Inquiries */}
        {searchResults.submissions.length > 0 && (
          <div className="p-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6] px-2.5 py-1">
              Inquiries ({searchResults.submissions.length})
            </div>
            {searchResults.submissions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  handleSelectResult(
                    `/islamworld/submissions?q=${encodeURIComponent(
                      s.name || s.email || ""
                    )}`
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between hover:bg-[#F0F4F9] dark:hover:bg-[#252729] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-[#E1E8F5] dark:bg-[#282A2C] text-[#1A73E8] dark:text-[#8AB4F8] flex items-center justify-center shrink-0 uppercase font-mono text-[10px] font-bold">
                    {String(s.name || "C").slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <span className="font-medium text-[#202124] dark:text-[#E8EAED] block truncate">
                      {s.name || "Client Inquiry"}
                    </span>
                    <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] block truncate">
                      {s.service || "General Inquiry"} • {s.email || s.phone}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#F1F3F4] dark:bg-[#282A2C] text-[#3C4043] dark:text-[#BDC1C6] shrink-0 ml-2">
                  Inspect
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Articles */}
        {searchResults.articles.length > 0 && (
          <div className="p-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6] px-2.5 py-1">
              Articles ({searchResults.articles.length})
            </div>
            {searchResults.articles.map((a) => (
              <button
                key={a.id || a._id}
                type="button"
                onClick={() =>
                  handleSelectResult(
                    `/islamworld/articles?q=${encodeURIComponent(a.title || "")}`
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between hover:bg-[#F0F4F9] dark:hover:bg-[#252729] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Newspaper className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  <span className="font-medium text-[#202124] dark:text-[#E8EAED] truncate">
                    {a.title}
                  </span>
                </div>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-medium shrink-0 ml-2 ${
                    a.published
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                      : "bg-[#F1F3F4] dark:bg-[#282A2C] text-[#5F6368] dark:text-[#9AA0A6]"
                  }`}
                >
                  {a.published ? "Published" : "Draft"}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Invoices */}
        {searchResults.invoices.length > 0 && (
          <div className="p-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6] px-2.5 py-1">
              Invoices ({searchResults.invoices.length})
            </div>
            {searchResults.invoices.map((inv) => (
              <button
                key={inv.id || inv.invoiceNumber}
                type="button"
                onClick={() =>
                  handleSelectResult(
                    `/islamworld/invoices?q=${encodeURIComponent(
                      inv.invoiceNumber || ""
                    )}`
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between hover:bg-[#F0F4F9] dark:hover:bg-[#252729] transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-mono font-medium text-[#202124] dark:text-[#E8EAED] block truncate">
                      {inv.invoiceNumber}
                    </span>
                    <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] block truncate">
                      {inv.clientName || "Client"}
                    </span>
                  </div>
                </div>
                {inv.totalAmount && (
                  <span className="font-mono text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 ml-2">
                    €{Number(inv.totalAmount).toLocaleString()}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Search All Inquiries Link Footer */}
        <button
          type="button"
          onClick={handleSearchSubmit}
          className="w-full px-4 py-2.5 text-xs text-left font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:bg-[#F0F4F9] dark:hover:bg-[#252729] flex items-center justify-between transition-colors cursor-pointer"
        >
          <span>
            Search all inquiries for <strong>"{searchQuery}"</strong>
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 w-full z-50 bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none px-3 sm:pr-6 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-150 select-none"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        height: "calc(4rem + env(safe-area-inset-top, 0px))",
      }}
    >
      {/* ── Left: Hamburger Toggle & Brand ── */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
          title="Main menu"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          to="/islamworld"
          className="flex items-center gap-2 transition-opacity hover:opacity-90 select-none py-1"
          title="Admin Panel"
        >
          <img
            src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
            alt="CrossWorld"
            className="h-7 sm:h-8 w-auto object-contain shrink-0"
          />

          <div className="flex items-baseline">
            <span className="font-gsc font-medium text-[17px] sm:text-[18px] tracking-[-0.02em] text-[#5F6368] dark:text-[#9AA0A6] ml-1.5 hidden xs:inline">
              Admin
            </span>
          </div>
        </Link>
      </div>

      {/* ── Center: Search Pill Bar (Desktop >= sm) ── */}
      <div
        ref={searchContainerRef}
        className="hidden sm:flex flex-1 max-w-xl mx-3 lg:mx-8 relative"
      >
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="flex items-center w-full h-10 px-4 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] border-0 focus-within:bg-white dark:focus-within:bg-[#202124] focus-within:ring-2 focus-within:ring-[#1A73E8]/30 dark:focus-within:ring-[#8AB4F8]/40 focus-within:shadow-md transition-all duration-150">
            <Search className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mr-2.5" />
            <input
              ref={desktopInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              onFocus={() => {
                setSearchOpen(true);
                loadSearchData();
              }}
              placeholder="Search submissions, articles, invoices... (/)"
              className="w-full bg-transparent border-none outline-none text-xs sm:text-[13px] text-[#202124] dark:text-[#E8EAED] placeholder-[#5F6368] dark:placeholder-[#9AA0A6] font-normal shadow-none focus:shadow-none focus:ring-0"
              style={{ backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-white px-1.5 py-0.5 rounded cursor-pointer"
                title="Clear query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Desktop Live Search Dropdown */}
        {searchOpen && searchQuery.trim() && (
          <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-lg bg-white dark:bg-[#303134] shadow-2xl border-0 overflow-hidden max-h-[75vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 font-gsc">
            {renderResultsList()}
          </div>
        )}
      </div>

      {/* ── Mobile Search Overlay (< sm) ── */}
      {mobileSearchOpen && (
        <div className="sm:hidden absolute inset-0 z-50 bg-[#F0F4F9] dark:bg-[#202124] px-2.5 flex items-center gap-2 animate-in fade-in duration-150">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setSearchQuery("");
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 shrink-0 cursor-pointer"
            aria-label="Back / Close search"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearchSubmit} className="flex-1 min-w-0">
            <div className="flex items-center w-full h-10 px-3 rounded-full bg-white dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] border-0 shadow-sm">
              <Search className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mr-2" />
              <input
                ref={mobileInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search inquiries, articles, invoices..."
                className="w-full bg-transparent border-none outline-none text-xs text-[#202124] dark:text-[#E8EAED] placeholder-[#5F6368] dark:placeholder-[#9AA0A6] shadow-none focus:shadow-none focus:ring-0"
                style={{ backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-[#5F6368] dark:text-[#9AA0A6] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Mobile Search Results Overlay Dropdown */}
      {mobileSearchOpen && searchQuery.trim() && (
        <div
          className="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] p-2.5 animate-in fade-in duration-150 font-gsc"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileSearchOpen(false);
            }
          }}
        >
          <div className="max-h-[80vh] overflow-y-auto rounded-lg bg-white dark:bg-[#1E1F20] shadow-xl border border-[#DADCE0] dark:border-[#3C4043] overflow-hidden">
            {renderResultsList()}
          </div>
        </div>
      )}

      {/* ── Right Controls: Mobile Search Trigger, Help, Shortcuts, Theme & Profile ── */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Mobile Search Button Trigger (Replaces large searchbar on small screens) */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen(true);
            loadSearchData();
          }}
          className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Search"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Help / Docs button */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="w-9 h-9 rounded-full hidden sm:flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Help & Shortcuts (?)"
          aria-label="Help and keyboard shortcuts"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Shortcuts button */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="w-9 h-9 rounded-full hidden md:flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title="Keyboard shortcuts (/)"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="w-5 h-5" />
        </button>

        {/* Google Theme Switcher (Sun / Moon) */}
        <button
          type="button"
          onClick={() => setAdminTheme(isDark ? "zinc" : "dark")}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          title={isDark ? "Switch to Google Light Theme" : "Switch to Google Dark Theme"}
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-[#5F6368]" />
          )}
        </button>

        {/* View Site link */}
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full hidden sm:flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          title="Open crossworldspain.com in new tab"
          aria-label="Open website in new tab"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>

        {/* Google Account Profile Avatar & Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white flex items-center justify-center font-medium text-xs sm:text-sm tracking-wider uppercase transition-transform active:scale-95 ml-1 cursor-pointer ring-2 ring-white dark:ring-[#202124]"
            title={`Account: ${user?.full_name || user?.email || "Admin"}`}
            aria-label="User account menu"
          >
            {String(user?.full_name || user?.email || "A").slice(0, 1)}
          </button>

          {/* Profile Dropdown Menu */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-lg bg-white dark:bg-[#303134] border-0 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 font-gsc">
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] mb-2 border-0">
                <div className="w-10 h-10 rounded-full bg-[#1A73E8] text-white flex items-center justify-center font-medium text-sm shrink-0 uppercase">
                  {String(user?.full_name || user?.email || "A").slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-gsc font-medium text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                    {user?.full_name || "Administrator"}
                  </div>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                    {user?.email || "admin@crossworldspain.com"}
                  </div>
                  <div className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#8AB4F8] uppercase tracking-wider">
                    {user?.role === "admin" ? "Super Admin" : "Editor"}
                  </div>
                </div>
              </div>

              <div className="space-y-0.5 text-xs">
                <Link
                  to="/islamworld/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors"
                >
                  <Settings className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                  <span>Account Settings</span>
                </Link>

                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                  <span>Visit crossworldspain.com</span>
                </Link>

                <div className="my-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#D93025] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Sign out of Admin Panel</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
