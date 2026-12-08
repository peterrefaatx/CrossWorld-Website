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
  ChevronRight,
} from "lucide-react";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import {
  searchAndFilterRecords,
  groupSearchResults,
  findRecordById,
  SEARCH_INDEX,
} from "./searchIndex";
import { RecordDetailPanel, VerificationBadge } from "./RecordDetailPanel";
import { useDataCenterStore } from "./useDataCenterStore";
import {
  CATEGORY_LABELS_EN,
  getRecordDisplayTitle,
  getRecordLocationLabel,
  getRecordDescriptionLabel,
} from "./dcI18n";

const getCategoryTabs = (isEn) => [
  { id: "all", label: isEn ? "All" : "الكل" },
  { id: "universities", label: isEn ? "Universities" : "الجامعات" },
  { id: "fp", label: isEn ? "Vocational Training" : "التكوين المهني" },
  { id: "equivalency", label: isEn ? "Equivalency" : "المعادلات" },
  { id: "admissions", label: isEn ? "Admissions" : "مواعيد القبول" },
];

const STARTER_RECORD_IDS = [
  "deg_medicina",
  "deg_enfermeria",
  "fp_cyc_daw",
  "country_egipto",
  "country_argelia",
  "country_bangladesh",
  "country_marruecos",
];

const QUICK_SEARCH_EXAMPLES = [
  { label: "Medicina / Medicine", labelAr: "Medicina / طب", q: "Medicina" },
  { label: "Nursing / Enfermería", labelAr: "Nursing / تمريض", q: "Nursing" },
  { label: "DAW", labelAr: "DAW", q: "DAW" },
  { label: "Egypt", labelAr: "مصر / Egypt", q: "Egypt" },
  { label: "Algeria (Apostille)", labelAr: "الجزائر (أبوستيل)", q: "الجزائر" },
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
    lang,
    isEn,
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
  const categoryTabs = useMemo(() => getCategoryTabs(isEn), [isEn]);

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
    const viewUrl = searchParams.get("view");
    const catUrl = searchParams.get("cat");
    if (catUrl) {
      setCategoryGroup(catUrl);
    }
    if (qUrl !== null && qUrl !== query) {
      setQuery(qUrl);
      setDebouncedQuery(qUrl);
    }
    if (viewUrl === "saved" || viewUrl === "recent") {
      setListViewMode(viewUrl);
    } else if (!recUrl) {
      setListViewMode("search");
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

  const detailColRef = useRef(null);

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
    } else if (detailColRef.current && detailColRef.current.getBoundingClientRect().top < 72) {
      detailColRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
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
            <Search
              className={`w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute ${
                isEn ? "left-4" : "right-4"
              } top-1/2 -translate-y-1/2 pointer-events-none`}
            />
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
              placeholder={
                isEn
                  ? "Search universities, FP, degrees, or countries..."
                  : "ابحث عن جامعة، تخصص، تكوين مهني، أو دولة..."
              }
              className={`w-full h-11 ${
                isEn ? "pl-11 pr-14" : "pr-11 pl-14"
              } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-sm text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] border-0 focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 transition-all`}
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSearchParams({});
                  inputRef.current?.focus();
                }}
                aria-label={isEn ? "Clear search" : "مسح البحث"}
                className={`absolute ${
                  isEn ? "right-3.5" : "left-3.5"
                } top-1/2 -translate-y-1/2 after:content-[''] after:absolute after:-inset-2 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer touch-manipulation`}
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd
                className={`hidden sm:inline-flex absolute ${
                  isEn ? "right-4" : "left-4"
                } top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full bg-white/75 dark:bg-[#202124] text-[10px] font-mono text-[#5F6368] dark:text-[#9AA0A6]`}
              >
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
            <span>{isEn ? "Filter" : "تصفية"}</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/25 tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </AdminButton>
        </div>

        {/* Clean Scope Pills — Single-Row Swipeable on Mobile */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#F1F3F4] dark:bg-[#202124] p-1 rounded-full overflow-x-auto overscroll-x-contain flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryTabs.map((tab) => {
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

          <div className="flex items-center gap-1.5 text-xs overflow-x-auto overscroll-x-contain pe-2 flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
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
              <span>{isEn ? `Saved (${savedRecords.length})` : `المحفوظات (${savedRecords.length})`}</span>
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
              <span>{isEn ? `Recent (${recentRecords.length})` : `الأخيرة (${recentRecords.length})`}</span>
            </button>
          </div>
        </div>

        {/* Contextual Filters */}
        {filtersOpen && (
          <div className="pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
            {(categoryGroup === "all" ||
              categoryGroup === "universities" ||
              categoryGroup === "fp") && (
              <AdminSelect
                inModal
                value={filters.sector}
                onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
                options={[
                  { value: "all", label: isEn ? "Sector: All (Public + Private)" : "القطاع: الكل (حكومي + خاص)" },
                  { value: "public", label: isEn ? "Public only" : "حكومي فقط" },
                  { value: "private", label: isEn ? "Private only" : "خاص فقط" },
                ]}
              />
            )}

            <AdminSelect
              inModal
              value={filters.region}
              onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
              options={[
                { value: "all", label: isEn ? "Region: All" : "المنطقة / الإقليم: الكل" },
                ...uniqueRegions.map((reg) => ({ value: reg, label: reg })),
              ]}
            />

            {(categoryGroup === "all" ||
              categoryGroup === "universities" ||
              categoryGroup === "fp") && (
              <AdminSelect
                inModal
                value={filters.regulated}
                onChange={(e) => setFilters((f) => ({ ...f, regulated: e.target.value }))}
                options={[
                  { value: "all", label: isEn ? "Profession Regulation: All" : "التنظيم المهني: الكل" },
                  { value: "regulated", label: isEn ? "Regulated only" : "تخصصات منظمة فقط" },
                  { value: "unregulated", label: isEn ? "Unregulated only" : "غير منظمة فقط" },
                ]}
              />
            )}

            {(categoryGroup === "equivalency" || categoryGroup === "all") && (
              <AdminSelect
                inModal
                value={filters.legalizationType}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, legalizationType: e.target.value }))
                }
                options={[
                  { value: "all", label: isEn ? "Legalization Route: All" : "مسار التصديق: الكل" },
                  { value: "apostille", label: isEn ? "Hague Apostille" : "أبوستيل لاهاي" },
                  { value: "diplomatic", label: isEn ? "Diplomatic Legalization" : "تصديق دبلوماسي" },
                  { value: "eu_exempt", label: isEn ? "EU Exempt" : "إعفاء الاتحاد الأوروبي" },
                ]}
              />
            )}

            {(categoryGroup === "fp" || categoryGroup === "universities" || categoryGroup === "all") && (
              <AdminSelect
                inModal
                value={filters.level}
                onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))}
                options={[
                  { value: "all", label: isEn ? "Academic Level: All" : "المستوى الدراسي: الكل" },
                  { value: "grado", label: isEn ? "Bachelor's (Grado)" : "Grado (بكالوريوس)" },
                  { value: "master", label: isEn ? "Master's (Máster)" : "Máster (ماجستير)" },
                  { value: "superior", label: "FP Grado Superior" },
                ]}
              />
            )}

            {(categoryGroup === "fp" || categoryGroup === "universities" || categoryGroup === "all") && (
              <AdminSelect
                inModal
                value={filters.modality}
                onChange={(e) => setFilters((f) => ({ ...f, modality: e.target.value }))}
                options={[
                  { value: "all", label: isEn ? "Study Modality: All" : "نظام الدراسة: الكل" },
                  { value: "presencial", label: isEn ? "On-campus (Presencial)" : "حضوري (Presencial)" },
                  { value: "online", label: isEn ? "Online / Distance" : "عن بُعد / أونلاين (Online)" },
                  { value: "dual", label: isEn ? "Dual Vocational (Dual)" : "مزدوج (Dual)" },
                ]}
              />
            )}

            {(categoryGroup === "admissions" || categoryGroup === "universities" || categoryGroup === "fp" || categoryGroup === "all") && (
              <AdminSelect
                inModal
                value={filters.admissionStatus}
                onChange={(e) => setFilters((f) => ({ ...f, admissionStatus: e.target.value }))}
                options={[
                  { value: "all", label: isEn ? "Admission Status: All" : "حالة القبول: الكل" },
                  { value: "awaiting_publication", label: isEn ? "Awaiting Official Publication" : "بانتظار النشر الرسمي" },
                  { value: "upcoming", label: isEn ? "Upcoming / Opening" : "قادم / قيد الفتح" },
                  { value: "open", label: isEn ? "Rolling Admission (Private)" : "قبول مستمر (مؤسسات خاصة)" },
                ]}
              />
            )}

            <AdminSelect
              inModal
              value={filters.verificationStatus}
              onChange={(e) =>
                setFilters((f) => ({ ...f, verificationStatus: e.target.value }))
              }
              options={[
                { value: "all", label: isEn ? "Verification Status: All" : "حالة التحقق: الكل" },
                { value: "verified", label: isEn ? "Verified" : "موثق رسمياً" },
                { value: "partially_verified", label: isEn ? "Partially Verified" : "موثق جزئياً" },
                { value: "awaiting_publication", label: isEn ? "Awaiting Official Publication" : "بانتظار النشر الرسمي" },
                { value: "unverified", label: isEn ? "Unverified" : "غير موثق" },
                { value: "outdated", label: isEn ? "Outdated / Expired" : "مرجع قديم / منتهٍ" },
                { value: "conflicting", label: isEn ? "Conflicting Info" : "تضارب معلومات" },
                { value: "archived", label: isEn ? "Archived" : "مؤرشف" },
              ]}
            />

            {activeFilterCount > 0 && (
              <AdminButton variant="danger" size="sm" onClick={resetFilters}>
                {isEn ? `Clear Filters (${activeFilterCount})` : `مسح الفلاتر (${activeFilterCount})`}
              </AdminButton>
            )}
          </div>
        )}
      </AdminCard>

      {/* Mobile Quick Starter Strip (< lg only, surfaced cleanly above starter list) */}
      {showStarterList && (
        <div className="lg:hidden space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pe-2 flex-nowrap pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_SEARCH_EXAMPLES.map((p) => (
              <button
                key={`mob-${p.q}`}
                type="button"
                onClick={() => setQuery(p.q)}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-[#282A2C] text-xs font-medium text-[#202124] dark:text-[#E8EAED] whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              >
                {isEn ? p.label : p.labelAr}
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
              <div className="px-4 py-2.5 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                  {isEn ? "Quick Reference" : "الوصول السريع"}
                </span>
              </div>
              <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                {starterRecords.map((item) => {
                  const isSelected = selectedId === item.id;
                  const displayTitle = getRecordDisplayTitle(item, lang);
                  const categoryLabel = isEn
                    ? CATEGORY_LABELS_EN[item.type] || item.categoryLabel
                    : item.categoryLabel;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenRecord(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-4 py-3 ${
                        isEn ? "text-left" : "text-right"
                      } transition-colors cursor-pointer ${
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
                              {displayTitle}
                            </span>
                            {item.titleEs && item.titleEs !== displayTitle && (
                              <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                                <bdi dir="ltr">{item.titleEs}</bdi>
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            {categoryLabel}
                          </div>
                        </div>
                      </div>
                      {isEn ? (
                        <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                      ) : (
                        <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </AdminCard>
          ) : listViewMode === "recent" && groupedResults.length === 0 && recentQueries.length === 0 ? (
            <AdminCard className="p-6 text-center space-y-2.5">
              <div className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                {isEn ? "No recent searches." : "لا توجد عمليات بحث حديثة."}
              </div>
            </AdminCard>
          ) : listViewMode === "recent" ? (
            <div className="space-y-3">
              {recentQueries.length > 0 && (
                <AdminCard className="p-4 space-y-2">
                  <div className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                    {isEn ? "Recent Searches" : "عمليات البحث الأخيرة"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentQueries.map((rq) => (
                      <button
                        key={rq}
                        type="button"
                        onClick={() => {
                          setListViewMode("search");
                          setQuery(rq);
                          setSearchParams({ q: rq });
                        }}
                        className="px-3 py-1 rounded-full bg-[#F1F3F4] dark:bg-[#303134] hover:bg-[#D3E3FD] dark:hover:bg-[#004A77] text-xs text-[#202124] dark:text-[#E8EAED] cursor-pointer transition-colors"
                      >
                        {rq}
                      </button>
                    ))}
                  </div>
                </AdminCard>
              )}
              {groupedResults.length > 0 && (
                <AdminCard>
                  <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                    {isEn ? "Recently Inspected" : "السجلات المفتوحة مؤخراً"}
                  </div>
                  <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                    {recentRecords.slice(0, 12).map((item) => {
                      const isSelected = selectedId === item.id;
                      const displayTitle = getRecordDisplayTitle(item, lang);
                      const locLabel = getRecordLocationLabel(item, lang);
                      return (
                        <button
                          key={`rec-${item.id}`}
                          type="button"
                          onClick={() => handleOpenRecord(item.id)}
                          className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 ${
                            isEn ? "text-left" : "text-right"
                          } transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                              : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <RecordTypeIcon type={item.type} />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                                {displayTitle}
                              </div>
                              {locLabel && (
                                <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                                  {locLabel}
                                </div>
                              )}
                            </div>
                          </div>
                          {isEn ? (
                            <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                          ) : (
                            <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </AdminCard>
              )}
            </div>
          ) : groupedResults.length === 0 ? (
            <AdminCard className="p-6 text-center space-y-2.5">
              <div className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                {listViewMode === "saved"
                  ? isEn
                    ? "No saved records."
                    : "لا توجد سجلات محفوظة."
                  : listViewMode === "recent"
                  ? isEn
                    ? "No recent records."
                    : "لا توجد سجلات حديثة."
                  : isEn
                  ? "No matching records."
                  : "لا توجد نتائج مطابقة."}
              </div>
              {activeFilterCount > 0 && (
                <div>
                  <AdminButton variant="secondary" size="sm" onClick={resetFilters}>
                    {isEn ? "Reset Filters" : "إعادة ضبط الفلاتر"}
                  </AdminButton>
                </div>
              )}
            </AdminCard>
          ) : (
            <div className="space-y-3">
              {groupedResults.map((group) => {
                const isExpanded = Boolean(expandedGroups[group.type]);
                const itemsToShow = isExpanded ? group.items : group.items.slice(0, 10);
                const groupTitle = isEn
                  ? CATEGORY_LABELS_EN[group.type] || group.label
                  : group.label;
                return (
                  <AdminCard key={group.type}>
                    <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                        {groupTitle} · {group.items.length}
                      </span>
                    </div>

                    <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                      {itemsToShow.map((item) => {
                        const isSelected = selectedId === item.id;
                        const flatPos = flatVisible.findIndex((x) => x.id === item.id);
                        const isKeyboardFocused = flatPos === activeIndex;
                        const displayTitle = getRecordDisplayTitle(item, lang);
                        const locLabel = getRecordLocationLabel(item, lang);
                        const descLabel = getRecordDescriptionLabel(item, lang);
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-2 px-4 py-2.5 transition-colors ${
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
                              className={`flex-1 min-w-0 flex items-start gap-2.5 ${
                                isEn ? "text-left" : "text-right"
                              } cursor-pointer`}
                            >
                              <div className="mt-0.5">
                                <RecordTypeIcon type={item.type} />
                              </div>
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                                    {displayTitle}
                                  </span>
                                  {item.titleEs && item.titleEs !== displayTitle && (
                                    <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                      <bdi dir="ltr">{item.titleEs}</bdi>
                                    </span>
                                  )}
                                  {item.verificationStatus && item.verificationStatus !== "verified" && (
                                    <VerificationBadge status={item.verificationStatus} lang={lang} />
                                  )}
                                </div>
                                {(locLabel || descLabel) && (
                                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                                    {[locLabel, descLabel].filter(Boolean).join(" · ")}
                                  </div>
                                )}
                              </div>
                            </button>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleSave(item.id)}
                                title={
                                  isSaved(item.id)
                                    ? isEn
                                      ? "Remove from saved"
                                      : "إزالة من المحفوظات"
                                    : isEn
                                    ? "Save record"
                                    : "حفظ السجل"
                                }
                                aria-label={isSaved(item.id) ? (isEn ? "Remove from saved" : "إزالة من المحفوظات") : (isEn ? "Save record" : "حفظ السجل")}
                                className={`relative after:content-[''] after:absolute after:-inset-y-2 after:-inset-x-1 p-1.5 rounded-full cursor-pointer touch-manipulation ${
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
                                title={isEn ? "Add to consultation" : "أضف للاستشارة"}
                                aria-label={isEn ? "Add to consultation" : "أضف للاستشارة"}
                                className={`relative after:content-[''] after:absolute after:-inset-y-2 after:-inset-x-1 p-1.5 rounded-full cursor-pointer touch-manipulation ${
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
                        <span>
                          {isEn
                            ? `Show all results (${group.items.length})`
                            : `عرض جميع النتائج (${group.items.length})`}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Inspector (Full natural height, non-scrollable on desktop) */}
        <div ref={detailColRef} className="hidden lg:block lg:col-span-7 scroll-mt-20">
          {selectedRecord ? (
            <RecordDetailPanel
              record={selectedRecord}
              onClose={() => setSelectedId(null)}
              onSelectRecordId={handleOpenRecord}
            />
          ) : (
            <AdminCard className="p-5 space-y-4">
              {/* Quick Searches */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                  {isEn ? "Quick Searches" : "عمليات بحث شائعة"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SEARCH_EXAMPLES.map((p) => (
                    <button
                      key={p.q}
                      type="button"
                      onClick={() => setQuery(p.q)}
                      className="px-3 py-1.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] hover:bg-[#D3E3FD] dark:hover:bg-[#004A77] text-xs font-medium text-[#202124] dark:text-[#E8EAED] cursor-pointer transition-colors"
                    >
                      {isEn ? p.label : p.labelAr}
                    </button>
                  ))}
                </div>
              </div>

              {recentQueries.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                    {isEn ? "Recent Searches" : "عمليات البحث الأخيرة"}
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

              {recentRecords.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E8EAED] dark:border-[#3C4043]">
                  <div className="text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                    {isEn ? "Recently Viewed" : "السجلات المفتوحة مؤخراً"}
                  </div>
                  <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] rounded-xl bg-[#F8F9FA] dark:bg-[#202124] overflow-hidden">
                    {recentRecords.slice(0, 6).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleOpenRecord(r.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] ${
                          isEn ? "text-left" : "text-right"
                        } cursor-pointer transition-colors`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <RecordTypeIcon type={r.type} />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate text-[#202124] dark:text-[#E8EAED]">
                              {getRecordDisplayTitle(r, lang)}
                            </div>
                            <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                              {isEn ? CATEGORY_LABELS_EN[r.type] || r.categoryLabel : r.categoryLabel}
                            </div>
                          </div>
                        </div>
                        {isEn ? (
                          <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                        ) : (
                          <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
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
            historyDepth={mobileHistory.length}
            backLabel={
              mobileHistory.length > 0
                ? isEn
                  ? "Back to previous"
                  : "رجوع للسابق"
                : isEn
                ? "Back"
                : "رجوع"
            }
            onClose={handleMobileBack}
            onSelectRecordId={(id) => handleOpenRecord(id, true)}
          />
        </div>
      )}
    </div>
  );
}
