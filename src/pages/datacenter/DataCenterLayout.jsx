import React, { useState, useEffect, useMemo } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Landmark,
  Building2,
  Wrench,
  Briefcase,
  FileCheck2,
  Search,
  Sun,
  Moon,
  Download,
  ShieldCheck,
  Menu,
  X,
  WifiOff,
  Calendar,
  ClipboardList,
  ChevronRight,
  ChevronDown,
  Globe,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { AdminButton } from "@/components/admin";
import { DataCenterCommandModal } from "./DataCenterCommandModal";
import { ConsultationDrawer } from "./ConsultationDrawer";
import { DataCenterStoreProvider, useDataCenterStore } from "./useDataCenterStore";
import {
  REGULATED_PROFESSIONS_36,
  REGULATED_PROFESSIONS_UPDATES_2027,
  DATA_METADATA,
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
} from "@/data/datacenter/universitiesData";
import { FP_FAMILIAS_26, FP_PRIVATE_CENTERS } from "@/data/datacenter/fpData";
import { EQUIVALENCY_COUNTRIES } from "@/data/datacenter/equivalencyCountries";

const NAV_GROUPS = [
  {
    key: "search",
    groupLabel: "مركز البحث",
    items: [
      {
        key: "workspace",
        label: "البحث الشامل والملفات",
        shortLabel: "بحث شامل",
        path: "/datacenter",
        exact: true,
        icon: Search,
        badge: "الكل",
      },
    ],
  },
  {
    key: "universities",
    groupLabel: "الدراسة الجامعية",
    items: [
      {
        key: "public-universities",
        label: "جامعات حكومية",
        shortLabel: "حكومي",
        path: "/datacenter/public-universities",
        icon: Landmark,
        badge: String(SPANISH_PUBLIC_UNIVERSITIES.length),
      },
      {
        key: "private-universities",
        label: "جامعات خاصة",
        shortLabel: "خاص",
        path: "/datacenter/private-universities",
        icon: Building2,
        badge: String(SPANISH_PRIVATE_UNIVERSITIES.length),
      },
    ],
  },
  {
    key: "fp",
    groupLabel: "التكوين المهني",
    items: [
      {
        key: "public-fp",
        label: "تكوين مهني حكومي",
        shortLabel: "مهني حكومي",
        path: "/datacenter/public-fp",
        icon: Wrench,
        badge: String(FP_FAMILIAS_26.length),
      },
      {
        key: "private-fp",
        label: "تكوين مهني خاص",
        shortLabel: "مهني خاص",
        path: "/datacenter/private-fp",
        icon: Briefcase,
        badge: String(FP_PRIVATE_CENTERS.length),
      },
    ],
  },
  {
    key: "recognition",
    groupLabel: "المعادلة والمواعيد",
    items: [
      {
        key: "equivalency",
        label: "معادلة الشهادات والدول",
        shortLabel: "المعادلات",
        path: "/datacenter/equivalency",
        icon: FileCheck2,
        badge: String(EQUIVALENCY_COUNTRIES.length),
      },
      {
        key: "admissions",
        label: "مواعيد القبول",
        shortLabel: "المواعيد",
        path: "/datacenter/admissions",
        icon: Calendar,
        badge: "2027",
      },
    ],
  },
];

const FLAT_NAV = NAV_GROUPS.flatMap((g) => g.items);

const MOBILE_BOTTOM_TABS = [
  FLAT_NAV[0], // بحث شامل
  FLAT_NAV[1], // الجامعات
  FLAT_NAV[3], // التكوين
  FLAT_NAV[5], // المعادلات
];

function isNavItemActive(item, pathname) {
  if (item.exact) {
    return pathname === "/datacenter" || pathname === "/datacenter/";
  }
  return pathname.startsWith(item.path);
}

function DataCenterShell() {
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { consultationRecords } = useDataCenterStore();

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
  const [openSections, setOpenSections] = useState({
    universities: true,
    fp: true,
    recognition: true,
  });
  const [commandOpen, setCommandOpen] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [regulatedModalOpen, setRegulatedModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);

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

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Enforce noindex, no-GA4, RTL Arabic, and Data Center PWA Manifest
  useEffect(() => {
    window["ga-disable-G-4J9QP61N4W"] = true;
    document.documentElement.dir = "rtl";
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

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/datacenter-sw.js", { scope: "/datacenter" })
        .catch(() => {});
    }

    const standaloneCheck =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      window.navigator?.standalone === true;
    setIsStandalone(Boolean(standaloneCheck));

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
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
  }, [location.pathname]);

  // Lock body scroll when mobile drawer is open & prevent iOS Safari zoom on input focus
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const lockViewport = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) {
        const meta = document.querySelector('meta[name="viewport"]');
        if (meta) {
          meta.setAttribute(
            "content",
            "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
          );
        }
      }
    };
    document.addEventListener("focusin", lockViewport, { passive: true });
    return () => document.removeEventListener("focusin", lockViewport);
  }, []);

  // Global keyboard shortcuts matching /islamworld & /tasks
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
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
  }, [isWorkspaceHome, mobileOpen, regulatedModalOpen, isDark, setAdminTheme]);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } catch {
      // ignore install cancellation
    }
  };

  const activeNav = useMemo(
    () => FLAT_NAV.find((item) => isNavItemActive(item, location.pathname)) || FLAT_NAV[0],
    [location.pathname]
  );

  const isExpandedVisual = !isCollapsed || mobileOpen;
  const isCollapsedVisual = isCollapsed && !mobileOpen;

  const themeBgMap = {
    zinc: "bg-[#F0F4F9] text-[#202124]",
    dark: "bg-[#202124] text-[#E8EAED] dark",
  };

  const renderSidebarItem = (item) => {
    const active = isNavItemActive(item, location.pathname);
    const Icon = item.icon;
    return (
      <Link
        key={item.key}
        to={item.path}
        onClick={() => mobileOpen && setMobileOpen(false)}
        title={isCollapsedVisual ? `${item.label} (${item.badge})` : undefined}
        className={`group flex items-center h-10 px-1 mx-2 rounded-lg transition-colors select-none ${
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
          className={`text-[13px] font-gsc truncate whitespace-nowrap overflow-hidden transition-all duration-200 ease-out flex-1 ${
            active ? "font-semibold text-[#202124] dark:text-[#C2E7FF]" : "font-medium"
          } ${
            isCollapsedVisual
              ? "max-w-0 opacity-0 pointer-events-none mr-0"
              : "max-w-[165px] opacity-100 mr-1.5"
          }`}
        >
          {item.label}
        </span>

        {!isCollapsedVisual && item.badge && (
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold tabular-nums ml-1.5 ${
              active
                ? "bg-white/60 dark:bg-black/25 text-[#202124] dark:text-[#C2E7FF]"
                : "bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
            }`}
          >
            <bdi dir="ltr">{item.badge}</bdi>
          </span>
        )}
      </Link>
    );
  };

  return (
    <div
      dir="rtl"
      className={`min-h-screen overflow-x-hidden admin-scope font-gsc antialiased ${
        themeBgMap[adminTheme] || themeBgMap.zinc
      } ${isDark ? "dark" : ""}`}
    >
      {/* Full-Width Stationary Topbar (Exact /islamworld & /tasks Layout + Official CrossWorld Logo) */}
      <header
        className="fixed top-0 left-0 right-0 w-full z-50 bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-150 select-none"
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          height: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        {/* Start Side: Hamburger Toggle + Official CrossWorld Logo + Subtitle */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                setMobileOpen((prev) => !prev);
              } else {
                toggleCollapse();
              }
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
            title="القائمة"
            aria-label="تبديل القائمة الجانبية"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            to="/datacenter"
            className="flex items-center gap-2 transition-opacity hover:opacity-90 select-none py-1"
            title="CrossWorld Data Center"
          >
            <img
              src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
              alt="CrossWorld"
              className="h-6 sm:h-8 w-auto object-contain shrink-0"
            />
            <span className="font-gsc font-medium text-[15px] sm:text-[17px] tracking-[-0.02em] text-[#5F6368] dark:text-[#9AA0A6] mr-1 hidden sm:inline">
              Data Center
            </span>
          </Link>
        </div>

        {/* Center: Compact Context / Quick Search Pill ONLY on sub-pages (avoids dual search on /datacenter home) */}
        <div className="hidden sm:flex flex-1 max-w-xl mx-3 lg:mx-8 items-center justify-center">
          {!isWorkspaceHome ? (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex items-center justify-between w-full h-10 px-4 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:bg-white dark:hover:bg-[#282A2C] hover:text-[#202124] dark:hover:text-[#E8EAED] border-0 transition-all duration-150 cursor-pointer text-xs sm:text-[13px]"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-4 h-4 shrink-0" />
                <span className="truncate">بحث شامل في كل الجامعات، التخصصات والدول... (/)</span>
              </span>
              <kbd className="px-2 py-0.5 rounded-full bg-white/70 dark:bg-[#202124] text-[10px] font-mono shrink-0">
                Ctrl+K
              </kbd>
            </button>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995]" />
              <span>محطة الأبحاث الرسمية · آخر مراجعة <bdi dir="ltr">{DATA_METADATA.lastVerifiedAt}</bdi></span>
            </div>
          )}
        </div>

        {/* End Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isOnline && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] text-[11px] font-semibold">
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">أوفلاين</span>
            </span>
          )}

          {!isWorkspaceHome && (
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="بحث شامل"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setRegulatedModalOpen(true)}
            className="hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-white dark:bg-[#282A2C] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] text-xs font-medium transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
            <span>المهن المنظمة (36+1)</span>
          </button>

          <AdminButton
            variant="primary"
            size="sm"
            icon={ClipboardList}
            onClick={() => setConsultationOpen(true)}
          >
            <span className="hidden sm:inline">الاستشارة</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 tabular-nums">
              {consultationRecords.length}
            </span>
          </AdminButton>

          {installPrompt && !isStandalone && (
            <AdminButton
              variant="outline"
              size="sm"
              icon={Download}
              onClick={handleInstallClick}
            >
              <span className="hidden sm:inline">تثبيت</span>
            </AdminButton>
          )}

          <button
            type="button"
            onClick={() => setAdminTheme(isDark ? "zinc" : "dark")}
            title={isDark ? "التبديل للوضع الفاتح (T)" : "التبديل للوضع الداكن (T)"}
            aria-label="تبديل المظهر"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay (< lg screens, clipped under header) */}
      {mobileOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Sidebar (Matches AdminSidebar & TeamSidebar strictly under header) */}
      <aside
        className={`fixed bottom-0 right-0 z-40 flex flex-col bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none transition-all duration-200 ease-out select-none overflow-x-hidden ${
          isCollapsed ? "lg:w-16" : "lg:w-64"
        } w-72 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0 pointer-events-auto"
            : "translate-x-full lg:translate-x-0 pointer-events-none lg:pointer-events-auto"
        }`}
        style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
      >
        {/* Top Live Site Pill (Exact match to AdminSidebar) */}
        <div className="p-2 pb-2 shrink-0">
          <a
            href="https://crossworldspain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center h-10 px-1 mx-auto rounded-lg bg-white dark:bg-[#282A2C] text-[#202124] dark:text-[#E8EAED] hover:bg-white/90 dark:hover:bg-[#303134] transition-colors border-0 shadow-none overflow-hidden select-none"
            title="crossworldspain.com"
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <div className="w-6 h-6 rounded-full bg-[#1A73E8] flex items-center justify-center shrink-0 shadow-sm">
                <Globe className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <div
              className={`flex-1 flex items-center justify-between min-w-0 pl-2 transition-all duration-200 ease-out overflow-hidden ${
                isCollapsedVisual
                  ? "max-w-0 opacity-0 pointer-events-none mr-0"
                  : "max-w-[180px] opacity-100 mr-1.5"
              }`}
            >
              <span className="text-xs font-semibold truncate font-gsc whitespace-nowrap">
                crossworldspain.com
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mr-1.5 opacity-60 group-hover:opacity-100" />
            </div>
          </a>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 py-1 overflow-y-auto overflow-x-hidden space-y-1">
          {/* Primary Global Search Item */}
          <div className="space-y-0.5">{NAV_GROUPS[0].items.map(renderSidebarItem)}</div>

          {NAV_GROUPS.slice(1).map((group) => {
            const isOpen = openSections[group.key] !== false;
            return (
              <div key={group.key} className="space-y-0.5">
                <div
                  className={`overflow-hidden transition-all duration-200 ease-out ${
                    isCollapsedVisual
                      ? "max-h-0 opacity-0 py-0 pointer-events-none"
                      : "max-h-9 opacity-100"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(group.key)}
                    className="w-full flex items-center justify-between px-3.5 pt-3 pb-1 text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer select-none"
                  >
                    <span className="whitespace-nowrap truncate font-semibold">
                      {group.groupLabel}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-0" : "rotate-90"
                      }`}
                    />
                  </button>
                </div>

                <div
                  className={`overflow-hidden transition-all duration-200 ease-out space-y-0.5 ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0 pointer-events-none"
                  }`}
                >
                  {group.items.map(renderSidebarItem)}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer Collapse Button + Regulated Trigger */}
        <div className="p-2 shrink-0 border-0 shadow-none space-y-1">
          {isExpandedVisual && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setRegulatedModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#282A2C] text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] transition-colors cursor-pointer lg:hidden"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>المهن المنظمة (36+1)</span>
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleCollapse}
            className="w-full hidden lg:flex items-center h-10 px-1 mx-auto rounded-lg text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer text-xs select-none overflow-hidden"
            title={isCollapsed ? "توسيع القائمة ([)" : "طي القائمة ([)"}
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  isCollapsed ? "rotate-180" : ""
                }`}
              />
            </div>
            <span
              className={`font-gsc font-medium whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
                isCollapsedVisual
                  ? "max-w-0 opacity-0 pointer-events-none mr-0"
                  : "max-w-[140px] opacity-100 mr-1.5"
              }`}
            >
              طي القائمة
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper (Exact padding below header & beside sidebar) */}
      <div
        className={`min-h-screen flex flex-col transition-all duration-200 ease-out ${
          isCollapsed ? "lg:pr-16" : "lg:pr-64"
        }`}
        style={{
          paddingTop: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 pb-24 lg:pb-8">
          <div className="mb-3 flex items-center justify-between lg:hidden">
            <h1 className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
              {activeNav.label}
            </h1>
            <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              <bdi dir="ltr">{DATA_METADATA.lastVerifiedAt}</bdi>
            </span>
          </div>
          <Outlet />
        </main>
      </div>

      {/* Native Feel Mobile Bottom Nav (Matching AdminMobileNav / TeamMobileNav) */}
      <nav
        aria-label="Data Center Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-0 shadow-none bg-[#F0F4F9]/95 dark:bg-[#131314]/95 backdrop-blur-md px-2 py-1.5 transition-colors"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {MOBILE_BOTTOM_TABS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, location.pathname);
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
            aria-label="المزيد من الأقسام"
          >
            <div className="flex items-center justify-center w-10 h-7 rounded-full">
              <Menu className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none truncate">
              المزيد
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

      <ConsultationDrawer
        open={consultationOpen}
        onClose={() => setConsultationOpen(false)}
        onInspectRecord={(recId) => {
          navigate(`/datacenter?record=${encodeURIComponent(recId)}`);
        }}
      />

      {regulatedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-3 sm:p-6 bg-black/55 backdrop-blur-xs"
          style={{
            paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))",
            paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))",
          }}
          onClick={() => setRegulatedModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#282A2C] border-0 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E8EAED] dark:border-[#3C4043] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  المهن المنظمة في إسبانيا (36 حالياً + إضافة Actuario/a في 2027)
                </h2>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  المرجع: RD 889/2022 (حتى 16/01/2027) و RD 1074/2026 (من 17/01/2027)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegulatedModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REGULATED_PROFESSIONS_36.map((grp) => (
                <div
                  key={grp.group}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2"
                >
                  <div className="text-xs font-bold text-[#1A73E8] dark:text-[#8AB4F8]">
                    {grp.group}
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
                className="p-3 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-xs text-[#B06000] dark:text-[#FDD663] space-y-1"
              >
                <div className="font-bold">تحديث RD 1074/2026 (ساري من {u.effectiveFrom}): {u.professionAr}</div>
                <div>{u.note}</div>
              </div>
            ))}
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
