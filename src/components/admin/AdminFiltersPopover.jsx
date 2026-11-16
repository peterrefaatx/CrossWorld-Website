import React, { useState, useRef, useEffect } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { AdminDropdown } from "./AdminDropdown";

export function AdminFiltersPopover({
  filters = [],
  className = "",
  align = "right",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const { isDark } = useAdminTheme();

  // Calculate active filter count (how many filters differ from defaultValue)
  const activeCount = filters.filter((f) => {
    const def = f.defaultValue !== undefined ? f.defaultValue : "all";
    return f.value && f.value !== def;
  }).length;

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Escape to close
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleResetAll = () => {
    filters.forEach((f) => {
      const def = f.defaultValue !== undefined ? f.defaultValue : "all";
      if (f.onChange && f.value !== def) {
        f.onChange(def);
      }
    });
  };

  return (
    <div ref={containerRef} className={`relative inline-block font-gsc shrink-0 ${className}`}>
      {/* Unified Filter Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`h-10 px-3 sm:px-3.5 inline-flex items-center justify-center gap-2 rounded-xl transition-all cursor-pointer select-none border-0 shadow-xs bg-white dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#F8FAFD] dark:hover:bg-[#3C4043] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 ${
          isOpen ? "ring-2 ring-[#1A73E8]/30 dark:ring-[#8AB4F8]/40 bg-[#F8FAFD] dark:bg-[#3C4043]" : ""
        }`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        title="Filter options"
      >
        <div className="relative flex items-center justify-center">
          <Filter className="w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
          {activeCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#1A73E8] dark:bg-[#8AB4F8] ring-2 ring-white dark:ring-[#303134]" />
          )}
        </div>
        <span className="text-xs font-medium hidden sm:inline">Filters</span>
        {activeCount > 0 && (
          <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-medium bg-[#E8F0FE] text-[#1A73E8] dark:bg-[#004A77] dark:text-[#C2E7FF]">
            {activeCount}
          </span>
        )}
      </button>

      {/* Popover Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`absolute top-[calc(100%+8px)] ${
              align === "right" ? "right-0" : "left-0"
            } z-[9999] w-[min(92vw,320px)] p-3.5 rounded-2xl bg-white dark:bg-[#282A2C] border-0 shadow-2xl shadow-black/15 font-gsc space-y-3.5`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#F0F4F9] dark:border-[#35373A]">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6]" />
                <span className="font-semibold text-xs text-[#202124] dark:text-[#E8EAED]">
                  Filter Options
                </span>
                {activeCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-medium bg-[#E8F0FE] text-[#1A73E8] dark:bg-[#004A77] dark:text-[#C2E7FF]">
                    {activeCount} active
                  </span>
                )}
              </div>

              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Filter Items */}
            <div className="space-y-3">
              {filters.map((filter) => (
                <div key={filter.id} className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#5F6368] dark:text-[#9AA0A6]">
                    {filter.label}
                  </label>
                  <AdminDropdown
                    value={filter.value}
                    onChange={(val) => {
                      filter.onChange(val);
                    }}
                    options={filter.options}
                    placeholder={filter.placeholder || `Select ${filter.label}...`}
                    size="sm"
                    className="w-full"
                  />
                </div>
              ))}
            </div>

            {/* Done button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2 text-xs font-semibold rounded-xl bg-[#F0F4F9] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E1E8F5] dark:hover:bg-[#3C4043] transition-colors cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
