import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Landmark,
  Building2,
  Wrench,
  FileCheck2,
  GraduationCap,
  ShieldAlert,
  Calendar,
  BookOpen,
  X,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { searchAndFilterRecords, groupSearchResults } from "./searchIndex";
import { useDataCenterStore } from "./useDataCenterStore";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";
import {
  CATEGORY_LABELS_EN,
  getRecordDisplayTitle,
  getRecordLocationLabel,
  getRecordDescriptionLabel,
} from "./dcI18n";

function TypeIcon({ type }) {
  const cls = "w-4 h-4 shrink-0";
  if (type === "public_university") return <Landmark className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "private_university") return <Building2 className={`${cls} text-[#1967D2] dark:text-[#C2E7FF]`} />;
  if (type === "degree") return <GraduationCap className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type.startsWith("fp") || type.includes("_fp")) return <Wrench className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "country") return <FileCheck2 className={`${cls} text-[#137333] dark:text-[#81C995]`} />;
  if (type === "profession") return <ShieldAlert className={`${cls} text-[#B06000] dark:text-[#FDD663]`} />;
  if (type === "admission_calendar") return <Calendar className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  return <BookOpen className={`${cls} text-[#5F6368] dark:text-[#94ADC7]`} />;
}

export function DataCenterCommandModal({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const modalRef = useRef(null);
  const backdropRef = useRef(null);
  const { lang, isEn, recentRecords, trackView, trackQuery } = useDataCenterStore();
  useBodyScrollLock(open);
  useOverlayHistory(open, onClose);
  useSwipeDismiss({
    enabled: open,
    direction: "down",
    containerRef: modalRef,
    backdropRef,
    onDismiss: onClose,
    maxWidthPx: 639,
  });

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const grouped = useMemo(() => {
    if (!query.trim()) {
      const defaults = searchAndFilterRecords({ query: "" }).slice(0, 14);
      return groupSearchResults(defaults);
    }
    const matches = searchAndFilterRecords({ query });
    return groupSearchResults(matches);
  }, [query]);

  const flatItems = useMemo(() => {
    if (!query.trim() && recentRecords.length > 0) {
      return [...recentRecords.slice(0, 5), ...grouped.flatMap((g) => g.items.slice(0, 5))];
    }
    return grouped.flatMap((g) => g.items.slice(0, 8));
  }, [query, grouped, recentRecords]);

  const handleSelect = (record) => {
    if (query.trim().length >= 2) trackQuery(query.trim());
    trackView(record.id);
    onNavigate(`/datacenter?q=${encodeURIComponent(query.trim())}&record=${encodeURIComponent(record.id)}`);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0));
      } else if (e.key === "Enter" && flatItems[activeIndex]) {
        e.preventDefault();
        handleSelect(flatItems[activeIndex]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, flatItems, activeIndex]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      dir={isEn ? "ltr" : "rtl"}
      className="fixed inset-0 z-[120] flex items-start justify-center px-3 bg-black/60 backdrop-blur-xs overscroll-contain"
      style={{ paddingTop: "max(3.5rem, calc(1rem + env(safe-area-inset-top, 0px)))" }}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0F2136] border-0 shadow-2xl overflow-hidden animate-mobile-sheet sm:animate-google-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          data-swipe-handle
          className="sm:hidden flex justify-center pt-2 pb-0.5 cursor-grab active:cursor-grabbing touch-none"
        >
          <span className="w-10 h-1 rounded-full bg-[#DADCE0] dark:bg-[#5F6368]" />
        </div>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E8EAED] dark:border-[#213D5D] focus-within:ring-2 focus-within:ring-inset focus-within:ring-[#1A73E8]/35 dark:focus-within:ring-[#8AB4F8]/40">
          <Search className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              isEn
                ? "Instant search (AR / ES / EN): Medicina, Nursing, DAW, Egypt..."
                : "بحث فوري (عربي / إسباني / إنجليزي): Medicina، تمريض، DAW، مصر..."
            }
            className="flex-1 bg-transparent border-0 shadow-none text-sm text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] focus:outline-none focus:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="relative after:content-[''] after:absolute after:-inset-2.5 p-1 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#162C46] text-[#5F6368] cursor-pointer touch-manipulation"
              aria-label={isEn ? "Clear search" : "مسح البحث"}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="relative after:content-[''] after:absolute after:-inset-2 px-2.5 py-1 rounded-full text-[11px] bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7] cursor-pointer touch-manipulation"
          >
            Esc
          </button>
        </div>

        <div
          className="max-h-[65dvh] min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-3 space-y-3"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {!query.trim() && recentRecords.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#94ADC7]">
                {isEn ? "Recently Viewed" : "المعاينة مؤخراً"}
              </div>
              {recentRecords.slice(0, 5).map((item) => {
                const idx = flatItems.findIndex((f) => f.id === item.id);
                const displayTitle = getRecordDisplayTitle(item, lang);
                const locLabel = getRecordLocationLabel(item, lang);
                const catLabel = isEn
                  ? CATEGORY_LABELS_EN[item.type] || item.categoryLabel
                  : item.categoryLabel;
                return (
                  <button
                    key={`recent-${item.id}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl ${
                      isEn ? "text-left" : "text-right"
                    } cursor-pointer ${
                      idx === activeIndex
                        ? "bg-[#D3E3FD]/60 dark:bg-[#0E4B82]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#162C46]/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TypeIcon type={item.type} />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate text-[#202124] dark:text-[#E8F0F8]">
                          {displayTitle}
                        </div>
                        <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] truncate">
                          {catLabel} {locLabel ? `· ${locLabel}` : ""}
                        </div>
                      </div>
                    </div>
                    {isEn ? (
                      <ArrowRight className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                    ) : (
                      <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5F6368] dark:text-[#94ADC7]">
              {isEn
                ? `No matching results for "${query}"`
                : `لا توجد نتائج مطابقة لـ "${query}"`}
            </div>
          ) : (
            grouped.map((grp) => (
              <div key={grp.type} className="space-y-1">
                <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#94ADC7]">
                  {isEn ? CATEGORY_LABELS_EN[grp.type] || grp.label : grp.label} ({grp.items.length})
                </div>
                {grp.items.slice(0, query.trim() ? 8 : 5).map((item) => {
                  const idx = flatItems.findIndex((f) => f.id === item.id);
                  const displayTitle = getRecordDisplayTitle(item, lang);
                  const locLabel = getRecordLocationLabel(item, lang);
                  const descLabel = getRecordDescriptionLabel(item, lang);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl ${
                        isEn ? "text-left" : "text-right"
                      } transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? "bg-[#D3E3FD]/60 dark:bg-[#0E4B82]/70"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#162C46]/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TypeIcon type={item.type} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#202124] dark:text-[#E8F0F8] truncate">
                            {displayTitle}{" "}
                            {item.titleEs && item.titleEs !== displayTitle && (
                              <span className="opacity-70">
                                — <bdi dir="ltr">{item.titleEs}</bdi>
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7] truncate">
                            {locLabel ? `${locLabel} · ` : ""}
                            {descLabel}
                          </div>
                        </div>
                      </div>
                      {isEn ? (
                        <ArrowRight className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                      ) : (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
