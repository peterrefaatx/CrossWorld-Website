import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Landmark,
  Building2,
  ShieldAlert,
  ShieldCheck,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AdminCard, AdminSelect } from "@/components/admin";
import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  DEGREE_PROGRAMS_CATALOG,
  DATA_METADATA,
} from "@/data/datacenter/universitiesData";
import { findRecordById, normalizeText } from "./searchIndex";
import { RecordDetailPanel } from "./RecordDetailPanel";
import { UniversityRegionList } from "./UniversityRegionList";
import { useDataCenterStore } from "./useDataCenterStore";
import { DEGREE_EN_MAP } from "./dcI18n";

export default function UniversityExplorer({ sector = "public" }) {
  const isPublic = sector === "public";
  const { lang, isEn } = useDataCenterStore();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState("by-degree");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [regionFilter, setRegionFilter] = useState("all");
  const [regulatedFilter, setRegulatedFilter] = useState("all");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileHistory, setMobileHistory] = useState([]);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  useEffect(() => {
    setSelectedRecordId(null);
    setRegionFilter("all");
    setMobileDetailOpen(false);
    setMobileHistory([]);
  }, [sector]);

  const universities = useMemo(
    () => (isPublic ? SPANISH_PUBLIC_UNIVERSITIES : SPANISH_PRIVATE_UNIVERSITIES),
    [isPublic]
  );

  const universityMap = useMemo(() => {
    const map = {};
    universities.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [universities]);

  const uniqueRegions = useMemo(() => {
    const set = new Set(universities.map((u) => u.regionEs));
    return Array.from(set).sort();
  }, [universities]);

  const filteredDegrees = useMemo(() => {
    const q = normalizeText(query);
    return DEGREE_PROGRAMS_CATALOG.map((deg) => {
      const uniIds = isPublic ? deg.publicUniversityIds : deg.privateUniversityIds;
      const matchedUnis = uniIds
        .map((id) => universityMap[id])
        .filter(Boolean)
        .filter((u) => regionFilter === "all" || u.regionEs === regionFilter);

      return { ...deg, matchedUnis };
    }).filter((deg) => {
      if (deg.matchedUnis.length === 0) return false;
      if (regulatedFilter === "regulated" && !deg.isRegulated) return false;
      if (regulatedFilter === "unregulated" && deg.isRegulated) return false;
      if (!q) return true;

      return (
        normalizeText(deg.titleAr).includes(q) ||
        normalizeText(deg.titleEs).includes(q) ||
        normalizeText(deg.branch).includes(q) ||
        (deg.aliases || []).some((a) => normalizeText(a).includes(q)) ||
        deg.matchedUnis.some(
          (u) =>
            normalizeText(u.nameEs).includes(q) ||
            normalizeText(u.nameAr).includes(q) ||
            normalizeText(u.acronym).includes(q) ||
            normalizeText(u.city).includes(q)
        )
      );
    });
  }, [query, regionFilter, regulatedFilter, isPublic, universityMap]);

  const filteredUniversities = useMemo(() => {
    const q = normalizeText(query);
    return universities.filter((u) => {
      if (regionFilter !== "all" && u.regionEs !== regionFilter) return false;
      if (!q) return true;
      return (
        normalizeText(u.nameEs).includes(q) ||
        normalizeText(u.nameAr).includes(q) ||
        normalizeText(u.acronym).includes(q) ||
        normalizeText(u.city).includes(q) ||
        normalizeText(u.regionEs).includes(q)
      );
    });
  }, [universities, query, regionFilter]);

  const fallbackRecordId = useMemo(() => {
    if (viewMode === "by-degree" && filteredDegrees.length > 0) {
      return `deg_${filteredDegrees[0].id}`;
    }
    if (filteredUniversities.length > 0) {
      return `${isPublic ? "pub_uni" : "priv_uni"}_${filteredUniversities[0].id}`;
    }
    return null;
  }, [viewMode, filteredDegrees, filteredUniversities, isPublic]);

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
              {isPublic ? <Landmark className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isEn
                    ? isPublic
                      ? `Spanish Public Universities (${SPANISH_PUBLIC_UNIVERSITIES.length})`
                      : `Spanish Private Universities (${SPANISH_PRIVATE_UNIVERSITIES.length})`
                    : isPublic
                    ? `الجامعات الحكومية الإسبانية (${SPANISH_PUBLIC_UNIVERSITIES.length})`
                    : `الجامعات الخاصة الإسبانية (${SPANISH_PRIVATE_UNIVERSITIES.length})`}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                  <CheckCircle2 className="w-3 h-3" /> RUCT <bdi dir="ltr">{DATA_METADATA.lastVerifiedAt}</bdi>
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("by-degree");
                setSelectedRecordId(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer truncate ${
                viewMode === "by-degree"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isEn ? `By Degree (${filteredDegrees.length})` : `حسب التخصص (${filteredDegrees.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("by-university");
                setSelectedRecordId(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer truncate ${
                viewMode === "by-university"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {isEn
                ? `By Region & University (${filteredUniversities.length})`
                : `الإقليم والجامعة (${filteredUniversities.length})`}
            </button>
          </div>
        </div>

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
                    ? viewMode === "by-degree"
                      ? "Search by degree or university..."
                      : "Search by university, acronym (UCM), or city..."
                    : viewMode === "by-degree"
                    ? "ابحث بالتخصص أو الجامعة..."
                    : "ابحث بالجامعة، الرمز (UCM)، أو المدينة..."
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
                  aria-label={isEn ? "Clear" : "مسح"}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={`md:hidden h-10 px-3 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                mobileFiltersOpen || regionFilter !== "all" || regulatedFilter !== "all"
                  ? "bg-[#1A73E8] text-white"
                  : "bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED]"
              }`}
            >
              {isEn ? "Filter" : "تصفية"}
            </button>
          </div>

          <div className={`md:col-span-3 ${mobileFiltersOpen ? "block" : "hidden md:block"}`}>
            <AdminSelect
              inModal
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              options={[
                {
                  value: "all",
                  label: isEn ? `All Regions (${uniqueRegions.length})` : `كل الأقاليم (${uniqueRegions.length})`,
                },
                ...uniqueRegions.map((reg) => ({ value: reg, label: reg })),
              ]}
            />
          </div>

          {viewMode === "by-degree" && (
            <div className={`md:col-span-3 ${mobileFiltersOpen ? "block" : "hidden md:block"}`}>
              <AdminSelect
                inModal
                value={regulatedFilter}
                onChange={(e) => setRegulatedFilter(e.target.value)}
                options={[
                  {
                    value: "all",
                    label: isEn
                      ? "Regulation: All (Regulated + Non-Regulated)"
                      : "التنظيم: الكل (منظم + غير منظم)",
                  },
                  { value: "regulated", label: isEn ? "Regulated degrees only" : "تخصصات منظمة فقط" },
                  { value: "unregulated", label: isEn ? "Non-regulated only" : "غير منظمة فقط" },
                ]}
              />
            </div>
          )}
        </div>
      </AdminCard>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5">
          {viewMode === "by-degree" ? (
            filteredDegrees.length === 0 ? (
              <AdminCard className="p-8 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                {isEn
                  ? "No matching degrees found in this sector."
                  : "لا توجد تخصصات مطابقة للبحث في هذا القطاع."}
              </AdminCard>
            ) : (
              <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                {filteredDegrees.map((deg) => {
                  const recId = `deg_${deg.id}`;
                  const isActive = activeRecord?.id === recId;
                  return (
                    <button
                      key={deg.id}
                      type="button"
                      onClick={() => handleSelectRecord(recId)}
                      className={`w-full px-4 py-3 flex items-start justify-between gap-2.5 ${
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
                            {isEn ? DEGREE_EN_MAP[deg.id]?.titleEn || deg.titleEs : deg.titleAr}
                          </span>
                          <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                            <bdi dir="ltr">{deg.titleEs}</bdi>
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {deg.isRegulated ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663] font-semibold">
                              <ShieldAlert className="w-3 h-3" /> {isEn ? "Regulated" : "منظم"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] font-semibold">
                              <ShieldCheck className="w-3 h-3" /> {isEn ? "Non-Regulated" : "غير منظم"}
                            </span>
                          )}
                          <span className="text-[#5F6368] dark:text-[#9AA0A6]">
                            · {deg.matchedUnis.length}{" "}
                            {isEn
                              ? isPublic
                                ? "public universities"
                                : "private universities"
                              : isPublic
                              ? "جامعة حكومية"
                              : "جامعة خاصة"}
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
                })}
              </AdminCard>
            )
          ) : (
            <UniversityRegionList
              universities={filteredUniversities}
              sector={sector}
              lang={lang}
              activeId={activeRecord?.meta?.university?.id}
              onSelect={(u) =>
                handleSelectRecord(`${isPublic ? "pub_uni" : "priv_uni"}_${u.id}`)
              }
              compactThreshold={999}
            />
          )}
        </div>

        {/* Sticky Desktop Inspector */}
        <div className="hidden lg:block lg:col-span-7 sticky top-20">
          {activeRecord ? (
            <RecordDetailPanel
              record={activeRecord}
              onSelectRecordId={(id) => handleSelectRecord(id)}
            />
          ) : (
            <AdminCard className="p-8 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              {isEn ? "Select a degree or university from the list to inspect." : "اختر تخصصاً أو جامعة من القائمة للمعاينة."}
            </AdminCard>
          )}
        </div>
      </div>

      {/* Mobile Overlay */}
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
