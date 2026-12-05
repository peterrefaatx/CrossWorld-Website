import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { useDataCenterStore } from "./useDataCenterStore";

/**
 * Normalizes verbose Spanish campus/city labels for compact scanning.
 */
export function cleanCityLabel(rawCity) {
  if (!rawCity) return "";
  const firstPart = String(rawCity).split("/")[0].trim();
  const parenMatch = firstPart.match(/\(([^)]+)\)/);
  if (parenMatch && firstPart.length > 22) {
    return parenMatch[1].trim();
  }
  return firstPart;
}

/**
 * Region-grouped collapsible directory aligned with /islamworld & /tasks surfaces.
 */
export function UniversityRegionList({
  universities = [],
  sector = "public",
  activeId = null,
  onSelect,
  compactThreshold = 10,
  lang: langProp,
}) {
  const { lang: storeLang } = useDataCenterStore();
  const isEn = (langProp || storeLang) === "en";
  const [filterText, setFilterText] = useState("");
  const [expandedRegions, setExpandedRegions] = useState({});

  const isPrivate = sector === "private";

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter((u) => {
      const hay = `${u.nameAr || ""} ${u.nameEs || ""} ${u.acronym || ""} ${u.city || ""} ${u.regionEs || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [universities, filterText]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const u of filtered) {
      const key = u.regionEs || (isEn ? "Other" : "أخرى");
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(u);
    }
    return Array.from(map.entries())
      .map(([region, items]) => ({ region, items }))
      .sort((a, b) => b.items.length - a.items.length || a.region.localeCompare(b.region));
  }, [filtered, isEn]);

  if (!universities.length) {
    return (
      <div className="px-3 py-4 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs text-[#5F6368] dark:text-[#9AA0A6] text-center">
        {isEn
          ? "No universities listed for this track in this sector."
          : "لا توجد جامعات مدرجة لهذا المسار في هذا القطاع."}
      </div>
    );
  }

  const autoExpandAll = Boolean(filterText.trim()) || groups.length <= 2;

  const isRegionOpen = (region, idx) => {
    if (autoExpandAll) return true;
    if (expandedRegions[region] !== undefined) return expandedRegions[region];
    return idx === 0;
  };

  const toggleRegion = (region, idx) => {
    const current = isRegionOpen(region, idx);
    setExpandedRegions((prev) => ({ ...prev, [region]: !current }));
  };

  const toggleAll = () => {
    const anyCollapsed = groups.some((g, idx) => !isRegionOpen(g.region, idx));
    const next = {};
    groups.forEach((g) => {
      next[g.region] = anyCollapsed;
    });
    setExpandedRegions(next);
  };

  return (
    <div className="space-y-2">
      {universities.length > compactThreshold && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className={`w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] absolute ${
                isEn ? "left-3" : "right-3"
              } top-1/2 -translate-y-1/2 pointer-events-none`}
            />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={
                isEn
                  ? "Filter by university, acronym (UCM), city, or region..."
                  : "ابحث بالجامعة أو الرمز أو المدينة..."
              }
              className={`w-full h-9 ${
                isEn ? "pl-8 pr-3" : "pr-8 pl-3"
              } rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
            />
          </div>
          {groups.length > 2 && !filterText.trim() && (
            <button
              type="button"
              onClick={toggleAll}
              className="h-9 px-3 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[11px] font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] shrink-0 cursor-pointer"
            >
              {groups.some((g, i) => !isRegionOpen(g.region, i))
                ? isEn
                  ? "Expand All"
                  : "فتح الكل"
                : isEn
                ? "Collapse All"
                : "طي الكل"}
            </button>
          )}
        </div>
      )}

      {/* Clean Borderless Google Workspace Groups */}
      <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#282A2C] divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
        {groups.length === 0 ? (
          <div className="p-4 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
            {isEn ? "No matching universities found." : "لا توجد جامعة مطابقة لعبارة البحث."}
          </div>
        ) : (
          groups.map((grp, idx) => {
            const open = isRegionOpen(grp.region, idx);
            return (
              <div key={grp.region}>
                <button
                  type="button"
                  onClick={() => toggleRegion(grp.region, idx)}
                  className={`w-full px-3.5 py-2.5 bg-[#F8F9FA] dark:bg-[#202124] hover:bg-[#E1E8F5]/60 dark:hover:bg-[#303134] flex items-center justify-between gap-2 ${
                    isEn ? "text-left" : "text-right"
                  } transition-colors cursor-pointer`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 transition-transform duration-150 ${
                        open ? "" : isEn ? "-rotate-90" : "rotate-90"
                      }`}
                    />
                    <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                      <bdi dir="ltr">{grp.region}</bdi>
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums shrink-0">
                    {grp.items.length}
                  </span>
                </button>

                {open && (
                  <div className="divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
                    {grp.items.map((u) => {
                      const isActive = activeId === u.id;
                      const cityText = cleanCityLabel(u.city);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => onSelect?.(u)}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                            isEn ? "text-left" : "text-right"
                          } transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#D3E3FD]/60 dark:bg-[#004A77]/70"
                              : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                              {isEn ? u.nameEs : u.nameAr}
                            </div>
                            <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                              <bdi dir="auto">{isEn ? u.city : u.nameEs}</bdi>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {cityText && (
                              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                                <MapPin className="w-3 h-3 shrink-0 opacity-75" />
                                <bdi dir="ltr">{cityText}</bdi>
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold ${
                                isActive
                                  ? "bg-[#1A73E8] text-white"
                                  : isPrivate
                                  ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
                                  : "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]"
                              }`}
                            >
                              <bdi dir="ltr">{u.acronym}</bdi>
                            </span>
                            {isEn ? (
                              <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                            ) : (
                              <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
