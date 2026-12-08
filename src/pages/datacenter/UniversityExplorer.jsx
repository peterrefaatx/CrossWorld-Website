import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Copy,
  Check,
} from "lucide-react";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  UNIVERSITY_BRANCHES,
  DEGREE_PROGRAMS_CATALOG,
} from "@/data/datacenter/universitiesData";
import { findRecordById, normalizeText } from "./searchIndex";
import { RecordDetailPanel } from "./RecordDetailPanel";
import { cleanCityLabel } from "./UniversityRegionList";
import {
  useDataCenterStore,
  buildDirectoryGroupsMessage,
  buildGroupItemsMessage,
  copyTextToClipboard,
} from "./useDataCenterStore";
import { DEGREE_EN_MAP, UNIVERSITY_BRANCH_EN_MAP } from "./dcI18n";

const ALL_UNIVERSITIES = [
  ...SPANISH_PUBLIC_UNIVERSITIES.map((u) => ({ ...u, _sector: "public" })),
  ...SPANISH_PRIVATE_UNIVERSITIES.map((u) => ({ ...u, _sector: "private" })),
];

export default function UniversityExplorer({ sector = "all" }) {
  const [sectorFilter, setSectorFilter] = useState(sector);
  const { isEn } = useDataCenterStore();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [regionFilter, setRegionFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [regulatedFilter, setRegulatedFilter] = useState("all");
  const [expandedBranches, setExpandedBranches] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);
  const copyTimerRef = useRef(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileHistory, setMobileHistory] = useState([]);
  const detailColRef = useRef(null);
  useBodyScrollLock(filtersOpen, 767);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setSectorFilter(sector);
  }, [sector]);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  useEffect(() => {
    setSelectedRecordId(null);
    setMobileDetailOpen(false);
    setMobileHistory([]);
  }, [sectorFilter]);

  const sectorUniversities = useMemo(() => {
    if (sectorFilter === "public") return ALL_UNIVERSITIES.filter((u) => u._sector === "public");
    if (sectorFilter === "private") return ALL_UNIVERSITIES.filter((u) => u._sector === "private");
    return ALL_UNIVERSITIES;
  }, [sectorFilter]);

  const uniqueRegions = useMemo(() => {
    const set = new Set(sectorUniversities.map((u) => u.regionEs));
    return Array.from(set).sort();
  }, [sectorUniversities]);

  const branchMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_BRANCHES.map((b) => [b.id, b])),
    []
  );

  const matchingDegrees = useMemo(() => {
    const q = normalizeText(query);
    return DEGREE_PROGRAMS_CATALOG.map((deg) => {
      const pubIds = sectorFilter === "private" ? [] : deg.publicUniversityIds || [];
      const privIds = sectorFilter === "public" ? [] : deg.privateUniversityIds || [];
      const uniIds = new Set([...pubIds, ...privIds]);
      const matchingUnisCount = sectorUniversities.filter(
        (u) => uniIds.has(u.id) && (regionFilter === "all" || u.regionEs === regionFilter)
      ).length;
      return { ...deg, uniIds, matchingUnisCount };
    }).filter((deg) => {
      if (deg.matchingUnisCount === 0) return false;
      if (branchFilter !== "all" && deg.branchId !== branchFilter) return false;
      if (regulatedFilter === "regulated" && !deg.isRegulated) return false;
      if (regulatedFilter === "unregulated" && deg.isRegulated) return false;
      if (!q) return true;
      const titleEn = DEGREE_EN_MAP[deg.id]?.titleEn || "";
      const bObj = branchMap[deg.branchId];
      const bEn = UNIVERSITY_BRANCH_EN_MAP[deg.branchId] || "";
      return (
        normalizeText(deg.titleAr).includes(q) ||
        normalizeText(deg.titleEs).includes(q) ||
        normalizeText(titleEn).includes(q) ||
        normalizeText(deg.branch).includes(q) ||
        normalizeText(bObj?.nameAr || "").includes(q) ||
        normalizeText(bEn).includes(q) ||
        (deg.aliases || []).some((a) => normalizeText(a).includes(q))
      );
    });
  }, [query, sectorFilter, regionFilter, branchFilter, regulatedFilter, sectorUniversities, branchMap]);

  const groupedDegreesByBranch = useMemo(() => {
    const groups = new Map();
    UNIVERSITY_BRANCHES.forEach((b) => groups.set(b.id, { branch: b, degrees: [] }));
    matchingDegrees.forEach((deg) => {
      const bucket = groups.get(deg.branchId);
      if (bucket) bucket.degrees.push(deg);
    });
    return Array.from(groups.values()).filter((g) => g.degrees.length > 0);
  }, [matchingDegrees]);

  const autoExpandBranches = Boolean(
    normalizeText(query) || branchFilter !== "all" || regulatedFilter !== "all"
  );

  const toggleBranch = (branchId) => {
    setExpandedBranches((prev) => ({
      ...prev,
      [branchId]: !(autoExpandBranches || prev[branchId]),
    }));
  };

  const copyToClipboard = async (text, key, successMsg) => {
    try {
      await copyTextToClipboard(text);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
      toast.success(successMsg);
    } catch {
      toast.error(isEn ? "Clipboard copy failed" : "تعذر النسخ للحافظة");
    }
  };

  const handleCopyAllBranches = () => {
    const text = buildDirectoryGroupsMessage({
      items: groupedDegreesByBranch.map(({ branch }) => ({
        nameAr: branch.nameAr,
        nameEn: UNIVERSITY_BRANCH_EN_MAP[branch.id] || branch.nameEs,
        nameEs: branch.nameEs,
      })),
      footer: isEn
        ? "These are the 5 official Spanish university academic branches (Grado / Máster), each offering multiple degree programmes. Let us know which branch interests you so we can send you its detailed degrees."
        : "هذه هي المجالات الأكاديمية الرسمية المتاحة في الجامعات الإسبانية (Grado / Máster)، ويندرج تحت كل مجال عدد من التخصصات الجامعية المعتمدة. يرجى اختيار المجال المناسب لنرسل لكم قائمة التخصصات التفصيلية الخاصة به.",
      lang: isEn ? "en" : "ar",
    });
    copyToClipboard(
      text,
      "all_branches",
      isEn
        ? `Copied ${groupedDegreesByBranch.length} university branches`
        : `تم نسخ ${groupedDegreesByBranch.length} مجالات جامعية`
    );
  };

  const handleCopyBranch = (branch, degrees) => {
    const text = buildGroupItemsMessage({
      groupName: isEn ? UNIVERSITY_BRANCH_EN_MAP[branch.id] || branch.nameEs : branch.nameAr,
      groupNameEs: branch.nameEs,
      items: degrees.map((d) => ({
        nameAr: d.titleAr,
        nameEn: DEGREE_EN_MAP[d.id]?.titleEn || d.titleEs,
        nameEs: d.titleEs,
      })),
      lang: isEn ? "en" : "ar",
    });
    copyToClipboard(
      text,
      `branch_${branch.id}`,
      isEn ? `Copied ${branch.nameEs} (${degrees.length})` : `تم نسخ ${branch.nameAr} (${degrees.length} تخصص)`
    );
  };

  const filteredUniversities = useMemo(() => {
    const q = normalizeText(query);
    const hasDegreeFilter = Boolean(q || branchFilter !== "all" || regulatedFilter !== "all");
    const matchedDegIds = hasDegreeFilter
      ? new Set(matchingDegrees.flatMap((d) => Array.from(d.uniIds)))
      : null;

    return sectorUniversities
      .filter((u) => {
        if (regionFilter !== "all" && u.regionEs !== regionFilter) return false;
        if ((branchFilter !== "all" || regulatedFilter !== "all") && matchedDegIds && !matchedDegIds.has(u.id)) {
          return false;
        }
        if (!q) return true;
        const directMatch =
          normalizeText(u.nameEs).includes(q) ||
          normalizeText(u.nameAr).includes(q) ||
          normalizeText(u.acronym).includes(q) ||
          normalizeText(u.city).includes(q) ||
          normalizeText(u.regionEs).includes(q);
        const offersMatchedDegree = matchedDegIds ? matchedDegIds.has(u.id) : false;
        return directMatch || offersMatchedDegree;
      })
      .sort((a, b) => {
        if (a._sector !== b._sector) return a._sector === "public" ? -1 : 1;
        return (isEn ? a.nameEs : a.nameAr).localeCompare(isEn ? b.nameEs : b.nameAr);
      });
  }, [
    sectorUniversities,
    regionFilter,
    branchFilter,
    regulatedFilter,
    query,
    matchingDegrees,
    isEn,
  ]);

  const activeFilterCount =
    (regionFilter !== "all" ? 1 : 0) +
    (branchFilter !== "all" ? 1 : 0) +
    (regulatedFilter !== "all" ? 1 : 0);

  const fallbackRecordId = useMemo(() => {
    if ((branchFilter !== "all" || regulatedFilter !== "all") && matchingDegrees.length > 0) {
      return `deg_${matchingDegrees[0].id}`;
    }
    if (filteredUniversities.length > 0) {
      const first = filteredUniversities[0];
      return `${first._sector === "public" ? "pub_uni" : "priv_uni"}_${first.id}`;
    }
    if (matchingDegrees.length > 0) return `deg_${matchingDegrees[0].id}`;
    return null;
  }, [branchFilter, regulatedFilter, filteredUniversities, matchingDegrees]);

  const activeRecord = useMemo(() => {
    const id = selectedRecordId || fallbackRecordId;
    return id ? findRecordById(id) : null;
  }, [selectedRecordId, fallbackRecordId]);

  const handleSelectRecord = (id, pushHistory = false) => {
    const currentId = selectedRecordId || fallbackRecordId;
    if (pushHistory && window.innerWidth < 1024 && mobileDetailOpen && currentId && currentId !== id) {
      setMobileHistory((prev) => [...prev, currentId]);
    } else if (!pushHistory) {
      setMobileHistory([]);
    }
    setSelectedRecordId(id);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    } else if (detailColRef.current && detailColRef.current.getBoundingClientRect().top < 72) {
      detailColRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleMobileBack = () => {
    if (mobileHistory.length > 0) {
      const prev = mobileHistory[mobileHistory.length - 1];
      setMobileHistory((h) => h.slice(0, -1));
      setSelectedRecordId(prev);
      return;
    }
    setMobileDetailOpen(false);
  };

  const resetAllFilters = () => {
    setRegionFilter("all");
    setBranchFilter("all");
    setRegulatedFilter("all");
  };

  return (
    <div className="space-y-3.5">
      {/* Unified Mobile-First Toolbar (1 Search Bar + Compact Sector Bar + 1 Filter Trigger) */}
      <AdminCard className="p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className={`w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute ${
                isEn ? "left-3.5" : "right-3.5"
              } top-1/2 -translate-y-1/2 pointer-events-none`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Search university, acronym, city, or degree..."
                  : "ابحث عن جامعة، رمز (UCM)، مدينة، أو تخصص..."
              }
              className={`w-full h-10 ${
                isEn ? "pl-10 pr-9" : "pr-10 pl-9"
              } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs sm:text-[13px] text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className={`absolute ${
                  isEn ? "right-3" : "left-3"
                } top-1/2 -translate-y-1/2 after:content-[''] after:absolute after:-inset-2 p-1 text-[#5F6368] cursor-pointer touch-manipulation`}
                aria-label={isEn ? "Clear" : "مسح"}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <AdminButton
            variant={filtersOpen || activeFilterCount > 0 ? "primary" : "secondary"}
            size="md"
            icon={SlidersHorizontal}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <span className="hidden sm:inline">{isEn ? "Filter" : "تصفية"}</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/25 tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </AdminButton>
        </div>

        {/* Single-Row Sector Scope + Quick Degree Chips */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 self-start shrink-0">
            {[
              { id: "all", label: isEn ? "All" : "الكل" },
              { id: "public", label: isEn ? "Public" : "حكومي" },
              { id: "private", label: isEn ? "Private" : "خاص" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectorFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  sectorFilter === tab.id
                    ? "bg-[#1A73E8] text-white"
                    : "text-[#5F6368] dark:text-[#9AA0A6]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pe-2 flex-nowrap pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {UNIVERSITY_BRANCHES.map((branch) => {
              const active = branchFilter === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setBranchFilter(active ? "all" : branch.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF] font-semibold"
                      : "bg-[#F8F9FA] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                  }`}
                >
                  {isEn ? UNIVERSITY_BRANCH_EN_MAP[branch.id] || branch.nameEs : branch.nameAr}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() =>
                setRegulatedFilter(regulatedFilter === "regulated" ? "all" : "regulated")
              }
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                regulatedFilter === "regulated"
                  ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF] font-semibold"
                  : "bg-[#F8F9FA] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`}
            >
              {isEn ? "Regulated Professions" : "المهن المنظمة فقط"}
            </button>
          </div>
        </div>

        {/* Desktop Progressive Disclosure Filters */}
        {(filtersOpen || regionFilter !== "all" || branchFilter !== "all" || regulatedFilter !== "all") && (
          <div className="hidden md:grid grid-cols-4 gap-2.5 pt-2.5 border-t border-[#E8EAED] dark:border-[#3C4043] items-center">
            <AdminSelect
              inModal
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Branch: All (5)" : "المجال الأكاديمي: الكل (5)" },
                ...UNIVERSITY_BRANCHES.map((b) => ({
                  value: b.id,
                  label: isEn ? UNIVERSITY_BRANCH_EN_MAP[b.id] || b.nameEs : b.nameAr,
                })),
              ]}
            />
            <AdminSelect
              inModal
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Region: All" : "الإقليم: الكل" },
                ...uniqueRegions.map((reg) => ({ value: reg, label: reg })),
              ]}
            />
            <AdminSelect
              inModal
              value={regulatedFilter}
              onChange={(e) => setRegulatedFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Degrees: All" : "التنظيم المهني: الكل" },
                { value: "regulated", label: isEn ? "Regulated degrees only" : "تخصصات منظمة فقط" },
                { value: "unregulated", label: isEn ? "Non-regulated only" : "غير منظمة فقط" },
              ]}
            />
            {activeFilterCount > 0 && (
              <div className="flex justify-end">
                <AdminButton variant="secondary" size="sm" onClick={resetAllFilters}>
                  {isEn ? "Reset Filters" : "إعادة الضبط"}
                </AdminButton>
              </div>
            )}
          </div>
        )}
      </AdminCard>

      {/* Mobile Bottom-Sheet Filters */}
      {filtersOpen && (
        <div
          dir={isEn ? "ltr" : "rtl"}
          className="md:hidden fixed inset-0 z-[115] bg-black/50 backdrop-blur-[1px] flex items-end overscroll-contain"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            className="w-full max-h-[85dvh] flex flex-col overflow-hidden rounded-t-2xl bg-white dark:bg-[#282A2C] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#E8EAED] dark:border-[#3C4043]">
              <span className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
                {isEn ? "Filter Universities & Degrees" : "تصفية الجامعات والتخصصات"}
              </span>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="relative after:content-[''] after:absolute after:-inset-2 p-1.5 rounded-full text-[#5F6368] hover:bg-black/5 dark:hover:bg-white/10 touch-manipulation cursor-pointer"
                aria-label={isEn ? "Close" : "إغلاق"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 space-y-3 text-xs"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <AdminSelect
                inModal
                label={isEn ? "Academic Branch" : "المجال الأكاديمي"}
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "All Branches (5)" : "كل المجالات (5)" },
                  ...UNIVERSITY_BRANCHES.map((b) => ({
                    value: b.id,
                    label: isEn ? UNIVERSITY_BRANCH_EN_MAP[b.id] || b.nameEs : b.nameAr,
                  })),
                ]}
              />
              <AdminSelect
                inModal
                label={isEn ? "Region" : "الإقليم"}
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "All Regions" : "كل الأقاليم" },
                  ...uniqueRegions.map((reg) => ({ value: reg, label: reg })),
                ]}
              />
              <AdminSelect
                inModal
                label={isEn ? "Degree Regulation" : "التنظيم المهني للتخصص"}
                value={regulatedFilter}
                onChange={(e) => setRegulatedFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "All Degrees" : "الكل" },
                  { value: "regulated", label: isEn ? "Regulated degrees only" : "تخصصات منظمة فقط" },
                  { value: "unregulated", label: isEn ? "Non-regulated only" : "غير منظمة فقط" },
                ]}
              />
            </div>

            <div
              className="shrink-0 grid grid-cols-2 gap-2 px-4 pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] bg-white dark:bg-[#282A2C]"
              style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
            >
              <AdminButton
                variant="secondary"
                size="md"
                onClick={() => {
                  resetAllFilters();
                  setFiltersOpen(false);
                }}
              >
                {isEn ? "Reset" : "إعادة ضبط"}
              </AdminButton>
              <AdminButton variant="primary" size="md" onClick={() => setFiltersOpen(false)}>
                {isEn
                  ? `Show (${filteredUniversities.length})`
                  : `عرض (${filteredUniversities.length})`}
              </AdminButton>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Master-Detail Split / Mobile Full-Width Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-3">
          {/* University Degrees Grouped by Academic Branch (Collapsible Accordion like FP Families) */}
          {groupedDegreesByBranch.length > 0 && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] overflow-hidden">
              <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                  <span className="truncate">
                    {isEn
                      ? `Academic Branches (${groupedDegreesByBranch.length}) · ${matchingDegrees.length} Degrees`
                      : `المجالات الجامعية (${groupedDegreesByBranch.length}) · ${matchingDegrees.length} تخصصاً`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyAllBranches}
                  aria-label={isEn ? "Copy all university branches" : "نسخ عناوين كل المجالات الجامعية"}
                  className="relative after:content-[''] after:absolute after:-inset-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] text-[#1967D2] dark:text-[#8AB4F8] hover:bg-[#E8F0FE] dark:hover:bg-[#3C4043] transition-colors cursor-pointer touch-manipulation shrink-0"
                >
                  {copiedKey === "all_branches" ? (
                    <Check className="w-3 h-3 text-[#137333] dark:text-[#81C995]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>
                    {copiedKey === "all_branches"
                      ? isEn
                        ? "Copied"
                        : "تم النسخ"
                      : isEn
                      ? "Copy all"
                      : "نسخ الكل"}
                  </span>
                </button>
              </div>

              {groupedDegreesByBranch.map(({ branch, degrees }) => {
                const isExpanded = autoExpandBranches || Boolean(expandedBranches[branch.id]);
                const hasSelectedDeg = degrees.some((d) => activeRecord?.id === `deg_${d.id}`);
                const isBranchCopied = copiedKey === `branch_${branch.id}`;
                return (
                  <div key={branch.id}>
                    <div
                      className={`w-full flex items-center justify-between gap-1 ${
                        isEn ? "pr-2.5" : "pl-2.5"
                      } transition-colors ${
                        hasSelectedDeg && !isExpanded
                          ? "bg-[#D3E3FD]/35 dark:bg-[#004A77]/45"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleBranch(branch.id)}
                        className={`flex-1 min-w-0 px-4 py-3 min-h-[54px] flex items-center justify-between gap-2.5 ${
                          isEn ? "text-left pr-2" : "text-right pl-2"
                        } cursor-pointer`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED] truncate">
                            {isEn ? UNIVERSITY_BRANCH_EN_MAP[branch.id] || branch.nameEs : branch.nameAr}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            <bdi dir="ltr">{branch.nameEs}</bdi> ·{" "}
                            <span className="font-mono font-medium">{branch.code}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-[#E9EEF6] dark:bg-[#303134] text-[#1967D2] dark:text-[#8AB4F8]">
                            {degrees.length}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6]" />
                          )}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBranch(branch, degrees)}
                        aria-label={
                          isEn
                            ? `Copy ${branch.nameEs} degrees`
                            : `نسخ تخصصات ${branch.nameAr}`
                        }
                        title={
                          isEn
                            ? `Copy ${branch.nameEs} (${degrees.length})`
                            : `نسخ ${branch.nameAr} وتخصصاتها`
                        }
                        className="relative after:content-[''] after:absolute after:-inset-2 p-2 rounded-full text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E9EEF6] dark:hover:bg-[#303134] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] transition-colors cursor-pointer touch-manipulation shrink-0"
                      >
                        {isBranchCopied ? (
                          <Check className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="bg-[#F8F9FA]/60 dark:bg-[#202124]/45 divide-y divide-[#F1F3F4] dark:divide-[#3C4043] border-t border-[#E8EAED] dark:border-[#3C4043]">
                        {degrees.map((deg) => {
                          const recId = `deg_${deg.id}`;
                          const isActive = activeRecord?.id === recId;
                          return (
                            <button
                              key={deg.id}
                              type="button"
                              onClick={() => handleSelectRecord(recId)}
                              className={`w-full ps-6 pe-4 py-2.5 min-h-[52px] flex items-center justify-between gap-2.5 ${
                                isEn ? "text-left" : "text-right"
                              } transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                                  : "hover:bg-[#E9EEF6]/60 dark:hover:bg-[#303134]/60"
                              }`}
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                                  {isEn ? DEGREE_EN_MAP[deg.id]?.titleEn || deg.titleEs : deg.titleAr}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                  <span className="truncate">
                                    <bdi dir="ltr">{deg.titleEs}</bdi>
                                  </span>
                                  {deg.isRegulated && (
                                    <span className="inline-flex items-center gap-0.5 text-[#1967D2] dark:text-[#8AB4F8] font-semibold">
                                      · <ShieldAlert className="w-3 h-3" /> {isEn ? "Regulated" : "منظم"}
                                    </span>
                                  )}
                                  <span>
                                    · {deg.matchingUnisCount} {isEn ? "unis" : "جامعة"}
                                  </span>
                                </div>
                              </div>
                              {isEn ? (
                                <ChevronRight className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                              ) : (
                                <ChevronLeft className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </AdminCard>
          )}

          {/* Flat Immediately-Scannable Universities Directory */}
          {filteredUniversities.length === 0 ? (
            <AdminCard className="p-6 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6] space-y-2">
              <div>{isEn ? "No matching universities." : "لا توجد جامعات مطابقة."}</div>
              {activeFilterCount > 0 && (
                <AdminButton variant="secondary" size="sm" onClick={resetAllFilters}>
                  {isEn ? "Reset Filters" : "إعادة الضبط"}
                </AdminButton>
              )}
            </AdminCard>
          ) : (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] overflow-hidden">
              <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                <span>{isEn ? `Universities · ${filteredUniversities.length}` : `الجامعات · ${filteredUniversities.length}`}</span>
                {branchFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setBranchFilter("all")}
                    className="text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
                  >
                    {isEn ? "Show all branches" : "إظهار كل المجالات"}
                  </button>
                )}
              </div>
              {filteredUniversities.map((u) => {
                const isPub = u._sector === "public";
                const recId = `${isPub ? "pub_uni" : "priv_uni"}_${u.id}`;
                const isActive = activeRecord?.id === recId;
                const city = cleanCityLabel(u.city, isEn);
                return (
                  <button
                    key={recId}
                    type="button"
                    onClick={() => handleSelectRecord(recId)}
                    className={`w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-2.5 ${
                      isEn ? "text-left" : "text-right"
                    } transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                        {isEn ? u.nameEs : u.nameAr}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                        <span className="font-mono font-semibold text-[#1967D2] dark:text-[#8AB4F8]">
                          <bdi dir="ltr">{u.acronym}</bdi>
                        </span>
                        {" · "}
                        {city ? `${city}, ` : ""}
                        {u.regionEs}
                        {" · "}
                        {isPub ? (isEn ? "Public" : "حكومية") : isEn ? "Private" : "خاصة"}
                      </div>
                    </div>
                    {isEn ? (
                      <ChevronRight className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                    ) : (
                      <ChevronLeft className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                    )}
                  </button>
                );
              })}
            </AdminCard>
          )}
        </div>

        {/* Desktop Inspector (Full natural height, non-scrollable on desktop) */}
        <div ref={detailColRef} className="hidden lg:block lg:col-span-7 scroll-mt-20">
          {activeRecord ? (
            <RecordDetailPanel
              record={activeRecord}
              onSelectRecordId={(id) => handleSelectRecord(id)}
            />
          ) : (
            <AdminCard className="p-8 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              {isEn ? "Select a university or degree." : "اختر جامعة أو تخصصاً."}
            </AdminCard>
          )}
        </div>
      </div>

      {/* Dedicated Mobile Full-Screen Detail View */}
      {mobileDetailOpen && activeRecord && (
        <div className="lg:hidden">
          <RecordDetailPanel
            record={activeRecord}
            isMobileOverlay
            backLabel={
              mobileHistory.length > 0
                ? isEn
                  ? "Back"
                  : "السابق"
                : isEn
                ? "Universities"
                : "الجامعات"
            }
            onClose={handleMobileBack}
            onSelectRecordId={(id) => handleSelectRecord(id, true)}
          />
        </div>
      )}
    </div>
  );
}
