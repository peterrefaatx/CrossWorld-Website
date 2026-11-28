import React, { useState, useMemo, useEffect, useRef } from "react";
import { Search, Landmark, Building2, Wrench, FileCheck2, GraduationCap, X, ArrowLeft } from "lucide-react";
import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  DEGREE_PROGRAMS_CATALOG,
} from "@/data/datacenter/universitiesData";
import { FP_CYCLES_CATALOG, FP_PRIVATE_CENTERS } from "@/data/datacenter/fpData";
import { EQUIVALENCY_COUNTRIES } from "@/data/datacenter/equivalencyCountries";

export function DataCenterCommandModal({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        degrees: DEGREE_PROGRAMS_CATALOG.slice(0, 5),
        fpCycles: FP_CYCLES_CATALOG.slice(0, 4),
        countries: EQUIVALENCY_COUNTRIES.slice(0, 4),
        universities: [],
      };
    }

    const matchText = (...fields) =>
      fields.some((f) => f && String(f).toLowerCase().includes(q));

    return {
      degrees: DEGREE_PROGRAMS_CATALOG.filter((d) =>
        matchText(d.titleAr, d.titleEs, d.branch, ...(d.aliases || []))
      ).slice(0, 6),
      fpCycles: FP_CYCLES_CATALOG.filter((c) =>
        matchText(c.titleAr, c.titleEs, c.familiaEs, ...(c.aliases || []))
      ).slice(0, 5),
      universities: [
        ...SPANISH_PUBLIC_UNIVERSITIES.map((u) => ({ ...u, sector: "public" })),
        ...SPANISH_PRIVATE_UNIVERSITIES.map((u) => ({ ...u, sector: "private" })),
      ]
        .filter((u) => matchText(u.nameAr, u.nameEs, u.acronym, u.city, u.regionEs))
        .slice(0, 6),
      fpCenters: FP_PRIVATE_CENTERS.filter((c) =>
        matchText(c.nameAr, c.nameEs, c.cities)
      ).slice(0, 3),
      countries: EQUIVALENCY_COUNTRIES.filter((c) =>
        matchText(c.nameAr, c.nameEs, c.regionGroup)
      ).slice(0, 5),
    };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-3 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#DADCE0] dark:border-[#3C4043]">
          <Search className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث فوراً: طب، Medicina، DAW، برمجة، مصر، السعودية، Complutense، IE..."
            className="flex-1 bg-transparent text-sm text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-[#5F6368]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {results.degrees?.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                التخصصات الجامعية (ابحث بالتخصص)
              </div>
              {results.degrees.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    onNavigate(`/datacenter/public-universities?q=${encodeURIComponent(d.titleEs)}`)
                  }
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GraduationCap className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                        {d.titleAr} — <bdi dir="ltr">{d.titleEs}</bdi>
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {d.isRegulated ? "تخصص منظم" : "غير منظم"} · {d.publicUniversityIds.length} حكومية · {d.privateUniversityIds.length} خاصة
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.universities?.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                الجامعات
              </div>
              {results.universities.map((u) => (
                <button
                  key={`${u.sector}-${u.id}`}
                  type="button"
                  onClick={() =>
                    onNavigate(
                      `/datacenter/${
                        u.sector === "public" ? "public-universities" : "private-universities"
                      }?q=${encodeURIComponent(u.acronym)}`
                    )
                  }
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {u.sector === "public" ? (
                      <Landmark className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995] shrink-0" />
                    ) : (
                      <Building2 className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {u.nameAr} (<bdi dir="ltr">{u.acronym}</bdi>)
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {u.sector === "public" ? "جامعة حكومية" : "جامعة خاصة"} · {u.city}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.fpCycles?.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                دورات التكوين المهني (FP)
              </div>
              {results.fpCycles.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    onNavigate(`/datacenter/public-fp?q=${encodeURIComponent(c.titleEs)}`)
                  }
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Wrench className="w-4 h-4 text-[#F29900] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {c.titleAr} — <bdi dir="ltr">{c.titleEs}</bdi>
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {c.level} · {c.isRegulated ? "منظم" : "غير منظم"}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.countries?.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                معادلة الشهادات حسب الدولة
              </div>
              {results.countries.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    onNavigate(`/datacenter/equivalency?country=${encodeURIComponent(c.id)}`)
                  }
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-right transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileCheck2 className="w-4 h-4 text-[#1E8E3E] dark:text-[#81C995] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {c.nameAr} (<bdi dir="ltr">{c.nameEs}</bdi>)
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {c.legalizationLabel}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
