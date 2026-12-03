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
} from "lucide-react";
import { searchAndFilterRecords, groupSearchResults } from "./searchIndex";
import { useDataCenterStore } from "./useDataCenterStore";

function TypeIcon({ type }) {
  const cls = "w-4 h-4 shrink-0";
  if (type === "public_university") return <Landmark className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "private_university") return <Building2 className={`${cls} text-[#1967D2] dark:text-[#C2E7FF]`} />;
  if (type === "degree") return <GraduationCap className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type.startsWith("fp") || type.includes("_fp")) return <Wrench className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  if (type === "country") return <FileCheck2 className={`${cls} text-[#137333] dark:text-[#81C995]`} />;
  if (type === "profession") return <ShieldAlert className={`${cls} text-[#B06000] dark:text-[#FDD663]`} />;
  if (type === "admission_calendar") return <Calendar className={`${cls} text-[#1A73E8] dark:text-[#8AB4F8]`} />;
  return <BookOpen className={`${cls} text-[#5F6368] dark:text-[#9AA0A6]`} />;
}

export function DataCenterCommandModal({ open, onClose, onNavigate }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const { recentRecords, trackView, trackQuery } = useDataCenterStore();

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
      className="fixed inset-0 z-[120] flex items-start justify-center px-3 bg-black/60 backdrop-blur-xs"
      style={{ paddingTop: "max(3.5rem, calc(1rem + env(safe-area-inset-top, 0px)))" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#282A2C] border-0 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E8EAED] dark:border-[#3C4043]">
          <Search className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="بحث فوري (عربي / إسباني / إنجليزي): Medicina، تمريض، DAW، مصر، 1074/2026..."
            className="flex-1 bg-transparent text-sm text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-[#5F6368] cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-full text-[11px] bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-3">
          {!query.trim() && recentRecords.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                المعاينة مؤخراً
              </div>
              {recentRecords.slice(0, 5).map((item) => {
                const idx = flatItems.findIndex((f) => f.id === item.id);
                return (
                  <button
                    key={`recent-${item.id}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-right cursor-pointer ${
                      idx === activeIndex
                        ? "bg-[#D3E3FD]/60 dark:bg-[#004A77]/70"
                        : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TypeIcon type={item.type} />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate text-[#202124] dark:text-[#E8EAED]">{item.titleAr}</div>
                        <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                          {item.categoryLabel} {item.location ? `· ${item.location}` : ""}
                        </div>
                      </div>
                    </div>
                    <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              لا توجد نتائج مطابقة لـ &quot;{query}&quot;
            </div>
          ) : (
            grouped.map((grp) => (
              <div key={grp.type} className="space-y-1">
                <div className="px-2 text-[11px] font-bold text-[#5F6368] dark:text-[#9AA0A6]">
                  {grp.label} ({grp.items.length})
                </div>
                {grp.items.slice(0, query.trim() ? 8 : 5).map((item) => {
                  const idx = flatItems.findIndex((f) => f.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-right transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? "bg-[#D3E3FD]/60 dark:bg-[#004A77]/70"
                          : "hover:bg-[#F8F9FA] dark:hover:bg-[#303134]/60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <TypeIcon type={item.type} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                            {item.titleAr}{" "}
                            {item.titleEs && item.titleEs !== item.titleAr && (
                              <span className="opacity-70">
                                — <bdi dir="ltr">{item.titleEs}</bdi>
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                            {item.location ? `${item.location} · ` : ""}
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <ArrowLeft className="w-3.5 h-3.5 text-[#5F6368] shrink-0" />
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
