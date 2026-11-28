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
  CheckCircle2,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { AdminButton } from "@/components/admin";
import { DataCenterCommandModal } from "./DataCenterCommandModal";
import { REGULATED_PROFESSIONS_36, DATA_METADATA } from "@/data/datacenter/universitiesData";

const NAV_GROUPS = [
  {
    groupLabel: "الدراسة الجامعية",
    items: [
      {
        key: "public-universities",
        label: "جامعات حكومية",
        shortLabel: "حكومي",
        path: "/datacenter/public-universities",
        icon: Landmark,
        badge: "50",
      },
      {
        key: "private-universities",
        label: "جامعات خاصة",
        shortLabel: "خاص",
        path: "/datacenter/private-universities",
        icon: Building2,
        badge: "42",
      },
    ],
  },
  {
    groupLabel: "التكوين المهني (FP)",
    items: [
      {
        key: "public-fp",
        label: "تكوين مهني حكومي",
        shortLabel: "مهني حكومي",
        path: "/datacenter/public-fp",
        icon: Wrench,
        badge: "26",
      },
      {
        key: "private-fp",
        label: "تكوين مهني خاص",
        shortLabel: "مهني خاص",
        path: "/datacenter/private-fp",
        icon: Briefcase,
        badge: "8+",
      },
    ],
  },
  {
    groupLabel: "المعادلة والأوراق",
    items: [
      {
        key: "equivalency",
        label: "معادلة الشهادات",
        shortLabel: "المعادلات",
        path: "/datacenter/equivalency",
        icon: FileCheck2,
        badge: "50+",
      },
    ],
  },
];

const FLAT_NAV = NAV_GROUPS.flatMap((g) => g.items);

function DataCenterShell() {
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [regulatedModalOpen, setRegulatedModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // Enforce noindex, no-GA4, RTL Arabic, and Data Center PWA Manifest
  useEffect(() => {
    window["ga-disable-G-4J9QP61N4W"] = true;
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
    document.documentElement.setAttribute("data-app", "team");
    document.title = "CrossWorld Data Center | مركز بيانات الدراسة في إسبانيا 2026";

    // Noindex meta tag
    let robotsMeta = document.querySelector('meta[name="robots"]');
    const prevRobots = robotsMeta ? robotsMeta.getAttribute("content") : null;
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.setAttribute("name", "robots");
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute("content", "noindex, nofollow, noarchive, nosnippet");

    // Manifest & Apple Touch Icon for standalone PWA
    const manifest = document.querySelector('link[rel="manifest"]');
    const prevManifest = manifest ? manifest.getAttribute("href") : null;
    if (manifest) manifest.setAttribute("href", "/datacenter.webmanifest?v=1");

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

  // Global keyboard shortcut: '/' or Cmd/Ctrl + K opens fast command search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable);
      if (!isInput && e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } catch {}
  };

  const activeNav = useMemo(
    () =>
      FLAT_NAV.find((item) => location.pathname.startsWith(item.path)) ||
      FLAT_NAV[0],
    [location.pathname]
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex bg-[#F0F4F9] dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] font-gsc transition-colors"
    >
      {/* Desktop Sidebar (matches /team & /islamworld) */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#F8F9FA] dark:bg-[#1A1B1E] border-l border-[#DADCE0] dark:border-[#3C4043] sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center gap-3 border-b border-[#DADCE0] dark:border-[#3C4043]">
          <div className="w-9 h-9 rounded-xl bg-[#1A73E8] text-white flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-[#202124] dark:text-[#E8EAED] truncate">
              CrossWorld Data
            </div>
            <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#1E8E3E] dark:text-[#81C995]" />
              <span>مرجع <bdi dir="ltr">2026–2027</bdi> الموثّق</span>
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupLabel} className="space-y-1.5">
              <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6]">
                {group.groupLabel}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.key}
                      to={item.path}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                        active
                          ? "bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8] font-semibold"
                          : "text-[#3C4043] dark:text-[#BDC1C6] hover:bg-[#E8EAED]/70 dark:hover:bg-[#303134]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                          active
                            ? "bg-[#1A73E8]/15 text-[#1967D2] dark:text-[#8AB4F8]"
                            : "bg-[#E8EAED] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
                        }`}
                      >
                        <bdi dir="ltr">{item.badge}</bdi>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quick Reference Box */}
          <div className="pt-2 border-t border-[#DADCE0] dark:border-[#3C4043] space-y-2">
            <button
              type="button"
              onClick={() => setRegulatedModalOpen(true)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium bg-white dark:bg-[#282A2C] hover:bg-[#E8F0FE]/60 dark:hover:bg-[#303134] text-[#202124] dark:text-[#E8EAED] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#F29900]" />
                <span>قائمة الـ <bdi dir="ltr">36</bdi> مهنة منظمة</span>
              </span>
              <span className="text-[10px] text-[#1A73E8] dark:text-[#8AB4F8]">عرض</span>
            </button>

            <div className="px-3 py-2 rounded-xl bg-white/70 dark:bg-[#282A2C]/70 text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-1">
              <div className="font-semibold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>المصادر الرسمية</span>
              </div>
              <div>RUCT · UNEDasiss · TodoFP · ANECA · BOE</div>
              <div className="text-[10px]">آخر تحديث: <bdi dir="ltr">{DATA_METADATA.lastVerifiedAt}</bdi></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 bg-[#F0F4F9]/95 dark:bg-[#202124]/95 backdrop-blur-md border-b border-[#DADCE0] dark:border-[#3C4043]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-[#E8EAED] dark:hover:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
              aria-label="القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#202124] dark:text-[#E8EAED] truncate">
                {activeNav.label}
              </h1>
              <p className="hidden sm:block text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                مركز البيانات السريع للاستشارات — محدث للعام <bdi dir="ltr">2026–2027</bdi>
              </p>
            </div>
          </div>

          {/* Instant Global Command Search Trigger */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="flex-1 max-w-md h-10 px-3.5 rounded-full bg-white dark:bg-[#282A2C] hover:bg-[#F8F9FA] dark:hover:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] flex items-center justify-between gap-2 text-xs text-[#5F6368] dark:text-[#9AA0A6] transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
              <span className="truncate">ابحث عن تخصص، جامعة، تكوين مهني، أو دولة...</span>
            </span>
            <kbd className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-[#F1F3F4] dark:bg-[#303134] text-[10px] font-mono text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
              /
            </kbd>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] text-[11px] font-semibold">
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">أوفلاين</span>
              </span>
            )}

            {installPrompt && !isStandalone && (
              <AdminButton
                variant="primary"
                size="sm"
                icon={Download}
                onClick={handleInstallClick}
              >
                <span className="hidden sm:inline">تثبيت التطبيق</span>
                <span className="sm:hidden">تثبيت</span>
              </AdminButton>
            )}

            <AdminButton
              variant="ghost"
              size="icon"
              onClick={() => setRegulatedModalOpen(true)}
              className="lg:hidden"
              title="قائمة المهن المنظمة"
            >
              <ShieldCheck className="w-4 h-4 text-[#F29900]" />
            </AdminButton>

            <AdminButton
              variant="secondary"
              size="icon"
              onClick={() => setAdminTheme(isDark ? "zinc" : "dark")}
              title={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </AdminButton>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 px-3 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#F8F9FA] dark:bg-[#1A1B1E] h-full p-4 flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#DADCE0] dark:border-[#3C4043]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#1A73E8] text-white flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm">CrossWorld Data</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#E8EAED] dark:hover:bg-[#303134]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {NAV_GROUPS.map((group) => (
                <div key={group.groupLabel} className="space-y-1.5">
                  <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                    {group.groupLabel}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = location.pathname.startsWith(item.path);
                    return (
                      <Link
                        key={item.key}
                        to={item.path}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm ${
                          active
                            ? "bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8] font-semibold"
                            : "text-[#3C4043] dark:text-[#BDC1C6]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </span>
                        <span className="text-xs opacity-75">
                          <bdi dir="ltr">{item.badge}</bdi>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#DADCE0] dark:border-[#3C4043] space-y-2 text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              <AdminButton
                variant="outline"
                size="sm"
                icon={ShieldCheck}
                className="w-full"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setRegulatedModalOpen(true);
                }}
              >
                قائمة الـ 36 مهنة منظمة
              </AdminButton>
              <div className="text-center text-[11px]">
                محرك بيانات 2026–2027 (بدون فهرسة / بدون تتبع)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (5 Tabs matching TeamMobileNav) */}
      <nav
        aria-label="Data Center Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#F0F4F9]/95 dark:bg-[#131314]/95 backdrop-blur-md border-t border-[#DADCE0] dark:border-[#3C4043] px-1 py-1.5"
        style={{ paddingBottom: "max(0.4rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-around max-w-xl mx-auto">
          {FLAT_NAV.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.key}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 py-1 px-0.5 rounded-xl min-h-[46px] transition-colors ${
                  active
                    ? "text-[#1A73E8] dark:text-[#8AB4F8] font-semibold"
                    : "text-[#5F6368] dark:text-[#9AA0A6]"
                }`}
              >
                <div
                  className={`px-2.5 py-0.5 rounded-full mb-0.5 ${
                    active ? "bg-[#E8F0FE] dark:bg-[#1A73E8]/20" : ""
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] leading-tight text-center truncate max-w-[66px]">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Global Command Search Modal */}
      <DataCenterCommandModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={(path) => {
          setCommandOpen(false);
          navigate(path);
        }}
      />

      {/* Regulated Professions Quick Reference Modal */}
      {regulatedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#DADCE0] dark:border-[#3C4043] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  القائمة الرسمية للمهن المنظمة في إسبانيا (<bdi dir="ltr">36</bdi> مهنة)
                </h2>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  المرجع: وزارة الجامعات و ANECA و Real Decreto 889/2022
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegulatedModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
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
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#F29900] shrink-0" />
                        <span>{prof}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12]/60 text-xs text-[#B06000] dark:text-[#FDD663]">
              <strong>ملاحظة حاسمة للعميل:</strong> المهن غير المدرجة هنا (مثل البرمجة، إدارة الأعمال، التسويق، الذكاء الاصطناعي، الاقتصاد، السياحة) هي <strong>تخصصات غير منظمة</strong> ولا تحتاج *Homologación* مهنية لمزاولتها في السوق الإسباني.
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
      <DataCenterShell />
    </AdminThemeProvider>
  );
}
