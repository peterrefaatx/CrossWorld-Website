import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

/**
 * High-end Custom Dropdown for Admin Panel
 * Matches the Email Lists & Campaigns modal aesthetic (Nordic Slate, Linear Zinc, Warm Ceramic)
 */
export function AdminDropdown({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  variant = "default", // "default" | "pill" | "filter"
  size = "sm", // "xs" | "sm" | "md"
  disabled = false,
  required = false,
  className = "",
  align = "left", // "left" | "right"
  label,
  id,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const { adminTheme } = useAdminTheme();

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen]);

  // Find currently selected option
  const selectedOption = options.find((opt) =>
    typeof opt === "object" ? opt.value === value : opt === value
  );

  const getDisplayLabel = () => {
    if (!selectedOption) return placeholder;
    if (typeof selectedOption === "object") {
      return selectedOption.label || selectedOption.shortLabel || selectedOption.value;
    }
    return selectedOption;
  };

  // Theme palettes
  const themeStyles = {
    zinc: {
      border: "border-[#DADCE0]",
      borderHover: "hover:border-[#1A73E8]",
      focusRing: "focus:ring-2 focus:ring-[#1A73E8]/20 focus:border-[#1A73E8]",
      bgTrigger: "bg-white text-[#202124]",
      textPrimary: "text-[#202124]",
      textSecondary: "text-[#5F6368]",
      textMuted: "text-[#5F6368]",
      popoverBg: "bg-white",
      popoverBorder: "border-[#DADCE0]",
      popoverShadow: "shadow-[0_4px_24px_rgba(60,64,67,0.2)]",
      itemHover: "hover:bg-[#F1F3F4] text-[#202124]",
      itemActive: "bg-[#E8F0FE] text-[#1A73E8] font-medium",
      badgeBg: "bg-[#F1F3F4] text-[#3C4043] border-[#DADCE0]",
    },
    dark: {
      border: "border-[#3C4043]",
      borderHover: "hover:border-[#8AB4F8]",
      focusRing: "focus:ring-2 focus:ring-[#8AB4F8]/20 focus:border-[#8AB4F8]",
      bgTrigger: "bg-[#202124] text-[#E8EAED]",
      textPrimary: "text-[#E8EAED]",
      textSecondary: "text-[#9AA0A6]",
      textMuted: "text-[#9AA0A6]",
      popoverBg: "bg-[#202124]",
      popoverBorder: "border-[#3C4043]",
      popoverShadow: "shadow-[0_8px_30px_rgba(0,0,0,0.6)]",
      itemHover: "hover:bg-[#282A2C] text-[#E8EAED]",
      itemActive: "bg-[#004A77] text-[#C2E7FF] font-medium",
      badgeBg: "bg-[#282A2C] text-[#BDC1C6] border-[#3C4043]",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  // Size configurations
  const sizeClasses = {
    xs: "text-[11px] py-1 px-2.5 gap-1.5",
    sm: "text-xs py-1.5 px-3 gap-2",
    md: "text-xs py-2 px-3.5 gap-2.5",
  };

  // Status text color for variant="pill" (no container box, just the word and arrow)
  const getStatusTextColor = (val) => {
    const v = String(val || "").toLowerCase();
    const isDark = adminTheme === "dark";
    if (v === "new") return isDark ? "text-rose-400 hover:text-rose-300" : "text-rose-600 hover:text-rose-700";
    if (v === "pending") return isDark ? "text-amber-400 hover:text-amber-300" : "text-amber-600 hover:text-amber-700";
    if (v === "read") return isDark ? "text-zinc-400 hover:text-zinc-300" : "text-zinc-500 hover:text-zinc-700";
    if (v === "replied") return isDark ? "text-zinc-200 hover:text-zinc-100" : "text-zinc-800 hover:text-zinc-900";
    if (v === "done" || v === "paid" || v.includes("paid") || v.includes("one-time")) {
      return isDark ? "text-emerald-400 hover:text-emerald-300" : "text-emerald-600 hover:text-emerald-700";
    }
    return isDark ? "text-zinc-200 hover:text-zinc-100" : "text-zinc-800 hover:text-zinc-900";
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${isOpen ? "z-30" : ""} ${className}`}
      id={id}
    >
      {label && (
        <label className={`block text-xs font-medium mb-1.5 ${th.textSecondary}`}>
          {label}
          {required && <span className="text-[#D93025] ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      {variant === "pill" ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer select-none bg-transparent border-0 p-0 ${getStatusTextColor(
            value
          )} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="truncate">
            {getDisplayLabel()}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 shrink-0 opacity-70 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`w-full inline-flex items-center justify-between font-medium rounded-lg border transition-all cursor-pointer select-none shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
            sizeClasses[size] || sizeClasses.sm
          } ${th.bgTrigger} ${th.border} ${th.borderHover} ${
            isOpen ? `${th.focusRing} ring-2 ring-zinc-900/10 dark:ring-zinc-600/20` : ""
          } ${disabled ? "opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-zinc-900" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            {selectedOption?.icon && (
              typeof selectedOption.icon === "function" ? (
                <selectedOption.icon className={`w-3.5 h-3.5 shrink-0 ${th.textMuted}`} />
              ) : (
                selectedOption.icon
              )
            )}
            {selectedOption?.dot && (
              <span className={`w-2 h-2 rounded-full shrink-0 ${selectedOption.dot}`} />
            )}
            <span className={`truncate text-xs ${value ? th.textPrimary : th.textMuted}`}>
              {getDisplayLabel()}
            </span>
            {selectedOption?.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${th.badgeBg}`}
              >
                {selectedOption.count}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 ${th.textMuted} transition-transform duration-150 shrink-0 ml-2 ${
              isOpen ? "rotate-180 text-zinc-900 dark:text-zinc-100" : ""
            }`}
          />
        </button>
      )}

      {/* Floating Animated Popover Menu */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute z-50 mt-1.5 min-w-full sm:min-w-[190px] max-w-[calc(100vw-2rem)] sm:max-w-md rounded-xl border p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100 ${
            align === "right" ? "right-0" : "left-0"
          } ${th.popoverBg} ${th.popoverBorder} ${th.popoverShadow}`}
        >
          <div className="max-h-60 overflow-y-auto space-y-0.5 text-xs py-0.5 no-scrollbar">
            {options.map((opt) => {
              const optValue = typeof opt === "object" ? opt.value : opt;
              const optLabel = typeof opt === "object" ? opt.label : opt;
              const isSelected = optValue === value;
              const optCount = typeof opt === "object" ? opt.count : undefined;
              const optDot = typeof opt === "object" ? opt.dot : undefined;
              const OptIcon = typeof opt === "object" ? opt.icon : undefined;

              return (
                <button
                  key={String(optValue)}
                  type="button"
                  onClick={() => {
                    onChange(optValue);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 sm:py-1.5 rounded-lg text-left transition-colors cursor-pointer select-none group min-h-[36px] ${
                    isSelected ? th.itemActive : th.itemHover
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {optDot && (
                      <span className={`w-2 h-2 rounded-full shrink-0 ${optDot}`} />
                    )}
                    {OptIcon && (
                      typeof OptIcon === "function" ? (
                        <OptIcon className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100" />
                      ) : (
                        OptIcon
                      )
                    )}
                    <span className="truncate text-xs font-normal">
                      {optLabel}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0 ml-2">
                    {optCount !== undefined && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${th.badgeBg}`}
                      >
                        {optCount}
                      </span>
                    )}
                    {isSelected && (
                      <Check className={`w-3.5 h-3.5 shrink-0 ${th.textPrimary}`} />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
