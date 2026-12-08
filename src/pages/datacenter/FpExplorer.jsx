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
  Building2,
  Copy,
  Check,
} from "lucide-react";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import {
  FP_FAMILIAS_26,
  FP_REGIONAL_CALENDARS_2026,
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

export default function FpExplorer({ sector = "all" }) {
  const [activeSector, setActiveSector] = useState(sector);
  const { lang, isEn } = useDataCenterStore();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [familiaFilter, setFamiliaFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [modalityFilter, setModalityFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [systemGuideOpen, setSystemGuideOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [mobileHistory, setMobileHistory] = useState([]);
  const [expandedFamilies, setExpandedFamilies] = useState({});
  const [copiedKey, setCopiedKey] = useState(null);
  const copyTimerRef = useRef(null);
  const detailColRef = useRef(null);
  useBodyScrollLock(filtersOpen, 767);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyToClipboard = async (text, key, successMessage) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
      toast.success(successMessage);
    } catch {
      toast.error(isEn ? "Failed to copy text" : "تعذر نسخ النص");
    }
  };

  const toggleFamily = (familyId) => {
    setExpandedFamilies((prev) => ({
      ...prev,
      [familyId]: !prev[familyId],
    }));
  };

  useEffect(() => {
    setActiveSector(sector);
  }, [sector]);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) setQuery(qParam);
  }, [searchParams]);

  useEffect(() => {
    setSelectedRecordId(null);
    setMobileDetailOpen(false);
    setMobileHistory([]);
  }, [activeSector]);

  // Unique region/location options extracted reliably from portals and campuses
  const regionOptions = useMemo(() => {
    const map = new Map();
    Object.values(FP_REGIONAL_CALENDARS_2026).forEach((cal) => {
      map.set(cal.regionEs, isEn ? cal.regionEs : `${cal.regionAr} (${cal.regionEs})`);
    });
    FP_CAMPUS_REGISTRY.forEach((c) => {
      if (c.regionEs && !c.regionEs.toLowerCase().includes("online") && !map.has(c.regionEs)) {
        map.set(c.regionEs, c.regionEs);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [isEn]);

  // Unified search across Programmes
  const filteredCycles = useMemo(() => {
    // Modality only applies reliably to centres/campuses, not curriculum definitions; allow query + sector/family/level/location
    const q = normalizeText(query);
    return FP_CYCLES_CATALOG.filter((c) => {
      if (activeSector === "public" && c.publicRegions.length === 0) return false;
      if (activeSector === "private" && c.privateProviderIds.length === 0) return false;
      if (familiaFilter !== "all" && c.familiaId !== familiaFilter) return false;
      if (levelFilter === "medio" && !c.level.toLowerCase().includes("medio")) return false;
      if (levelFilter === "superior" && !c.level.toLowerCase().includes("superior")) return false;
      if (locationFilter !== "all") {
        const regMatches = c.publicRegions.some(
          (regId) => FP_REGIONAL_CALENDARS_2026[regId]?.regionEs === locationFilter
        );
        const privMatches =
          activeSector !== "public" &&
          c.privateProviderIds.some((pid) =>
            FP_CAMPUS_REGISTRY.some(
              (camp) => camp.providerId === pid && camp.regionEs === locationFilter
            )
          );
        if (!regMatches && !privMatches) return false;
      }
      if (!q) return true;
      const titleEn = FP_CYCLE_EN_MAP[c.id] || "";
      const familyAr = FP_FAMILIAS_26.find((f) => f.id === c.familiaId)?.nameAr || "";
      const familyEn = FP_FAMILIA_EN_MAP[c.familiaId] || "";
      const regionTexts = c.publicRegions
        .map((id) => {
          const cal = FP_REGIONAL_CALENDARS_2026[id];
          return cal ? `${cal.regionEs} ${cal.regionAr}` : id;
        })
        .join(" ");
      return (
        normalizeText(c.titleAr).includes(q) ||
        normalizeText(c.titleEs).includes(q) ||
        normalizeText(titleEn).includes(q) ||
        normalizeText(c.familiaEs).includes(q) ||
        normalizeText(familyAr).includes(q) ||
        normalizeText(familyEn).includes(q) ||
        normalizeText(c.level).includes(q) ||
        normalizeText(regionTexts).includes(q) ||
        (c.aliases || []).some((a) => normalizeText(a).includes(q))
      );
    });
  }, [query, activeSector, familiaFilter, levelFilter, locationFilter]);

  // Unified search across Centres (Public Portals, Private Networks, Physical RCD Campuses)
  const filteredCentres = useMemo(() => {
    const q = normalizeText(query);
    const results = [];

    // Skip centres when filtered strictly to a cycle-level / family that doesn't restrict centres unless query matches
    if (activeSector !== "private" && modalityFilter === "all") {
      FP_PUBLIC_CENTERS.forEach((p) => {
        const cal = FP_REGIONAL_CALENDARS_2026[p.regionId];
        if (locationFilter !== "all" && cal?.regionEs !== locationFilter) return;
        const matchQuery =
          !q ||
          normalizeText(p.nameAr).includes(q) ||
          normalizeText(p.nameEs).includes(q) ||
          normalizeText(p.cities || "").includes(q) ||
          normalizeText(cal?.regionEs || "").includes(q) ||
          normalizeText(cal?.regionAr || "").includes(q);
        if (!matchQuery) return;
        results.push({
          recId: `fp_pub_${p.id}`,
          kind: "public_portal",
          title: isEn ? p.nameEs : p.nameAr,
          metaLine: `${trEn(p.cities, isEn)} · ${isEn ? "Public Portal" : "بوابة حكومية"}`,
          status: null,
        });
      });
    }

    if (activeSector !== "public") {
      FP_PRIVATE_CENTERS.forEach((p) => {
        const mod = (p.modality || "").toLowerCase();
        if (modalityFilter === "presencial" && !mod.includes("presencial") && !mod.includes("حضوري"))
          return;
        if (modalityFilter === "hybrid" && !mod.includes("semi") && !mod.includes("hybrid"))
          return;
        if (modalityFilter === "online" && !mod.includes("online") && !mod.includes("distancia"))
          return;
        if (
          locationFilter !== "all" &&
          !FP_CAMPUS_REGISTRY.some(
            (camp) => camp.providerId === p.id && camp.regionEs === locationFilter
          )
        ) {
          return;
        }
        const matchQuery =
          !q ||
          normalizeText(p.nameAr).includes(q) ||
          normalizeText(p.nameEs).includes(q) ||
          normalizeText(p.cities || "").includes(q) ||
          normalizeText(p.modality || "").includes(q);
        if (!matchQuery) return;
        results.push({
          recId: `fp_priv_${p.id}`,
          kind: "private_network",
          title: isEn ? p.nameEs || p.nameAr : p.nameAr,
          metaLine: `${trEn(p.cities, isEn)} · ${isEn ? "Private Network" : "شبكة خاصة"} · ${p.modality}`,
          status: null,
        });
      });

      FP_CAMPUS_REGISTRY.forEach((c) => {
        const mod = (c.modality || "").toLowerCase();
        if (modalityFilter === "online" && !mod.includes("online")) return;
        if (modalityFilter === "presencial" && mod.includes("online") && !mod.includes("presencial"))
          return;
        if (modalityFilter === "hybrid" && !mod.includes("semi") && !mod.includes("híbr")) return;
        if (locationFilter !== "all" && c.regionEs !== locationFilter) return;

        const matchQuery =
          !q ||
          normalizeText(c.campusNameAr).includes(q) ||
          normalizeText(c.campusNameEs).includes(q) ||
          normalizeText(c.officialCentreName || "").includes(q) ||
          normalizeText(c.providerNameEs).includes(q) ||
          normalizeText(c.city).includes(q) ||
          normalizeText(c.regionEs).includes(q) ||
          normalizeText(c.modality).includes(q) ||
          (c.programmesSample || []).some((pr) => normalizeText(pr).includes(q));
        if (!matchQuery) return;
        results.push({
          recId: `fp_camp_${c.id}`,
          kind: "campus",
          title: isEn ? c.campusNameEs || c.officialCentreName : c.campusNameAr,
          metaLine: `${c.city}${c.regionEs ? `, ${trEn(c.regionEs, isEn)}` : ""} · ${c.modality}`,
          status: c.verificationStatus,
        });
      });
    }

    return results;
  }, [query, activeSector, modalityFilter, locationFilter, isEn]);

  const groupedCyclesByFamily = useMemo(() => {
    const groups = new Map();
    filteredCycles.forEach((c) => {
      if (!groups.has(c.familiaId)) groups.set(c.familiaId, []);
      groups.get(c.familiaId).push(c);
    });
    return FP_FAMILIAS_26.filter((f) => groups.has(f.id)).map((family) => ({
      family,
      cycles: groups.get(family.id),
    }));
  }, [filteredCycles]);

  const autoExpandFamilies = Boolean(
    query.trim() || familiaFilter !== "all" || locationFilter !== "all"
  );

  const matchingFamilias = useMemo(() => {
    const q = normalizeText(query);
    if (!q && familiaFilter === "all") return [];
    const groupedIds = new Set(groupedCyclesByFamily.map((g) => g.family.id));
    return FP_FAMILIAS_26.filter((f) => {
      if (groupedIds.has(f.id)) return false;
      if (familiaFilter !== "all" && f.id !== familiaFilter) return false;
      if (!q) return true;
      return (
        normalizeText(f.nameAr).includes(q) ||
        normalizeText(f.nameEs).includes(q) ||
        normalizeText(FP_FAMILIA_EN_MAP[f.id] || "").includes(q) ||
        normalizeText(f.code).includes(q)
      );
    });
  }, [query, familiaFilter, groupedCyclesByFamily]);

  const activeFilterCount =
    (familiaFilter !== "all" ? 1 : 0) +
    (levelFilter !== "all" ? 1 : 0) +
    (locationFilter !== "all" ? 1 : 0) +
    (modalityFilter !== "all" ? 1 : 0);

  const fallbackRecordId = useMemo(() => {
    if (filteredCycles.length > 0) return `fp_cyc_${filteredCycles[0].id}`;
    if (filteredCentres.length > 0) return filteredCentres[0].recId;
    if (matchingFamilias.length > 0) return `fp_fam_${matchingFamilias[0].id}`;
    return FP_CYCLES_CATALOG.length > 0 ? `fp_cyc_${FP_CYCLES_CATALOG[0].id}` : null;
  }, [filteredCycles, filteredCentres, matchingFamilias]);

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
    setFamiliaFilter("all");
    setLevelFilter("all");
    setLocationFilter("all");
    setModalityFilter("all");
  };

  const quickChips = useMemo(
    () => [
      { id: "ifc", type: "familia", label: isEn ? "IT & Web (IFC)" : "البرمجة والشبكات (IFC)" },
      { id: "san", type: "familia", label: isEn ? "Healthcare (SAN)" : "الصحة (SAN)" },
      { id: "adg", type: "familia", label: isEn ? "Admin & Finance" : "الإدارة والمالية" },
      { id: "com", type: "familia", label: isEn ? "Commerce & Trade" : "التجارة واللوجستيات" },
      { id: "superior", type: "level", label: "Grado Superior" },
    ],
    [isEn]
  );

  const handleCopyAllFamilies = () => {
    const RLM = "\u200F";
    const LRM = "\u200E";
    const lines = groupedCyclesByFamily.map(({ family }, idx) => {
      if (isEn) {
        const enName = FP_FAMILIA_EN_MAP[family.id] || family.nameEs;
        return `${LRM}${idx + 1}. *${enName}* (${family.nameEs})`;
      }
      return `${RLM}${idx + 1}. *${family.nameAr}* (${LRM}${family.nameEs}${RLM})${RLM}`;
    });
    const footer = isEn
      ? `\n${LRM}These are the available Higher Vocational Training (Grado Superior) professional families, each offering multiple official specialties. Let us know which field interests you so we can share its detailed programmes.`
      : `\n${RLM}هذه هي المجالات المهنية المتاحة في التكوين المهني العالي (${LRM}Grado Superior${RLM})، ويندرج تحت كل مجال عدد من التخصصات الرسمية المعتمدة. يرجى اختيار المجال المناسب لنرسل لكم قائمة التخصصات التفصيلية الخاصة به.${RLM}`;
    copyToClipboard(
      [...lines, footer].join("\n"),
      "all_families",
      isEn
        ? `Copied ${groupedCyclesByFamily.length} FP families`
        : `تم نسخ ${groupedCyclesByFamily.length} مجالاً مهنياً`
    );
  };

  const handleCopyFamily = (family, cycles) => {
    const RLM = "\u200F";
    const LRM = "\u200E";
    if (isEn) {
      const enName = FP_FAMILIA_EN_MAP[family.id] || family.nameEs;
      const lines = [
        `${LRM}*${enName}* (${family.nameEs})`,
        "",
        ...cycles.map(
          (c, idx) => `${LRM}${idx + 1}. *${(FP_CYCLE_EN_MAP[c.id] || c.titleEs).trim()}* (${c.titleEs.trim()})`
        ),
      ];
      return copyToClipboard(
        lines.join("\n"),
        `fam_${family.id}`,
        `Copied ${family.nameEs} (${cycles.length})`
      );
    }
    const lines = [
      `${RLM}*${family.nameAr.trim()}* (${LRM}${family.nameEs.trim()}${RLM})${RLM}`,
      "",
      ...cycles.map(
        (c, idx) => `${RLM}${idx + 1}. *${c.titleAr.trim()}* (${LRM}${c.titleEs.trim()}${RLM})${RLM}`
      ),
    ];
    copyToClipboard(
      lines.join("\n"),
      `fam_${family.id}`,
      `تم نسخ ${family.nameAr} (${cycles.length} تخصص)`
    );
  };

  const totalMatches = filteredCycles.length + filteredCentres.length + matchingFamilias.length;

  return (
    <div className="space-y-3.5">
      {/* Compact Header & Unified Search Bar */}
      <AdminCard className="p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="hidden lg:block text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
            {isEn ? "Vocational Training (FP)" : "التكوين المهني (FP)"}
          </h2>

          <button
            type="button"
            onClick={() => setSystemGuideOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
          >
            <span>
              {isEn
                ? "Grades A–E (LO 3/2022) & Visa Rules (RD 1155/2024)"
                : "هيكل الدرجات A–E وإقامة الدراسة (RD 1155/2024)"}
            </span>
            {systemGuideOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {systemGuideOpen && (
          <div className="pt-2.5 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-2.5 text-xs">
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
            <div className="p-3 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-1">
              <div className="font-bold">
                {isEn
                  ? "Student Visa & Stay Rules (RD 1155/2024)"
                  : FP_SYSTEM_OVERVIEW.immigrationNoteRD1155_2024.title}
              </div>
              <div className="text-[#3C4043] dark:text-[#E8EAED] space-y-0.5">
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
          </div>
        )}

        {/* Unified Discovery Search + Filter Button */}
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
                  ? "Search FP programme (DAW, Nursing), centre (iLERNA), family, or city..."
                  : "ابحث عن تخصص مهني (DAW، تمريض)، مركز، مجال مهني، أو مدينة..."
              }
              className={`w-full h-11 sm:h-10 ${
                isEn ? "pl-10 pr-9" : "pr-10 pl-9"
              } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={isEn ? "Clear search" : "مسح البحث"}
                className={`absolute ${
                  isEn ? "right-3" : "left-3"
                } top-1/2 -translate-y-1/2 after:content-[''] after:absolute after:-inset-2 p-1 text-[#5F6368] hover:text-[#202124] dark:hover:text-white cursor-pointer touch-manipulation`}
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

        {/* Sector Tabs + Compact Quick Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 self-start">
            {[
              { id: "all", label: isEn ? "All" : "الكل" },
              { id: "public", label: isEn ? "Public" : "حكومي" },
              { id: "private", label: isEn ? "Private" : "خاص" },
            ].map((tab) => {
              const active = activeSector === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveSector(tab.id);
                    if (tab.id === "public") setModalityFilter("all");
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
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

          <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pe-2 flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickChips.map((chip) => {
              const active =
                chip.type === "familia"
                  ? familiaFilter === chip.id
                  : levelFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    if (chip.type === "familia") {
                      setFamiliaFilter((prev) => (prev === chip.id ? "all" : chip.id));
                    } else {
                      setLevelFilter((prev) => (prev === chip.id ? "all" : chip.id));
                    }
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF] font-semibold"
                      : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Inline Contextual Filters */}
        {filtersOpen && (
          <div className="hidden md:grid md:grid-cols-4 gap-2.5 pt-2.5 border-t border-[#E8EAED] dark:border-[#3C4043] items-center">
            <AdminSelect
              inModal
              value={familiaFilter}
              onChange={(e) => setFamiliaFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Family: All" : "المجال: الكل" },
                ...FP_FAMILIAS_26.map((f) => ({
                  value: f.id,
                  label: isEn ? FP_FAMILIA_EN_MAP[f.id] || f.nameEs : f.nameAr,
                })),
              ]}
            />
            <AdminSelect
              inModal
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Level: Grado Superior (All)" : "المستوى: Grado Superior (الكل)" },
                { value: "superior", label: isEn ? "Grado Superior (Higher)" : "Grado Superior (درجة عليا)" },
              ]}
            />
            <AdminSelect
              inModal
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              options={[
                { value: "all", label: isEn ? "Region: All" : "الإقليم: الكل" },
                ...regionOptions,
              ]}
            />
            {activeSector !== "public" ? (
              <AdminSelect
                inModal
                value={modalityFilter}
                onChange={(e) => setModalityFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "Modality: All" : "النمط: الكل" },
                  { value: "presencial", label: isEn ? "On-campus (Presencial)" : "حضوري (Presencial)" },
                  { value: "hybrid", label: isEn ? "Hybrid (Semipresencial)" : "هجين (Semipresencial)" },
                  { value: "online", label: isEn ? "Online (Visa Ineligible)" : "أونلاين (غير مؤهل للفيزا)" },
                ]}
              />
            ) : (
              <div className="flex justify-end">
                {activeFilterCount > 0 && (
                  <AdminButton variant="ghost" size="sm" onClick={resetAllFilters}>
                    {isEn ? "Reset Filters" : "إعادة الضبط"}
                  </AdminButton>
                )}
              </div>
            )}
          </div>
        )}
      </AdminCard>

      {/* Mobile Filter Bottom Sheet */}
      {filtersOpen && (
        <div
          className="md:hidden fixed inset-0 z-[115] bg-black/40 flex items-end overscroll-contain"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            dir={isEn ? "ltr" : "rtl"}
            className="w-full max-h-[85dvh] flex flex-col overflow-hidden rounded-t-2xl bg-white dark:bg-[#282A2C] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#E8EAED] dark:border-[#3C4043]">
              <span className="text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
                {isEn ? "Filter Vocational Training" : "تصفية التكوين المهني"}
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
              className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 space-y-3"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              <AdminSelect
                inModal
                label={isEn ? "Professional Family" : "المجال المهني"}
                value={familiaFilter}
                onChange={(e) => setFamiliaFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "All Professional Families" : "كل المجالات" },
                  ...FP_FAMILIAS_26.map((f) => ({
                    value: f.id,
                    label: isEn ? FP_FAMILIA_EN_MAP[f.id] || f.nameEs : f.nameAr,
                  })),
                ]}
              />
              <AdminSelect
                inModal
                label={isEn ? "Programme Level" : "مستوى البرنامج"}
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "Grado Superior (All)" : "Grado Superior (الكل)" },
                  { value: "superior", label: isEn ? "Grado Superior (Higher)" : "Grado Superior (درجة عليا)" },
                ]}
              />
              <AdminSelect
                inModal
                label={isEn ? "Region" : "الإقليم"}
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                options={[
                  { value: "all", label: isEn ? "All Regions" : "كل الأقاليم" },
                  ...regionOptions,
                ]}
              />
              {activeSector !== "public" && (
                <AdminSelect
                  inModal
                  label={isEn ? "Study Modality" : "نمط الحضور"}
                  value={modalityFilter}
                  onChange={(e) => setModalityFilter(e.target.value)}
                  options={[
                    { value: "all", label: isEn ? "All Modalities" : "كل الأنماط" },
                    { value: "presencial", label: isEn ? "On-campus (Presencial)" : "حضوري (Presencial)" },
                    { value: "hybrid", label: isEn ? "Hybrid (Semipresencial)" : "هجين (Semipresencial)" },
                    { value: "online", label: isEn ? "Online (Visa Ineligible)" : "أونلاين (غير مؤهل للفيزا)" },
                  ]}
                />
              )}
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
                {isEn ? `Show (${totalMatches})` : `عرض (${totalMatches})`}
              </AdminButton>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Master-Detail Split / Mobile Full-Width List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-3">
          {/* Matched FP Programmes Grouped by Professional Family (Collapsible Accordion) */}
          {groupedCyclesByFamily.length > 0 && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] overflow-hidden">
              <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                  <span className="truncate">
                    {isEn
                      ? `FP Families (${groupedCyclesByFamily.length}) · ${filteredCycles.length} Superior Cycles`
                      : `المجالات المهنية (${groupedCyclesByFamily.length}) · ${filteredCycles.length} تخصص درجة عليا`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyAllFamilies}
                  aria-label={isEn ? "Copy all family titles" : "نسخ عناوين كل المجالات"}
                  className="relative after:content-[''] after:absolute after:-inset-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] text-[#1967D2] dark:text-[#8AB4F8] hover:bg-[#E8F0FE] dark:hover:bg-[#3C4043] transition-colors cursor-pointer touch-manipulation shrink-0"
                >
                  {copiedKey === "all_families" ? (
                    <Check className="w-3 h-3 text-[#137333] dark:text-[#81C995]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>
                    {copiedKey === "all_families"
                      ? isEn
                        ? "Copied"
                        : "تم النسخ"
                      : isEn
                      ? "Copy all"
                      : "نسخ الكل"}
                  </span>
                </button>
              </div>

              {groupedCyclesByFamily.map(({ family, cycles }) => {
                const isExpanded =
                  autoExpandFamilies || Boolean(expandedFamilies[family.id]);
                const hasSelectedCycle = cycles.some(
                  (c) => activeRecord?.id === `fp_cyc_${c.id}`
                );
                const isFamilyCopied = copiedKey === `fam_${family.id}`;
                return (
                  <div key={family.id}>
                    <div
                      className={`w-full flex items-center justify-between gap-1 ${
                        isEn ? "pr-2.5" : "pl-2.5"
                      } transition-colors ${
                        hasSelectedCycle && !isExpanded
                          ? "bg-[#D3E3FD]/35 dark:bg-[#004A77]/45"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleFamily(family.id)}
                        className={`flex-1 min-w-0 px-4 py-3 min-h-[54px] flex items-center justify-between gap-2.5 ${
                          isEn ? "text-left pr-2" : "text-right pl-2"
                        } cursor-pointer`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED] truncate">
                            {isEn
                              ? FP_FAMILIA_EN_MAP[family.id] || family.nameEs
                              : family.nameAr}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            <bdi dir="ltr">{family.nameEs}</bdi> ·{" "}
                            <span className="font-mono font-medium">{family.code}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-[#E9EEF6] dark:bg-[#303134] text-[#1967D2] dark:text-[#8AB4F8]">
                            {cycles.length}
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
                        onClick={() => handleCopyFamily(family, cycles)}
                        aria-label={
                          isEn
                            ? `Copy ${family.nameEs} programmes`
                            : `نسخ تخصصات ${family.nameAr}`
                        }
                        title={
                          isEn
                            ? `Copy ${family.nameEs} (${cycles.length})`
                            : `نسخ ${family.nameAr} وتخصصاتها`
                        }
                        className="relative after:content-[''] after:absolute after:-inset-2 p-2 rounded-full text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E9EEF6] dark:hover:bg-[#303134] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] transition-colors cursor-pointer touch-manipulation shrink-0"
                      >
                        {isFamilyCopied ? (
                          <Check className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="bg-[#F8F9FA]/60 dark:bg-[#202124]/45 divide-y divide-[#F1F3F4] dark:divide-[#3C4043] border-t border-[#E8EAED] dark:border-[#3C4043]">
                        {cycles.map((cycle) => {
                          const recId = `fp_cyc_${cycle.id}`;
                          const isActive = activeRecord?.id === recId;
                          return (
                            <button
                              key={cycle.id}
                              type="button"
                              onClick={() => handleSelectRecord(recId)}
                              className={`w-full ps-6 pe-4 py-2.5 min-h-[52px] flex items-center justify-between gap-2.5 ${
                                isEn ? "text-left" : "text-right"
                              } transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-[#D3E3FD]/55 dark:bg-[#004A77]/70"
                                  : "hover:bg-white/80 dark:hover:bg-[#303134]/60"
                              }`}
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                                  {isEn ? FP_CYCLE_EN_MAP[cycle.id] || cycle.titleEs : cycle.titleAr}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                  {cycle.isRegulated && (
                                    <span className="inline-flex items-center gap-1 text-[#1967D2] dark:text-[#8AB4F8] font-semibold">
                                      <ShieldAlert className="w-3 h-3" /> {isEn ? "Regulated" : "منظم"} ·
                                    </span>
                                  )}
                                  <span dir={isEn ? "ltr" : "rtl"}>
                                    {isEn ? trEn(cycle.level, true) : renderFpCycleLevelAr(cycle.level)}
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

          {/* Matched Centres, Portals & RCD Campuses */}
          {filteredCentres.length > 0 && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] overflow-hidden">
              <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] flex items-center gap-1.5 text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                <Building2 className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>{isEn ? `Centres & Portals · ${filteredCentres.length}` : `المراكز والبوابات · ${filteredCentres.length}`}</span>
              </div>
              {filteredCentres.map((item) => {
                const isActive = activeRecord?.id === item.recId;
                return (
                  <button
                    key={item.recId}
                    type="button"
                    onClick={() => handleSelectRecord(item.recId)}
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
                        {item.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {item.status && <VerificationBadge status={item.status} lang={lang} />}
                        <span className="truncate">{item.metaLine}</span>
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

          {/* Contextual Matching Professional Families (shown when searching/filtering by family) */}
          {matchingFamilias.length > 0 && (
            <AdminCard className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043] overflow-hidden">
              <div className="px-4 py-2 bg-[#F8F9FA] dark:bg-[#202124] text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                {isEn ? `Professional Families · ${matchingFamilias.length}` : `المجالات المهنية · ${matchingFamilias.length}`}
              </div>
              {matchingFamilias.map((f) => {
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
                    <span className="font-mono text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                      {f.code}
                    </span>
                  </button>
                );
              })}
            </AdminCard>
          )}

          {totalMatches === 0 && (
            <AdminCard className="p-6 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6] space-y-2">
              <div>{isEn ? "No matching vocational programmes or centres." : "لا توجد برامج أو مراكز مطابقة."}</div>
              {activeFilterCount > 0 && (
                <AdminButton variant="secondary" size="sm" onClick={resetAllFilters}>
                  {isEn ? "Reset Filters" : "إعادة الضبط"}
                </AdminButton>
              )}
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
              {isEn ? "Select a vocational programme or centre." : "اختر تخصصاً مهنياً أو مركزاً."}
            </AdminCard>
          )}
        </div>
      </div>

      {/* Dedicated Mobile Fullscreen Detail Overlay */}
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
                ? "Vocational Training"
                : "التكوين المهني"
            }
            onClose={handleMobileBack}
            onSelectRecordId={(id) => handleSelectRecord(id, true)}
          />
        </div>
      )}
    </div>
  );
}
