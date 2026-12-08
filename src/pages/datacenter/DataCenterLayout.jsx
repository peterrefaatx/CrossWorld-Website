import React, { useState, useEffect, useMemo, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Landmark,
  Wrench,
  FileCheck2,
  Search,
  Bookmark,
  Clock,
  Sun,
  Moon,
  Menu,
  X,
  WifiOff,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LogOut,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { useAuth } from "@/lib/AuthContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";
import { DataCenterCommandModal } from "./DataCenterCommandModal";
import { DataCenterStoreProvider, useDataCenterStore } from "./useDataCenterStore";
import { trEn } from "./dcDataTranslations";
import {
  REGULATED_PROFESSIONS_36,
  REGULATED_PROFESSIONS_UPDATES_2027,
} from "@/data/datacenter/universitiesData";

const getPrimaryNav = (isEn) => [
  {
    key: "workspace",
    label: isEn ? "Search" : "البحث",
    shortLabel: isEn ? "Search" : "البحث",
    path: "/datacenter",
    matchPaths: ["/datacenter", "/datacenter/"],
    exact: true,
    icon: Search,
  },
  {
    key: "universities",
    label: isEn ? "Universities" : "الجامعات",
    shortLabel: isEn ? "Universities" : "الجامعات",
    path: "/datacenter/universities",
    matchPaths: ["/datacenter/universities", "/datacenter/public-universities", "/datacenter/private-universities"],
    icon: Landmark,
  },
  {
    key: "fp",
    label: isEn ? "Vocational Training" : "التكوين المهني",
    shortLabel: isEn ? "Vocational" : "المهني",
    path: "/datacenter/fp",
    matchPaths: ["/datacenter/fp", "/datacenter/public-fp", "/datacenter/private-fp"],
    icon: Wrench,
  },
  {
    key: "equivalency",
    label: isEn ? "Equivalency" : "المعادلات",
    shortLabel: isEn ? "Equivalency" : "المعادلات",
    path: "/datacenter/equivalency",
    matchPaths: ["/datacenter/equivalency"],
    icon: FileCheck2,
  },
  {
    key: "admissions",
    label: isEn ? "Admissions" : "مواعيد القبول",
    shortLabel: isEn ? "Admissions" : "المواعيد",
    path: "/datacenter/admissions",
    matchPaths: ["/datacenter/admissions"],
    icon: Calendar,
  },
  {
    key: "eligibility",
    label: isEn ? "Eligibility" : "الأهلية",
    shortLabel: isEn ? "Eligibility" : "الأهلية",
    path: "/datacenter/eligibility",
    matchPaths: ["/datacenter/eligibility"],
    icon: CheckCircle2,
  },
];

const getSecondaryNav = (isEn) => [
  {
    key: "saved",
    label: isEn ? "Saved Records" : "السجلات المحفوظة",
    path: "/datacenter?view=saved",
    viewParam: "saved",
    icon: Bookmark,
  },
  {
    key: "recent",
    label: isEn ? "Recent Searches" : "عمليات البحث الأخيرة",
    path: "/datacenter?view=recent",
    viewParam: "recent",
    icon: Clock,
  },
];

function isNavItemActive(item, pathname, search = "") {
  const params = new URLSearchParams(search);
  const view = params.get("view");
  if (item.viewParam) {
    return (pathname === "/datacenter" || pathname === "/datacenter/") && view === item.viewParam;
  }
  if (item.exact) {
    return (pathname === "/datacenter" || pathname === "/datacenter/") && !view;
  }
  return (item.matchPaths || [item.path]).some((p) => pathname.startsWith(p));
}

function DataCenterShell() {
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isEn, toggleLang, syncState } = useDataCenterStore();
  const isRtl = !isEn;

  const primaryNav = useMemo(() => getPrimaryNav(isEn), [isEn]);
  const secondaryNav = useMemo(() => getSecondaryNav(isEn), [isEn]);
  const allNav = useMemo(() => [...primaryNav, ...secondaryNav], [primaryNav, secondaryNav]);
  const mobileBottomTabs = useMemo(
    () => [primaryNav[0], primaryNav[1], primaryNav[2], primaryNav[3]],
    [primaryNav]
  );

  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem("cw_dc_rail_collapsed");
      if (saved !== null) return saved === "true";
    } catch {
      // ignore storage read
    }
    return true;
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [regulatedModalOpen, setRegulatedModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const mobileDrawerRef = useRef(null);
  const mobileBackdropRef = useRef(null);
  const regulatedSheetRef = useRef(null);
  const regulatedBackdropRef = useRef(null);
  const profileMenuRef = useRef(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const isWorkspaceHome =
    location.pathname === "/datacenter" || location.pathname === "/datacenter/";

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("cw_dc_rail_collapsed", String(next));
      } catch {
        // ignore storage failure
      }
      return next;
    });
  };

  // Enforce noindex, no-GA4, RTL Arabic, and Data Center PWA Manifest
  useEffect(() => {
    window["ga-disable-G-4J9QP61N4W"] = true;
    document.documentElement.dir = "ltr";
    document.documentElement.lang = "ar";
    document.documentElement.setAttribute("data-app", "team");
    document.title = "CrossWorld | Data Center";

    let robotsMeta = document.querySelector('meta[name="robots"]');
    const prevRobots = robotsMeta ? robotsMeta.getAttribute("content") : null;
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.setAttribute("name", "robots");
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute("content", "noindex, nofollow, noarchive, nosnippet");

    const manifest = document.querySelector('link[rel="manifest"]');
    const prevManifest = manifest ? manifest.getAttribute("href") : null;
    if (manifest) manifest.setAttribute("href", "/datacenter.webmanifest?v=2");

    const touchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevTouch = touchIcon ? touchIcon.getAttribute("href") : null;
    if (touchIcon) touchIcon.setAttribute("href", "/team-apple-touch-icon.png?v=20");

    const appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevAppTitle = appTitle ? appTitle.getAttribute("content") : null;
    if (appTitle) appTitle.setAttribute("content", "CW Data Center");

    let swControllerUnsub = null;
    if ("serviceWorker" in navigator) {
      let userRequestedReload = false;
      const activateAndReload = (waitingWorker) => {
        if (!waitingWorker) return;
        userRequestedReload = true;
        waitingWorker.postMessage({ type: "SKIP_WAITING" });
      };
      const notifyUpdate = (waitingWorker) => {
        toast.info(
          isEn ? "Data Center update ready" : "يتوفر تحديث لمركز البيانات",
          {
            id: "dc-sw-update",
            duration: 12000,
            action: {
              label: isEn ? "Reload" : "تحديث",
              onClick: () => activateAndReload(waitingWorker),
            },
          }
        );
      };
      const onControllerChange = () => {
        if (userRequestedReload) {
          window.location.reload();
        }
      };
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
      swControllerUnsub = () =>
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);

      const warmCacheAssets = (reg) => {
        const target = navigator.serviceWorker.controller || reg?.active;
        if (!target) return;
        const urls = [];
        try {
          document.querySelectorAll('script[src], link[rel="stylesheet"][href], link[rel="modulepreload"][href]').forEach((el) => {
            const u = el.getAttribute("src") || el.getAttribute("href");
            if (u) urls.push(u);
          });
          if (typeof performance !== "undefined" && performance.getEntriesByType) {
            performance.getEntriesByType("resource").forEach((entry) => {
              if (entry.name && entry.name.includes("/assets/")) urls.push(entry.name);
            });
          }
          target.postMessage({ type: "PRECACHE_ASSETS", urls });
        } catch {}
      };

      navigator.serviceWorker
        .register("/datacenter-sw.js", { scope: "/datacenter" })
        .then((reg) => {
          reg.update().catch(() => {});
          warmCacheAssets(reg);
          navigator.serviceWorker.ready.then(warmCacheAssets).catch(() => {});
          if (reg.waiting && navigator.serviceWorker.controller) {
            notifyUpdate(reg.waiting);
          }
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                notifyUpdate(installing);
              }
            });
          });
        })
        .catch(() => {});
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      if (swControllerUnsub) swControllerUnsub();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (robotsMeta && prevRobots) robotsMeta.setAttribute("content", prevRobots);
      if (manifest && prevManifest) manifest.setAttribute("href", prevManifest);
      if (touchIcon && prevTouch) touchIcon.setAttribute("href", prevTouch);
      if (appTitle && prevAppTitle) appTitle.setAttribute("content", prevAppTitle);
    };
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileOpen]);

  // Lock background scroll via shared reference-counted lock (preserves user zoom accessibility)
  useBodyScrollLock(mobileOpen, 1023);
  useBodyScrollLock(regulatedModalOpen);
  useOverlayHistory(mobileOpen, () => setMobileOpen(false));
  useOverlayHistory(regulatedModalOpen, () => setRegulatedModalOpen(false));
  useSwipeDismiss({
    enabled: mobileOpen,
    direction: isRtl ? "drawer-right" : "drawer-left",
    containerRef: mobileDrawerRef,
    backdropRef: mobileBackdropRef,
    onDismiss: () => setMobileOpen(false),
    maxWidthPx: 1023,
  });
  useSwipeDismiss({
    enabled: regulatedModalOpen,
    direction: "down",
    containerRef: regulatedSheetRef,
    backdropRef: regulatedBackdropRef,
    onDismiss: () => setRegulatedModalOpen(false),
    maxWidthPx: 639,
  });

  // Global keyboard shortcuts matching /islamworld & /tasks
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (profileOpen) {
          setProfileOpen(false);
          return;
        }
        if (mobileOpen) {
          setMobileOpen(false);
          return;
        }
        if (regulatedModalOpen) {
          setRegulatedModalOpen(false);
          return;
        }
      }

      const triggerSearch = () => {
        if (isWorkspaceHome) {
          window.dispatchEvent(new Event("cw-focus-workspace-search"));
        } else {
          setCommandOpen((prev) => !prev);
        }
      };

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        triggerSearch();
        return;
      }

      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable);
      if (isInput) return;

      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (isWorkspaceHome) {
          window.dispatchEvent(new Event("cw-focus-workspace-search"));
        } else {
          setCommandOpen(true);
        }
        return;
      }

      if (e.key === "[" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleCollapse();
        return;
      }

      if ((e.key === "t" || e.key === "T") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setAdminTheme(isDark ? "zinc" : "dark");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isWorkspaceHome, mobileOpen, regulatedModalOpen, profileOpen, isDark, setAdminTheme]);

  const activeNav = useMemo(
    () =>
      allNav.find((item) => isNavItemActive(item, location.pathname, location.search)) ||
      primaryNav[0],
    [allNav, primaryNav, location.pathname, location.search]
  );

  const isExpandedVisual = !isCollapsed || mobileOpen;
  const isCollapsedVisual = isCollapsed && !mobileOpen;

  const themeBgMap = {
    zinc: "bg-[#F0F4F9] text-[#202124]",
    dark: "bg-[#202124] text-[#E8EAED] dark",
  };

  const logoElement = (
    <Link
      to="/datacenter"
      className="flex items-center gap-2 transition-opacity hover:opacity-90 select-none py-1 shrink-0"
      title="CrossWorld"
    >
      <img
        src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
        alt="CrossWorld"
        className="h-7 sm:h-8 w-auto object-contain shrink-0"
      />
      <div className="hidden sm:flex items-baseline">
        <span className="font-gsc font-medium text-[17px] sm:text-[18px] tracking-[-0.02em] text-[#5F6368] dark:text-[#9AA0A6]">
          {isEn ? "Data Center" : "مركز البيانات"}
        </span>
      </div>
    </Link>
  );

  const renderSidebarItem = (item) => {
    const active = isNavItemActive(item, location.pathname, location.search);
    const Icon = item.icon;
    return (
      <Link
        key={item.key}
        to={item.path}
        onClick={() => mobileOpen && setMobileOpen(false)}
        title={isCollapsedVisual ? item.label : undefined}
        className={`group flex items-center h-10 mx-3 px-0 rounded-lg transition-colors select-none ${
          active
            ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF] font-semibold"
            : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:bg-[#E1E8F5] dark:hover:bg-[#303134] hover:text-[#202124] dark:hover:text-[#E8EAED]"
        }`}
      >
        <div className="w-10 h-10 flex items-center justify-center shrink-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
              active
                ? "text-[#202124] dark:text-[#C2E7FF]"
                : "text-[#5F6368] dark:text-[#9AA0A6] group-hover:text-[#202124] dark:group-hover:text-[#E8EAED]"
            }`}
            strokeWidth={active ? 2.3 : 2}
          />
        </div>

        <span
          className={`text-[13px] font-gsc truncate whitespace-nowrap overflow-hidden transition-all duration-200 ease-out flex-1 text-start ${
            active ? "font-semibold text-[#202124] dark:text-[#C2E7FF]" : "font-medium"
          } ${
            isCollapsedVisual
              ? "max-w-0 opacity-0 pointer-events-none ms-0"
              : "max-w-[180px] opacity-100 ms-1.5"
          }`}
        >
          {item.label}
        </span>
      </Link>
    );
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className={`min-h-screen overflow-x-clip admin-scope font-gsc antialiased ${
        themeBgMap[adminTheme] || themeBgMap.zinc
      } ${isDark ? "dark" : ""}`}
    >
      {/* Full-Width Stationary Topbar (Matches /islamworld AdminTopbar geometry & logo sizing) */}
      <header
        dir={isRtl ? "rtl" : "ltr"}
        className={`fixed top-0 left-0 right-0 w-full z-50 bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none ${
          isRtl ? "px-3 sm:pl-6" : "px-3 sm:pr-6"
        } flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-150 select-none`}
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          height: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        {/* Start Side: Hamburger Toggle + Official CrossWorld Logo */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                setMobileOpen((prev) => !prev);
              } else {
                toggleCollapse();
              }
            }}
            className="relative after:content-[''] after:absolute after:-inset-1 w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95 shrink-0 touch-manipulation"
            title={isEn ? "Menu" : "القائمة"}
            aria-label={isEn ? "Toggle navigation menu" : "تبديل القائمة الجانبية"}
          >
            <Menu className="w-5 h-5" />
          </button>

          {logoElement}
        </div>

        {/* Center: Quick Search Pill ONLY on sub-pages */}
        <div className="hidden sm:flex flex-1 max-w-xl mx-3 lg:mx-8 items-center justify-center">
          {!isWorkspaceHome && (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex items-center justify-between w-full h-10 px-4 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-white dark:hover:bg-[#282A2C] hover:text-[#202124] dark:hover:text-[#E8EAED] border-0 transition-all duration-150 cursor-pointer text-xs sm:text-[13px]"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {isEn ? "Search all universities, degrees & countries... (/)" : "بحث شامل في كل الجامعات، التخصصات والدول... (/)"}
                </span>
              </span>
              <kbd className="px-2 py-0.5 rounded-full bg-white/70 dark:bg-[#202124] text-[10px] font-mono shrink-0">
                Ctrl+K
              </kbd>
            </button>
          )}
        </div>

        {/* End Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {!isOnline && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] text-[11px] font-semibold">
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? "Offline" : "أوفلاين"}</span>
            </span>
          )}

          {isOnline && syncState?.status === "auth_expired" && (
            <button
              type="button"
              onClick={() => navigate("/islamworld/login?redirect=%2Fdatacenter", { replace: true })}
              className="relative after:content-[''] after:absolute after:-inset-y-1.5 after:inset-x-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82] text-[11px] font-semibold cursor-pointer touch-manipulation"
              title={isEn ? "Session expired — sign in again to sync" : "انتهت الجلسة — أعد تسجيل الدخول للمزامنة"}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{isEn ? "Sign in" : "تسجيل"}</span>
            </button>
          )}

          {syncState?.storageOk === false && (
            <span
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663] text-[11px] font-semibold"
              title={isEn ? "Browser storage issue — changes kept in session only" : "مشكلة في تخزين المتصفح"}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{isEn ? "Storage" : "التخزين"}</span>
            </span>
          )}

          {!isWorkspaceHome && (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="relative after:content-[''] after:absolute after:-inset-y-1.5 after:-inset-x-0.5 sm:hidden w-8 h-8 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0 touch-manipulation"
              aria-label={isEn ? "Global Search" : "بحث شامل"}
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setRegulatedModalOpen(true)}
            className="hidden md:inline-flex items-center h-8 px-3 rounded-full bg-white dark:bg-[#282A2C] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] text-xs font-medium transition-colors cursor-pointer shrink-0"
          >
            <span>{isEn ? "Regulated Professions" : "المهن المنظمة"}</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            title={isEn ? "التحويل للعربية" : "Switch to English"}
            aria-label={isEn ? "Switch to Arabic" : "التبديل للإنجليزية"}
            className="relative after:content-[''] after:absolute after:-inset-y-1.5 after:-inset-x-0.5 h-8 px-2 sm:px-2.5 rounded-full bg-white dark:bg-[#282A2C] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] text-[11px] font-semibold transition-colors cursor-pointer shrink-0 touch-manipulation"
          >
            {isEn ? "عربي" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setAdminTheme(isDark ? "zinc" : "dark")}
            title={
              isEn
                ? isDark
                  ? "Switch to Light Mode (T)"
                  : "Switch to Dark Mode (T)"
                : isDark
                ? "التبديل للوضع الفاتح (T)"
                : "التبديل للوضع الداكن (T)"
            }
            aria-label={isEn ? "Toggle theme" : "تبديل المظهر"}
            className="relative after:content-[''] after:absolute after:-inset-y-1.5 after:-inset-x-0.5 w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 touch-manipulation"
          >
            {isDark ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-[#5F6368]" />
            )}
          </button>

          {/* Google Account Profile Avatar & Dropdown (Matching /islamworld AdminTopbar) */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white flex items-center justify-center font-medium text-xs sm:text-sm tracking-wider uppercase transition-transform active:scale-95 ${
                isRtl ? "mr-0.5" : "ml-0.5"
              } cursor-pointer ring-2 ring-white dark:ring-[#202124] touch-manipulation`}
              title={user?.full_name || user?.email || (isEn ? "Account" : "الحساب")}
              aria-label={isEn ? "User account menu" : "قائمة حساب المستخدم"}
            >
              {String(user?.full_name || user?.email || "C").slice(0, 1)}
            </button>

            {profileOpen && (
              <div
                className={`absolute ${
                  isRtl ? "left-0" : "right-0"
                } mt-2 w-72 rounded-lg bg-white dark:bg-[#303134] border-0 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150 font-gsc`}
              >
                <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#202124] mb-2 border-0">
                  <div className="w-10 h-10 rounded-full bg-[#1A73E8] text-white flex items-center justify-center font-medium text-sm shrink-0 uppercase">
                    {String(user?.full_name || user?.email || "C").slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-gsc font-medium text-xs text-[#202124] dark:text-[#E8EAED] truncate">
                      {user?.full_name || (isEn ? "Consultant" : "مستشار")}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                      {user?.email || ""}
                    </div>
                    <div className="inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#8AB4F8] uppercase tracking-wider">
                      {user?.role === "admin"
                        ? "Super Admin"
                        : user?.role === "editor"
                        ? "Editor"
                        : "Staff"}
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setRegulatedModalOpen(true);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors cursor-pointer ${
                      isEn ? "text-left" : "text-right"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>{isEn ? "Regulated Professions (36)" : "المهن المنظمة في إسبانيا (36)"}</span>
                  </button>

                  {(user?.role === "admin" || user?.role === "editor") && (
                    <Link
                      to="/islamworld"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                      <span>{isEn ? "Admin Panel (/islamworld)" : "لوحة الإدارة (/islamworld)"}</span>
                    </Link>
                  )}

                  <div className="my-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate("/islamworld/login?redirect=%2Fdatacenter", { replace: true });
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#D93025] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E] transition-colors cursor-pointer ${
                        isEn ? "text-left" : "text-right"
                      }`}
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{isEn ? "Sign out" : "تسجيل الخروج"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay (< lg screens, clipped under header) */}
      {mobileOpen && (
        <div
          ref={mobileBackdropRef}
          className="fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Sidebar (RTL right-anchored in Arabic; LTR left-anchored in English) */}
      <aside
        ref={mobileDrawerRef}
        dir={isRtl ? "rtl" : "ltr"}
        className={`fixed bottom-0 ${isRtl ? "right-0" : "left-0"} z-40 flex flex-col bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none transition-all duration-200 ease-out select-none overflow-x-hidden ${
          isCollapsed ? "lg:w-16" : "lg:w-64"
        } w-72 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0 pointer-events-auto"
            : isRtl
            ? "translate-x-full lg:translate-x-0 pointer-events-none lg:pointer-events-auto"
            : "-translate-x-full lg:translate-x-0 pointer-events-none lg:pointer-events-auto"
        }`}
        style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
      >
        {/* Compact Primary + Secondary Navigation */}
        <nav
          className="flex-1 min-h-0 pt-2 pb-1 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-2"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="space-y-0.5">{primaryNav.map(renderSidebarItem)}</div>
          <div className="mx-3 border-t border-[#E0E4E9] dark:border-[#303134]" />
          <div className="space-y-0.5">{secondaryNav.map(renderSidebarItem)}</div>
        </nav>

        {/* Footer Collapse Button + Mobile Regulated/SignOut Triggers */}
        <div
          className="px-3 py-2 shrink-0 border-0 shadow-none space-y-1.5"
          style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}
        >
          {isExpandedVisual && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setRegulatedModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#282A2C] text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] transition-colors cursor-pointer lg:hidden"
            >
              <span>{isEn ? "Regulated Professions" : "المهن المنظمة"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              logout();
              navigate("/islamworld/login?redirect=%2Fdatacenter", { replace: true });
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#282A2C] text-xs font-medium text-[#C5221F] dark:text-[#F28B82] hover:bg-[#FCE8E6]/60 dark:hover:bg-[#3C1E1E] transition-colors cursor-pointer lg:hidden"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{isEn ? "Sign out" : "تسجيل الخروج"}</span>
          </button>

          <button
            type="button"
            onClick={toggleCollapse}
            className="w-full hidden lg:flex items-center h-10 px-0 rounded-lg text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer text-xs select-none overflow-hidden"
            title={
              isCollapsed
                ? isEn
                  ? "Expand menu ([)"
                  : "توسيع القائمة ([)"
                : isEn
                ? "Collapse menu ([)"
                : "طي القائمة ([)"
            }
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              {isRtl ? (
                <ChevronRight
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isCollapsed ? "rotate-180" : ""
                  }`}
                />
              ) : (
                <ChevronLeft
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isCollapsed ? "rotate-180" : ""
                  }`}
                />
              )}
            </div>
            <span
              className={`font-gsc font-medium whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
                isCollapsedVisual
                  ? "max-w-0 opacity-0 pointer-events-none ms-0"
                  : "max-w-[140px] opacity-100 ms-1.5"
              }`}
            >
              {isEn ? "Collapse" : "طي"}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div
        className={`min-h-screen flex flex-col transition-all duration-200 ease-out ${
          isRtl
            ? isCollapsed
              ? "lg:pr-16"
              : "lg:pr-64"
            : isCollapsed
            ? "lg:pl-16"
            : "lg:pl-64"
        }`}
        style={{
          paddingTop: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        <main
          dir={isEn ? "ltr" : "rtl"}
          className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] lg:pb-8"
        >
          <div className="mb-2.5 lg:hidden flex items-center gap-2">
            {!isWorkspaceHome && (
              <button
                type="button"
                onClick={() => {
                  if (location.key !== "default" && window.history.length > 1) {
                    navigate(-1);
                  } else {
                    navigate("/datacenter");
                  }
                }}
                aria-label={isEn ? "Back" : "رجوع"}
                className="relative after:content-[''] after:absolute after:-inset-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#282A2C] text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] shadow-xs cursor-pointer touch-manipulation shrink-0"
              >
                {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                <span>{isEn ? "Back" : "رجوع"}</span>
              </button>
            )}
            <h1 className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6] truncate">
              {activeNav.label}
            </h1>
          </div>
          <Outlet />
        </main>
      </div>

      {/* Native Feel Mobile Bottom Nav (Matching AdminMobileNav / TeamMobileNav) */}
      <nav
        dir={isRtl ? "rtl" : "ltr"}
        aria-label="Data Center Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-0 shadow-none bg-[#F0F4F9]/95 dark:bg-[#131314]/95 backdrop-blur-md px-2 py-1.5 transition-colors"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {mobileBottomTabs.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, location.pathname, location.search);
            return (
              <Link
                key={item.key}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                  active
                    ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                    : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
                }`}
              >
                <div
                  className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors ${
                    active ? "bg-[#D3E3FD] dark:bg-[#004A77]" : ""
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={active ? 2.3 : 2} />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none truncate max-w-[66px]">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none cursor-pointer text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
            aria-label={isEn ? "More sections" : "المزيد من الأقسام"}
          >
            <div className="flex items-center justify-center w-10 h-7 rounded-full">
              <Menu className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none truncate">
              {isEn ? "More" : "المزيد"}
            </span>
          </button>
        </div>
      </nav>

      {/* Modals & Drawers */}
      <DataCenterCommandModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(path) => {
          setCommandOpen(false);
          navigate(path);
        }}
      />

      {regulatedModalOpen && (
        <div
          ref={regulatedBackdropRef}
          dir={isEn ? "ltr" : "rtl"}
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/55 backdrop-blur-xs overscroll-contain"
          style={{
            paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))",
          }}
          onClick={() => setRegulatedModalOpen(false)}
        >
          <div
            ref={regulatedSheetRef}
            className="w-full max-w-2xl max-h-[88dvh] sm:max-h-[85dvh] flex flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#282A2C] border-0 shadow-2xl animate-mobile-sheet sm:animate-google-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              data-swipe-handle
              className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing touch-none"
            >
              <span className="w-10 h-1 rounded-full bg-[#DADCE0] dark:bg-[#5F6368]" />
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#E8EAED] dark:border-[#3C4043] px-4 sm:px-5 pt-2 pb-3 sm:py-4">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isEn
                    ? "Regulated Professions in Spain (36 Currently + Actuario/a in 2027)"
                    : "المهن المنظمة في إسبانيا (36 حالياً + إضافة Actuario/a في 2027)"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRegulatedModalOpen(false)}
                className="relative after:content-[''] after:absolute after:-inset-2 p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134] cursor-pointer shrink-0 touch-manipulation"
                aria-label={isEn ? "Close" : "إغلاق"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 sm:p-5 space-y-4"
              style={{
                WebkitOverflowScrolling: "touch",
                paddingBottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {REGULATED_PROFESSIONS_36.map((grp) => (
                  <div
                    key={grp.group}
                    className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2"
                  >
                    <div className="text-xs font-bold text-[#1A73E8] dark:text-[#8AB4F8]">
                      {trEn(grp.group, isEn)}
                    </div>
                    <ul className="space-y-1 text-xs text-[#3C4043] dark:text-[#BDC1C6]">
                      {grp.items.map((prof) => (
                        <li key={prof} className="flex items-start gap-1.5">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1A73E8] dark:bg-[#8AB4F8] shrink-0" />
                          <span>{prof}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {REGULATED_PROFESSIONS_UPDATES_2027.map((u) => (
                <div
                  key={u.professionEs}
                  className="p-3 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-xs text-[#1967D2] dark:text-[#C2E7FF] space-y-1"
                >
                  <div className="font-bold">
                    {isEn
                      ? `RD 1074/2026 Update (Effective ${u.effectiveFrom}): ${trEn(u.professionAr, true)}`
                      : `تحديث RD 1074/2026 (ساري من ${u.effectiveFrom}): ${u.professionAr}`}
                  </div>
                  <div className="text-[#3C4043] dark:text-[#E8EAED]">{trEn(u.note, isEn)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DataCenterLayout() {
  return (
    <AdminThemeProvider>
      <DataCenterStoreProvider>
        <DataCenterShell />
      </DataCenterStoreProvider>
    </AdminThemeProvider>
  );
}
