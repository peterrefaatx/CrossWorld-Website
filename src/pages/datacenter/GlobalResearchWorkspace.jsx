import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  X,
  SlidersHorizontal,
  Bookmark,
  Clock,
  CheckCircle2,
  PlusCircle,
  Landmark,
  Building2,
  GraduationCap,
  Wrench,
  FileCheck2,
  ShieldAlert,
  Calendar,
  BookOpen,
  ChevronDown,
  ChevronLeft,
} from "lucide-react";
import { AdminCard, AdminButton } from "@/components/admin";
import {
  searchAndFilterRecords,
  groupSearchResults,
  findRecordById,
  SEARCH_INDEX,
} from "./searchIndex";
import { RecordDetailPanel, VerificationBadge } from "./RecordDetailPanel";
import { useDataCenterStore } from "./useDataCenterStore";

const CATEGORY_TABS = [
  { id: "all", label: "الكل" },
  { id: "universities", label: "الجامعات والتخصصات" },
  { id: "fp", label: "التكوين المهني" },
  { id: "equivalency", label: "المعادلات والتصديق" },
  { id: "admissions", label: "مواعيد القبول" },
];

const STARTER_RECORD_IDS = [
  "proc_rd1074_2026",
  "proc_rd889_2022",
  "proc_fp_lo_3_2022_visa",
  "deg_medicina",
  "deg_enfermeria",
  "fp_cyc_daw",
  "country_egipto",
  "country_argelia",
  "country_bangladesh",
  "country_marruecos",
];

const QUICK_SEARCH_EXAMPLES = [
  { label: "Medicina / طب", q: "Medicina" },
  { label: "Nursing / تمريض", q: "Nursing" },
  { label: "DAW", q: "DAW" },
  { label: "مصر / Egypt", q: "Egypt" },
  { label: "الجزائر (أبوستيل)", q: "الجزائر" },
  { label: "RD 1074/2026", q: "1074/2026" },
];

const INITIAL_FILTERS = {
  sector: "all",
  region: "all",
  regulated: "all",
  legalizationType: "all",
  level: "all",
  modality: "all",
  admissionStatus: "all",
  verificationStatus: "all",
};

function RecordTypeIcon({ type }) {
  const cls = "w-4 h-4 shrink-0";
  if (type === "public_university")
    return <Landmark className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "private_university")
    return <Building2 className={`${cls} text-[#1967D2] dark:text-[#C2E7FF]`} />;
  if (type === "degree")
    return <GraduationCap className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type.startsWith("fp") || type.includes("_fp"))
    return <Wrench className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "country")
    return <FileCheck2 className={`${cls} text-[#137333] dark:text-[#81C995]`} />;
  if (type === "profession") return <ShieldAlert className={`${cls} text-[#B06000] dark:text-[#FDD663]`} />;
  if (type === "admission_calendar")
    return <Calendar className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  return <BookOpen className={`${cls} text-[#5F6368] dark:text-[#9AA0A6]`} />;
}

export default function GlobalResearchWorkspace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [categoryGroup, setCategoryGroup] = useState(
    () => searchParams.get("cat") || "all"
  );
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(
    () => searchParams.get("record") || null
  );
  const [expandedGroups, setExpandedGroups] = useState({});
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileHistory, setMobileHistory] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listViewMode, setListViewMode] = useState("search"); // 'search' | 'saved' | 'recent'
  const inputRef = useRef(null);

  const {
    savedRecords,
    recentRecords,
    recentQueries,
    trackView,
    trackQuery,
    addToConsultation,
    isInConsultation,
    toggleSave,
    isSaved,
  } = useDataCenterStore();

  useEffect(() => {
    const onFocusSearch = () => {
      inputRef.current?.focus();
      inputRef.current?.select?.();
    };
    window.addEventListener("cw-focus-workspace-search", onFocusSearch);
    return () => window.removeEventListener("cw-focus-workspace-search", onFocusSearch);
  }, []);

  useEffect(() => {
    const qUrl = searchParams.get("q");
    const recUrl = searchParams.get("record");
    if (qUrl !== null && qUrl !== query) {
      setQuery(qUrl);
      setDebouncedQuery(qUrl);
    }
    if (recUrl) {
      if (recUrl !== selectedId) {
        setSelectedId(recUrl);
        trackView(recUrl);
      }
      if (window.innerWidth < 1024) {
        setMobileHistory([]);
        setMobileDetailOpen(true);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      if (query.trim().length >= 2) trackQuery(query.trim());
    }, 80);
    return () => clearTimeout(t);
  }, [query, trackQuery]);

  const uniqueRegions = useMemo(() => {
    const set = new Set(SEARCH_INDEX.map((r) => r.region).filter(Boolean));
    return Array.from(set).sort();
  }, []);

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v !== "all").length,
    [filters]
  );

  const starterRecords = useMemo(
    () => STARTER_RECORD_IDS.map((id) => findRecordById(id)).filter(Boolean),
    []
  );

  const rawResults = useMemo(() => {
    if (listViewMode === "saved") return savedRecords;
    if (listViewMode === "recent") return recentRecords;
    return searchAndFilterRecords({
      query: debouncedQuery,
      categoryGroup,
      filters,
    });
  }, [listViewMode, savedRecords, recentRecords, debouncedQuery, categoryGroup, filters]);

  const groupedResults = useMemo(() => groupSearchResults(rawResults), [rawResults]);
  const flatVisible = useMemo(
    () =>
      groupedResults.flatMap((g) =>
        expandedGroups[g.type] ? g.items : g.items.slice(0, 10)
      ),
    [groupedResults, expandedGroups]
  );

  const selectedRecord = useMemo(
    () => (selectedId ? findRecordById(selectedId) : null),
    [selectedId]
  );

  const handleOpenRecord = (recordId, pushHistory = false) => {
    if (pushHistory && window.innerWidth < 1024 && mobileDetailOpen && selectedId && selectedId !== recordId) {
      setMobileHistory((prev) => [...prev, selectedId]);
    } else if (!pushHistory) {
      setMobileHistory([]);
    }
    setSelectedId(recordId);
    trackView(recordId);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  };

  const handleMobileBack = () => {
    if (mobileHistory.length > 0) {
      const prevId = mobileHistory[mobileHistory.length - 1];
      setMobileHistory((prev) => prev.slice(0, -1));
      setSelectedId(prevId);
      return;
    }
    setMobileDetailOpen(false);
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const handleCategoryChange = (catId) => {
    setListViewMode("search");
    setCategoryGroup(catId);
    setFilters(INITIAL_FILTERS);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, flatVisible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && activeIndex >= 0 && flatVisible[activeIndex]) {
      e.preventDefault();
      handleOpenRecord(flatVisible[activeIndex].id);
    } else if (e.key === "Escape") {
      if (query) setQuery("");
      else setSelectedId(null);
    }
  };

  const showStarterList =
    listViewMode === "search" &&
    !debouncedQuery.trim() &&
    activeFilterCount === 0 &&
    categoryGroup === "all";

  return (
    <div className="space-y-4">
      {/* Primary Search Bar + Scope Switcher (Exact /islamworld & /tasks Styling) */}
      <AdminCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setListViewMode("search");
                setQuery(e.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder="ابحث مباشرة (عربي / إسباني / إنجليزي): تمريض، Medicina، DAW، مصر، الجزائر، RD 1074/2026..."
              className="w-full h-11 pr-11 pl-14 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-sm text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] border-0 focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 transition-all"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSearchParams({});
                  inputRef.current?.focus();
                }}
                aria-label="مسح البحث"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-white/75 dark:bg-[#202124] text-[10px] font-mono text-[#5F6368] dark:text-[#9AA0A6]">
                /
              </kbd>
            )}
          </div>

          <AdminButton
            variant={filtersOpen || activeFilterCount > 0 ? "primary" : "secondary"}
            size="lg"
            icon={SlidersHorizontal}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <span>تصفية</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/25 tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </AdminButton>
        </div>

        {/* Clean Scope Pills — Single-Row Swipeable on Mobile */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#F1F3F4] dark:bg-[#202124] p-1 rounded-full overflow-x-auto flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORY_TABS.map((tab) => {
              const active = listViewMode === "search" && categoryGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[#1A73E8] text-white"
                      : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-xs overflow-x-auto flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
            <button
              type="button"
              onClick={() => setListViewMode((m) => (m === "saved" ? "search" : "saved"))}
              className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 font-medium cursor-pointer transition-colors ${
                listViewMode === "saved"
                  ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]"
                  : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>المحفوظات ({savedRecords.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setListViewMode((m) => (m === "recent" ? "search" : "recent"))}
              className={`px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 font-medium cursor-pointer transition-colors ${
                listViewMode === "recent"
                  ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF]"
                  : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>الأخيرة ({recentRecords.length})</span>
            </button>
          </div>
        </div>

        {/* Contextual Filters */}
        {filtersOpen && (
          <div className="pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            {(categoryGroup === "all" ||
              categoryGroup === "universities" ||
              categoryGroup === "fp") && (
              <select
                value={filters.sector}
                onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
                className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              >
                <option value="all">القطاع: الكل (حكومي + خاص)</option>
                <option value="public">حكومي فقط</option>
                <option value="private">خاص فقط</option>
              </select>
            )}

            <select
              value={filters.region}
              onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
              className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
            >
              <option value="all">المنطقة / الإقليم: الكل</option>
              {uniqueRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>

            {(categoryGroup === "all" ||
              categoryGroup === "universities" ||
              categoryGroup === "fp") && (
              <select
                value={filters.regulated}
                onChange={(e) => setFilters((f) => ({ ...f, regulated: e.target.value }))}
                className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              >
                <option value="all">التنظيم المهني: الكل</option>
                <option value="regulated">تخصصات منظمة فقط</option>
                <option value="unregulated">غير منظمة فقط</option>
              </select>
            )}

            {(categoryGroup === "equivalency" || categoryGroup === "all") && (
              <select
                value={filters.legalizationType}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, legalizationType: e.target.value }))
                }
                className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              >
                <option value="all">مسار التصديق: الكل</option>
                <option value="apostille">أبوستيل لاهاي</option>
                <option value="diplomatic">تصديق دبلوماسي</option>
                <option value="eu_exempt">إعفاء الاتحاد الأوروبي</option>
              </select>
            )}

            {categoryGroup === "fp" && (
              <select
                value={filters.level}
                onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))}
                className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
              >
                <option value="all">المستوى: Medio + Superior</option>
                <option value="medio">Grado Medio</option>
                <option value="superior">Grado Superior</option>
              </select>
            )}

            <select
              value={filters.verificationStatus}
              onChange={(e) =>
                setFilters((f) => ({ ...f, verificationStatus: e.target.value }))
              }
              className="h-9 px-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] border border-[#DADCE0] dark:border-[#3C4043] text-[#202124] dark:text-[#E8EAED]"
            >
              <option value="all">حالة التحقق: الكل</option>
              <option value="verified">موثق رسمياً فقط</option>
              <option value="partially_verified">موثق جزئياً</option>
            </select>

            {activeFilterCount > 0 && (
              <AdminButton variant="danger" size="sm" onClick={resetFilters}>
                مسح الفلاتر ({activeFilterCount})
              </AdminButton>
            )}
          </div>
        )}
      </AdminCard>

      {/* Mobile Quick Starter Strip (< lg only, surfaced cleanly above starter list) */}
      {showStarterList && (
        <div className="lg:hidden space-y-2.5">
          <button
            type="button"
            onClick={() => handleOpenRecord("proc_rd1074_2026")}
            className="w-full text-right p-3 rounded-2xl bg-[#FEF7E0] dark:bg-[#3F2E12] flex items-center justify-between gap-2.5 cursor-pointer"
          >
            <div className="text-xs space-y-0.5 min-w-0">
              <div className="font-bold text-[#B06000] dark:text-[#FDD663] truncate">
                تحديث حاسم: Real Decreto 1074/2026 (يناير 2027)
              </div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#E8EAED] truncate">
                يستبدل RD 889/2022 وينشئ ONR-NARIC ويضيف Actuario/a
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 shrink-0 text-[#B06000] dark:text-[#FDD663]" />
          </button>

          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_SEARCH_EXAMPLES.map((p) => (
              <button
                key={`mob-${p.q}`}
                type="button"
                onClick={() => setQuery(p.q)}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-[#282A2C] text-xs font-medium text-[#202124] dark:text-[#E8EAED] whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fixed Zero-Jump Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Results Column */}
        <div className="lg:col-span-5 space-y-3">
          {showStarterList ? (
            <AdminCard>
              <div className="px-4 py-3 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between">
                <span className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">
                  السجلات المرجعية السريعة
                </span>
                <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                  {SEARCH_INDEX.length} سجل مفهرس
                </span>
              </div>
              <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                {starterRecords.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenRecord(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-4 py-3 text-right transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div className="mt-0.5">
                          <RecordTypeIcon type={item.type} />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                              {item.titleAr}
                            </span>
                            {item.titleEs && item.titleEs !== item.titleAr && (
                              <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                                <bdi dir="ltr">{item.titleEs}</bdi>
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            {item.categoryLabel}
                          </div>
                        </div>
                      </div>
                      <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </AdminCard>
          ) : groupedResults.length === 0 ? (
            <AdminCard className="p-8 text-center space-y-2">
              <div className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
                {listViewMode === "saved"
                  ? "لا توجد سجلات محفوظة بعد"
                  : listViewMode === "recent"
                  ? "لم تفتح أي سجلات في هذه الجلسة بعد"
                  : "لم يتم العثور على نتائج مطابقة"}
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                {listViewMode === "search"
                  ? "جرّب البحث باسم التخصص أو الدولة بالإنجليزية أو الإسبانية أو العربية."
                  : "افتح أي سجل واختر حفظ من قائمة الإجراءات ليظهر هنا."}
              </p>
              {activeFilterCount > 0 && (
                <div className="pt-2">
                  <AdminButton variant="primary" size="sm" onClick={resetFilters}>
                    إعادة ضبط الفلاتر
                  </AdminButton>
                </div>
              )}
            </AdminCard>
          ) : (
            <div className="space-y-3">
              <div className="px-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                {listViewMode === "saved"
                  ? `السجلات المحفوظة (${rawResults.length})`
                  : listViewMode === "recent"
                  ? `السجلات المفتوحة مؤخراً (${rawResults.length})`
                  : `النتائج المطابقة: ${rawResults.length} سجل`}
              </div>

              {groupedResults.map((group) => {
                const isExpanded = Boolean(expandedGroups[group.type]);
                const itemsToShow = isExpanded ? group.items : group.items.slice(0, 10);
                return (
                  <AdminCard key={group.type}>
                    <div className="px-4 py-2.5 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">
                        {group.label} ({group.items.length})
                      </span>
                    </div>

                    <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                      {itemsToShow.map((item) => {
                        const isSelected = selectedId === item.id;
                        const flatPos = flatVisible.findIndex((x) => x.id === item.id);
                        const isKeyboardFocused = flatPos === activeIndex;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 px-4 py-3 transition-colors ${
                              isSelected
                                ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                                : isKeyboardFocused
                                ? "bg-[#E1E8F5]/60 dark:bg-[#303134]"
                                : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenRecord(item.id)}
                              className="flex-1 min-w-0 flex items-start gap-2.5 text-right cursor-pointer"
                            >
                              <div className="mt-0.5">
                                <RecordTypeIcon type={item.type} />
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                                    {item.titleAr}
                                  </span>
                                  {item.titleEs && item.titleEs !== item.titleAr && (
                                    <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                      <bdi dir="ltr">{item.titleEs}</bdi>
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                  {item.location && <span>{item.location}</span>}
                                  <span>· {item.description}</span>
                                  <VerificationBadge status={item.verificationStatus} />
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleSave(item.id)}
                                title={isSaved(item.id) ? "إزالة من المحفوظات" : "حفظ السجل"}
                                className={`p-1.5 rounded-full cursor-pointer ${
                                  isSaved(item.id)
                                    ? "text-[#1A73E8] dark:text-[#8AB4F8]"
                                    : "text-[#5F6368] dark:text-[#9AA0A6] hover:bg-black/5 dark:hover:bg-white/10"
                                }`}
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => addToConsultation(item.id)}
                                title="أضف للاستشارة"
                                className={`p-1.5 rounded-full cursor-pointer ${
                                  isInConsultation(item.id)
                                    ? "text-[#137333] dark:text-[#81C995]"
                                    : "text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8] hover:bg-black/5 dark:hover:bg-white/10"
                                }`}
                              >
                                {isInConsultation(item.id) ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <PlusCircle className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {group.items.length > 10 && !isExpanded && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedGroups((prev) => ({ ...prev, [group.type]: true }))
                        }
                        className="w-full py-2.5 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] bg-[#F8F9FA] dark:bg-[#202124] hover:bg-[#E1E8F5]/50 dark:hover:bg-[#303134] cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>عرض جميع النتائج ({group.items.length})</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Desktop Inspector */}
        <div className="hidden lg:block lg:col-span-7 sticky top-20">
          {selectedRecord ? (
            <RecordDetailPanel
              record={selectedRecord}
              onClose={() => setSelectedId(null)}
              onSelectRecordId={handleOpenRecord}
            />
          ) : (
            <AdminCard className="p-5 space-y-5">
              {/* Calm Legal Update Strip */}
              <button
                type="button"
                onClick={() => handleOpenRecord("proc_rd1074_2026")}
                className="w-full text-right p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] flex items-center justify-between gap-3 cursor-pointer hover:opacity-95"
              >
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-[#B06000] dark:text-[#FDD663]">
                    تحديث تشريعي حاسم: Real Decreto 1074/2026 (نُشر 28 نوفمبر 2026)
                  </div>
                  <div className="text-[#5F6368] dark:text-[#E8EAED]">
                    يدخل حيز التنفيذ 17 يناير 2027 (يستبدل RD 889/2022 وينشئ ONR-NARIC ويضيف Actuario/a).
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 shrink-0 text-[#B06000] dark:text-[#FDD663]" />
              </button>

              {/* Quick Examples */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">
                  جرّب البحث بأي لغة (عربي / إسباني / إنجليزي):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SEARCH_EXAMPLES.map((p) => (
                    <button
                      key={p.q}
                      type="button"
                      onClick={() => setQuery(p.q)}
                      className="px-3 py-1.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] hover:bg-[#D3E3FD] dark:hover:bg-[#004A77] text-xs font-medium text-[#202124] dark:text-[#E8EAED] cursor-pointer transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {recentQueries.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                    آخر عمليات البحث:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentQueries.map((rq) => (
                      <button
                        key={rq}
                        type="button"
                        onClick={() => setQuery(rq)}
                        className="px-3 py-1 rounded-full bg-[#F8F9FA] dark:bg-[#202124] text-xs text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] cursor-pointer"
                      >
                        {rq}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recentRecords.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                    السجلات التي راجعتها مؤخراً:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {recentRecords.slice(0, 6).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleOpenRecord(r.id)}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] text-right cursor-pointer transition-colors"
                      >
                        <RecordTypeIcon type={r.type} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate text-[#202124] dark:text-[#E8EAED]">
                            {r.titleAr}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            {r.categoryLabel}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="pt-2 border-t border-[#E8EAED] dark:border-[#3C4043] text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  اختر أي سجل من القائمة اليمنى لمعاينة التفاصيل الكاملة، روابط التحقق الرسمية، ونسخ الملخص أو تصدير PDF للعميل مباشرة.
                </div>
              )}
            </AdminCard>
          )}
        </div>
      </div>

      {/* Mobile Fullscreen Detail Overlay */}
      {mobileDetailOpen && selectedRecord && (
        <div className="lg:hidden">
          <RecordDetailPanel
            record={selectedRecord}
            isMobileOverlay
            backLabel={mobileHistory.length > 0 ? "رجوع للسابق" : "رجوع"}
            onClose={handleMobileBack}
            onSelectRecordId={(id) => handleOpenRecord(id, true)}
          />
        </div>
      )}
    </div>
  );
}
