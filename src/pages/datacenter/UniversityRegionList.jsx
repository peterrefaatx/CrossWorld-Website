import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useDataCenterStore } from "./useDataCenterStore";
import { trEn } from "./dcDataTranslations";

/**
 * Normalizes verbose Spanish campus/city labels for compact scanning.
 */
export function cleanCityLabel(rawCity, isEn = false) {
  if (!rawCity) return "";
  const localized = trEn(rawCity, isEn);
  const firstPart = String(localized).split("/")[0].trim();
  const parenMatch = firstPart.match(/\(([^)]+)\)/);
  if (parenMatch && firstPart.length > 22) {
    return parenMatch[1].trim();
  }
  return firstPart;
}

/**
 * Flat, immediately-scannable university directory without nested search inputs or accordions.
 */
export function UniversityRegionList({
  universities = [],
  sector = "public",
  activeId = null,
  onSelect,
  lang: langProp,
}) {
  const { lang: storeLang } = useDataCenterStore();
  const isEn = (langProp || storeLang) === "en";
  const isPrivate = sector === "private";

  const sorted = useMemo(
    () =>
      [...universities].sort((a, b) =>
        (isEn ? a.nameEs : a.nameAr).localeCompare(isEn ? b.nameEs : b.nameAr)
      ),
    [universities, isEn]
  );

  if (!sorted.length) {
    return (
      <div className="px-3 py-4 rounded-xl bg-[#F8F9FA] dark:bg-[#081726] text-xs text-[#5F6368] dark:text-[#94ADC7] text-center">
        {isEn
          ? "No universities listed for this track in this sector."
          : "لا توجد جامعات مدرجة لهذا المسار في هذا القطاع."}
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden bg-[#F8F9FA] dark:bg-[#081726] divide-y divide-[#E8EAED] dark:divide-[#213D5D]">
      {sorted.map((u) => {
        const isActive = activeId === u.id;
        const cityText = cleanCityLabel(u.city, isEn);
        return (
          <button
            key={u.id}
            type="button"
            aria-current={isActive ? "true" : undefined}
            aria-label={`${isEn ? u.nameEs : u.nameAr}${cityText ? ` (${cityText})` : ""}`}
            onClick={() => onSelect?.(u)}
            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 ${
              isEn ? "text-left" : "text-right"
            } transition-colors cursor-pointer ${
              isActive
                ? "bg-[#D3E3FD]/60 dark:bg-[#0E4B82]/70"
                : "hover:bg-[#E1E8F5]/50 dark:hover:bg-[#162C46]/60"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#202124] dark:text-[#E8F0F8] truncate">
                {isEn ? u.nameEs : u.nameAr}
              </div>
              <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] truncate flex items-center gap-1">
                <span>
                  {cityText ? `${cityText} · ` : ""}
                  {u.regionEs}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {cityText && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                  <MapPin className="w-3 h-3 shrink-0 opacity-75" />
                  <bdi dir="ltr">{cityText}</bdi>
                </span>
              )}
              <span
                className={`font-mono text-[11px] font-semibold ${
                  isActive
                    ? "text-[#1A73E8] dark:text-[#C2E7FF]"
                    : isPrivate
                    ? "text-[#B06000] dark:text-[#FDD663]"
                    : "text-[#1967D2] dark:text-[#8AB4F8]"
                }`}
              >
                <bdi dir="ltr">{u.acronym}</bdi>
              </span>
              {isEn ? (
                <ChevronRight className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#94ADC7] shrink-0" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#94ADC7] shrink-0" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
