import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Wrench,
  Briefcase,
  ShieldAlert,
  ShieldCheck,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";
import { AdminCard, AdminSelect } from "@/components/admin";
import {
  FP_FAMILIAS_26,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
  FP_CYCLES_CATALOG,
  FP_SYSTEM_OVERVIEW,
} from "@/data/datacenter/fpData";
import { FP_CAMPUS_REGISTRY } from "@/data/datacenter/fpCampusesData";
import { findRecordById, normalizeText } from "./searchIndex";
import { RecordDetailPanel, VerificationBadge } from "./RecordDetailPanel";
import { useDataCenterStore } from "./useDataCenterStore";
import { FP_CYCLE_EN_MAP, FP_FAMILIA_EN_MAP } from "./dcI18n";
import { trEn } from "./dcDataTranslations";

function renderFpCycleLevelAr(level) {
  const withCodeMatch = level.match(/^(Grado\s+\w+)\s*\(([^·)]+)\s*·\s*(.+)\)$/);
  if (withCodeMatch) {
    return (
      <>
        <bdi dir="ltr">{`${withCodeMatch[1]} (${withCodeMatch[2].trim()})`}</bdi>
        {" · "}
        <bdi dir="rtl">{withCodeMatch[3].trim()}</bdi>
      </>
    );
  }
  const parensMatch = level.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parensMatch) {
    return (
      <>
        <bdi dir="rtl">{parensMatch[1].trim()}</bdi>
        {" · "}
        <bdi dir="rtl">{parensMatch[2].trim()}</bdi>
      </>
    );
  }
  return <bdi dir="rtl">{level}</bdi>;
}

export default function FpExplorer({ sector = "public" }) {
  const isPublic = sector === "public";
  const { lang, isEn } = useDataCenterStore();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState("by-cycle");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [familiaFilter, setFamiliaFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [systemGuideOpen, setSystemGuideOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileHistory, setMobileHistory] = useState([]);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  useEffect(() => {
    setSelectedRecordId(null);
    setMobileDetailOpen(false);
    setMobileHistory([]);
  }, [sector]);

  const filteredCycles = useMemo(() => {
    const q = normalizeText(query);
    return FP_CYCLES_CATALOG.filter((c) => {
      if (familiaFilter !== "all" && c.familiaId !== familiaFilter) return false;
      if (levelFilter === "medio" && !c.level.toLowerCase().includes("medio")) return false;
      if (levelFilter === "superior" && !c.level.toLowerCase().includes("superior")) return false;
      if (!q) return true;
      return (
        normalizeText(c.titleAr).includes(q) ||
        normalizeText(c.titleEs).includes(q) ||
        normalizeText(c.familiaEs).includes(q) ||
        (c.aliases || []).some((a) => normalizeText(a).includes(q))
      );
    });
  }, [query, familiaFilter, levelFilter]);

  const filteredCenters = useMemo(() => {
    const q = normalizeText(query);
    const list = isPublic ? FP_PUBLIC_CENTERS : FP_PRIVATE_CENTERS;
    if (!q) return list;
    return list.filter(
      (item) =>
        normalizeText(item.nameAr).includes(q) ||
        normalizeText(item.nameEs).includes(q) ||
        normalizeText(item.cities || "").includes(q)
    );
  }, [isPublic, query]);

  const filteredCampuses = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return FP_CAMPUS_REGISTRY;
    return FP_CAMPUS_REGISTRY.filter(
      (c) =>
        normalizeText(c.campusNameAr).includes(q) ||
        normalizeText(c.campusNameEs).includes(q) ||
        normalizeText(c.providerNameEs).includes(q) ||
        normalizeText(c.city).includes(q) ||
        normalizeText(c.modality).includes(q)
    );
  }, [query]);

  const fallbackRecordId = useMemo(() => {
    if (viewMode === "by-cycle" && filteredCycles.length > 0) {
      return `fp_cyc_${filteredCycles[0].id}`;
    }
    if (viewMode === "by-center" && filteredCenters.length > 0) {
      const c = filteredCenters[0];
      return isPublic ? `fp_pub_${c.id}` : `fp_priv_${c.id}`;
    }
    if (viewMode === "by-campus" && filteredCampuses.length > 0) {
      return `fp_camp_${filteredCampuses[0].id}`;
    }
    if (viewMode === "familias" && FP_FAMILIAS_26.length > 0) {
      return `fp_fam_${FP_FAMILIAS_26[0].id}`;
    }
    return FP_CYCLES_CATALOG.length > 0 ? `fp_cyc_${FP_CYCLES_CATALOG[0].id}` : null;
  }, [viewMode, filteredCycles, filteredCenters, filteredCampuses, isPublic]);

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

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] flex items-center justify-center shrink-0">
              {isPublic ? <Wrench className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isEn
                    ? isPublic
                      ? "Spanish Public Vocational Training (FP Pública)"
                      : "Accredited Private Vocational Training (FP Privada Oficial)"
                    : isPublic
                    ? "التكوين المهني الحكومي في إسبانيا (FP Pública)"
                    : "التكوين المهني الخاص المعتمد (FP Privada Oficial)"}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                  <CheckCircle2 className="w-3 h-3" /> TodoFP <bdi dir="ltr">2026</bdi>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSystemGuideOpen((v) => !v)}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
              >
                <span>
                  {isEn
                    ? "Grades A–E Framework (LO 3/2022) & Study Residency (RD 1155/2024)"
                    : "دليل هيكل الدرجات A–E (LO 3/2022) وإقامة الدراسة (RD 1155/2024)"}
                </span>
                {systemGuideOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className={`grid ${isPublic ? "grid-cols-3" : "grid-cols-4"} sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 w-full sm:w-auto shrink-0`}>
            <button
              type="button"
              onClick={() => {
                setViewMode("by-cycle");
                setSelectedRecordId(null);
              }}
              className={`px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer truncate ${
                viewMode === "by-cycle"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isEn ? `Programmes (${filteredCycles.length})` : `التخصصات (${filteredCycles.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("by-center");
                setSelectedRecordId(null);
              }}
              className={`px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer truncate ${
                viewMode === "by-center"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isEn
                ? isPublic
                  ? `Portals (${filteredCenters.length})`
                  : `Networks (${filteredCenters.length})`
                : `${isPublic ? "الأماكن" : "الشبكات"} (${filteredCenters.length})`}
            </button>
            {!isPublic && (
              <button
                type="button"
                onClick={() => {
                  setViewMode("by-campus");
                  setSelectedRecordId(null);
                }}
                className={`px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer truncate ${
                  viewMode === "by-campus"
                    ? "bg-[#1A73E8] text-white"
                    : "text-[#5F6368] dark:text-[#9AA0A6]"
                }`}
              >
                {isEn ? `Campuses (${filteredCampuses.length})` : `الفروع (${filteredCampuses.length})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setViewMode("familias");
                setSelectedRecordId(null);
              }}
              className={`px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer truncate ${
                viewMode === "familias"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isEn ? "Families (26)" : "المجالات (26)"}
            </button>
          </div>
        </div>

        {systemGuideOpen && (
          <div className="pt-3 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-2.5 text-xs">
            <div className="font-bold text-[#202124] dark:text-white">
              {isEn ? "Official Vocational Structure" : "الهيكل الرسمي للتكوين المهني"} (
              <bdi dir="ltr">{FP_SYSTEM_OVERVIEW.lawRef}</bdi>)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {FP_SYSTEM_OVERVIEW.grades.map((g) => (
                <div
                  key={g.grade}
                  className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1"
                >
                  <div className="font-bold text-[#1A73E8] dark:text-[#8AB4F8]">{g.grade}</div>
                  <div className="font-semibold">{isEn ? g.titleEs : g.titleAr}</div>
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                    <bdi dir="auto">{trEn(g.scaleNote, isEn)}</bdi>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] space-y-1">
              <div className="font-bold">
                {isEn
                  ? "Student Visa & Stay Rules (RD 1155/2024)"
                  : FP_SYSTEM_OVERVIEW.immigrationNoteRD1155_2024.title}
              </div>
              {(isEn
                ? [
                    "Must be enrolled at an officially RCD-registered educational centre in Spain (brand network alone is insufficient).",
                    "In-person or hybrid attendance >=50% is mandatory for initial student visa and residence renewals.",
                    "Fully 100% online FP programmes do not qualify for a Spanish student visa.",
                  ]
                : FP_SYSTEM_OVERVIEW.immigrationNoteRD1155_2024.rules
              ).map((r) => (
                <div key={r}>• {r}</div>
              ))}
            </div>
          </div>
        )}

        {viewMode !== "familias" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-6 flex items-center gap-2">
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
                      ? "Search FP cycle (DAW, Nursing, Dental) or city..."
                      : "ابحث بالتخصص المهني (DAW، تمريض، أسنان) أو المدينة..."
                  }
                  className={`w-full h-10 ${
                    isEn ? "pl-10 pr-9" : "pr-10 pl-9"
                  } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className={`absolute ${
                      isEn ? "right-3" : "left-3"
                    } top-1/2 -translate-y-1/2 p-1 text-[#5F6368] cursor-pointer`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {viewMode === "by-cycle" && (
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className={`md:hidden h-10 px-3 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                    mobileFiltersOpen || familiaFilter !== "all" || levelFilter !== "all"
                      ? "bg-[#1A73E8] text-white"
                      : "bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED]"
                  }`}
                >
                  {isEn ? "Filter" : "تصفية"}
                </button>
              )}
            </div>

            {viewMode === "by-cycle" && (
              <>
                <div className={`md:col-span-3 ${mobileFiltersOpen ? "block" : "hidden md:block"}`}>
                  <AdminSelect
                    inModal
                    value={familiaFilter}
                    onChange={(e) => setFamiliaFilter(e.target.value)}
                    options={[
                      {
                        value: "all",
                        label: isEn ? "All Professional Families (26)" : "كل المجالات المهنية (26)",
                      },
                      ...FP_FAMILIAS_26.map((f) => ({
                        value: f.id,
                        label: isEn ? FP_FAMILIA_EN_MAP[f.id] || f.nameEs : f.nameAr,
                      })),
                    ]}
                  />
                </div>
                <div className={`md:col-span-3 ${mobileFiltersOpen ? "block" : "hidden md:block"}`}>
                  <AdminSelect
                    inModal
                    value={levelFilter}
                    onChange={(e) => setLevelFilter(e.target.value)}
                    options={[
                      {
                        value: "all",
                        label: isEn ? "All Levels (Medio + Superior)" : "كل المستويات (Medio + Superior)",
                      },
                      {
                        value: "medio",
                        label: isEn ? "Grado Medio (Intermediate)" : "Grado Medio (بعد الإعدادية)",
                      },
                      {
                        value: "superior",
                        label: isEn ? "Grado Superior (Higher Technician)" : "Grado Superior (بعد الثانوية)",
                      },
                    ]}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </AdminCard>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5">
          {viewMode === "by-cycle" && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
              {filteredCycles.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  {isEn ? "No matching programmes found." : "لا توجد دورات مطابقة للبحث."}
                </div>
              ) : (
                filteredCycles.map((cycle) => {
                  const recId = `fp_cyc_${cycle.id}`;
                  const isActive = activeRecord?.id === recId;
                  return (
                    <button
                      key={cycle.id}
                      type="button"
                      onClick={() => handleSelectRecord(recId)}
                      className={`w-full px-4 py-3 flex items-start justify-between gap-2 ${
                        isEn ? "text-left" : "text-right"
                      } transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">
                            {isEn ? FP_CYCLE_EN_MAP[cycle.id] || cycle.titleEs : cycle.titleAr}
                          </span>
                          <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                            <bdi dir="ltr">{cycle.titleEs}</bdi>
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {cycle.isRegulated ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] font-semibold">
                              <ShieldAlert className="w-3 h-3" /> {isEn ? "Regulated" : "منظم"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] font-semibold">
                              <ShieldCheck className="w-3 h-3" /> {isEn ? "Non-Regulated" : "غير منظم"}
                            </span>
                          )}
                          <span dir={isEn ? "ltr" : "rtl"} className="text-[#5F6368] dark:text-[#9AA0A6]">
                            {isEn ? trEn(cycle.level, true) : renderFpCycleLevelAr(cycle.level)}
                          </span>
                        </div>
                      </div>
                      {isEn ? (
                        <ChevronRight className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mt-1" />
                      ) : (
                        <ChevronLeft className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mt-1" />
                      )}
                    </button>
                  );
                })
              )}
            </AdminCard>
          )}

          {viewMode === "by-center" && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
              {filteredCenters.map((c) => {
                const recId = isPublic ? `fp_pub_${c.id}` : `fp_priv_${c.id}`;
                const isActive = activeRecord?.id === recId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectRecord(recId)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2 ${
                      isEn ? "text-left" : "text-right"
                    } transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED] truncate">
                        {isEn ? c.nameEs || c.nameAr : c.nameAr}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                        <bdi dir="ltr">{c.nameEs}</bdi> · {trEn(c.cities, isEn)}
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

          {viewMode === "by-campus" && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
              {filteredCampuses.map((c) => {
                const recId = `fp_camp_${c.id}`;
                const isActive = activeRecord?.id === recId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectRecord(recId)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2 ${
                      isEn ? "text-left" : "text-right"
                    } transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED] truncate">
                        {isEn ? c.officialCentreName || c.campusNameAr : c.campusNameAr}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        <VerificationBadge status={c.verificationStatus} lang={lang} />
                        <span><bdi dir="ltr">{c.modality}</bdi></span>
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

          {viewMode === "familias" && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
              <div className="px-4 py-2.5 bg-[#F8F9FA] dark:bg-[#202124] text-xs font-bold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>
                  {isEn ? "26 Official Professional Families" : "المجالات المهنية الرسمية الـ 26"}
                </span>
              </div>
              {FP_FAMILIAS_26.map((f) => {
                const recId = `fp_fam_${f.id}`;
                const isActive = activeRecord?.id === recId;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleSelectRecord(recId)}
                    className={`w-full px-4 py-2.5 flex items-center justify-between gap-2 ${
                      isEn ? "text-left" : "text-right"
                    } transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                        {isEn ? FP_FAMILIA_EN_MAP[f.id] || f.nameEs : f.nameAr}
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                        <bdi dir="ltr">{f.nameEs}</bdi>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] shrink-0">
                      {f.code}
                    </span>
                  </button>
                );
              })}
            </AdminCard>
          )}
        </div>

        {/* Sticky Desktop Inspector */}
        <div className="hidden lg:block lg:col-span-7 sticky top-20">
          {activeRecord && (
            <RecordDetailPanel
              record={activeRecord}
              onSelectRecordId={(id) => handleSelectRecord(id)}
            />
          )}
        </div>
      </div>

      {/* Mobile Fullscreen Detail Overlay */}
      {mobileDetailOpen && activeRecord && (
        <div className="lg:hidden">
          <RecordDetailPanel
            record={activeRecord}
            isMobileOverlay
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
            onSelectRecordId={(id) => handleSelectRecord(id, true)}
          />
        </div>
      )}
    </div>
  );
}
