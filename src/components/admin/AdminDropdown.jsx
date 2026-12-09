import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useAdminModal } from "./AdminModalContext";

/**
 * Animated Dropdown for Admin & Team Panel
 * Emerald-UI architecture with Framer Motion, smooth rotating chevrons,
 * staggered option reveals, portal to document.body (immune to modal overflow clipping),
 * and bulletproof click-outside handling.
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
  inModal: inModalProp,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState(null);
  const wrapperRef = useRef(null);
  const popoverRef = useRef(null);
  const openedAtRef = useRef(0);

  const { adminTheme, isDark } = useAdminTheme();
  useBodyScrollLock(isOpen, 767);
  useOverlayHistory(isOpen, () => setIsOpen(false));
  const { inModal } = useAdminModal();
  const isInModal = inModalProp !== undefined ? inModalProp : inModal;

  // Smart upward/downward flip detection & coordinate calculation for Portal
  const calculatePosition = useCallback(() => {
    if (!wrapperRef.current) return null;
    const rect = wrapperRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 800;
    const viewportWidth = window.innerWidth || 1200;
    const menuHeight = Math.min(options.length * 40 + 16, 260);

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

    const calculatedWidth = Math.min(
      viewportWidth - 16,
      Math.max(Math.round(rect.width), variant === "pill" || variant === "filter" ? 180 : 200)
    );

    let left;
    let right;
    if (align === "right") {
      right = Math.max(8, Math.round(viewportWidth - rect.right));
      left = undefined;
    } else {
      left = Math.max(8, Math.round(rect.left));
      if (left + calculatedWidth > viewportWidth - 8) {
        left = Math.max(8, viewportWidth - calculatedWidth - 8);
      }
      right = undefined;
    }

    return {
      top: openUp ? undefined : Math.round(rect.bottom + 6),
      bottom: openUp ? Math.round(viewportHeight - rect.top + 6) : undefined,
      left,
      right,
      width: calculatedWidth,
      openUp,
    };
  }, [align, options.length, variant]);

  const handleToggle = (e) => {
    e?.stopPropagation();
    if (disabled) return;
    if (!isOpen) {
      const pos = calculatePosition();
      setCoords(pos);
      openedAtRef.current = Date.now();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Reposition on viewport resize; close immediately when scrolling any external container/page
  useEffect(() => {
    if (!isOpen) return;

    const handleResize = () => {
      const pos = calculatePosition();
      if (pos) setCoords(pos);
    };

    const handleScroll = (e) => {
      if (Date.now() - openedAtRef.current < 120) return;
      if (popoverRef.current && (e.target === popoverRef.current || popoverRef.current.contains(e.target))) {
        return;
      }
      setIsOpen(false);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpen, calculatePosition]);

  // Close on click outside (works seamlessly with portal)
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (Date.now() - openedAtRef.current < 150) return;
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target) &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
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

  // Theme palettes (Strictly Zero Orange, Clean Apple/Linear Minimal)
  const themeStyles = {
    zinc: {
      border: isInModal ? "border border-[#DADCE0]" : "border-0",
      borderHover: isInModal ? "hover:border-[#BDC1C6]" : "",
      focusRing: "focus:ring-2 focus:ring-[#1A73E8]/30",
      bgTrigger: "bg-white text-[#202124] hover:bg-[#F8FAFD] shadow-xs",
      textPrimary: "text-[#202124]",
      textSecondary: "text-[#5F6368]",
      textMuted: "text-[#5F6368]",
      popoverBg: "bg-white",
      popoverBorder: isInModal ? "border border-[#DADCE0]" : "border-0",
      popoverShadow: "shadow-xl shadow-black/8",
      itemHover: "hover:bg-[#F1F3F4] text-[#202124]",
      itemActive: "bg-[#E8F0FE] text-[#1A73E8] font-semibold dark:bg-[#0E4B82] dark:text-[#C2E7FF]",
      badgeBg: "bg-[#F0F4F9] text-[#3C4043] border-0",
    },
    dark: {
      border: isInModal ? "border border-[#213D5D]" : "border-0",
      borderHover: isInModal ? "hover:border-[#5F6368]" : "",
      focusRing: "focus:ring-2 focus:ring-[#8AB4F8]/40",
      bgTrigger: "bg-[#162C46] text-[#E8F0F8] hover:bg-[#213D5D] shadow-xs",
      textPrimary: "text-[#E8F0F8]",
      textSecondary: "text-[#94ADC7]",
      textMuted: "text-[#94ADC7]",
      popoverBg: "bg-[#0F2136]",
      popoverBorder: isInModal ? "border border-[#213D5D]" : "border-0",
      popoverShadow: "shadow-2xl",
      itemHover: "hover:bg-[#1C3654] text-[#E8F0F8]",
      itemActive: "bg-[#0E4B82] text-[#C2E7FF] font-medium",
      badgeBg: "bg-[#081726] text-[#B9CBE0] border-0",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  // Size configurations
  const sizeClasses = {
    xs: "text-[11px] h-8 px-2.5 gap-1.5",
    sm: "text-[13px] h-10 px-3.5 gap-2",
    md: "text-[13px] h-10 px-3.5 gap-2.5",
  };

  // Status text color for variant="pill"
  const getStatusTextColor = (val) => {
    const v = String(val || "").toLowerCase();
    const isDarkTheme = adminTheme === "dark";
    if (v === "new") return isDarkTheme ? "text-rose-400 hover:text-rose-300" : "text-rose-600 hover:text-rose-700";
    if (v === "pending") return isDarkTheme ? "text-amber-400 hover:text-amber-300" : "text-amber-600 hover:text-amber-700";
    if (v === "read") return isDarkTheme ? "text-zinc-400 hover:text-zinc-300" : "text-zinc-500 hover:text-zinc-700";
    if (v === "replied") return isDarkTheme ? "text-zinc-200 hover:text-zinc-100" : "text-zinc-800 hover:text-zinc-900";
    if (v === "done" || v === "paid" || v.includes("paid") || v.includes("one-time")) {
      return isDarkTheme ? "text-emerald-400 hover:text-emerald-300" : "text-emerald-600 hover:text-emerald-700";
    }
    if (v === "not_qualified") {
      return isDarkTheme ? "text-zinc-400 hover:text-zinc-300" : "text-zinc-600 hover:text-zinc-800";
    }
    return isDarkTheme ? "text-zinc-200 hover:text-zinc-100" : "text-zinc-800 hover:text-zinc-900";
  };

  // Render icon safely whether passed as a Lucide component or JSX element
  const renderOptionIcon = (icon, iconClass) => {
    if (!icon) return null;
    if (React.isValidElement(icon)) {
      return icon;
    }
    const IconComp = icon;
    return <IconComp className={iconClass} />;
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative inline-block text-left ${className}`}
      id={id}
    >
      {label && (
        <label className={`block text-xs font-semibold mb-1.5 ${th.textSecondary}`}>
          {label}
          {required && <span className="text-[#D93025] ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      {variant === "filter" ? (
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggle}
          className={`h-10 w-10 inline-flex items-center justify-center font-medium rounded-xl transition-all cursor-pointer select-none relative ${th.border} ${th.borderHover} ${th.bgTrigger} ${
            isOpen ? `${th.focusRing} ring-2 ring-[#1A73E8]/30 dark:ring-[#8AB4F8]/40 bg-white dark:bg-[#0F2136]` : ""
          } ${disabled ? "opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-zinc-900" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          title="Filters"
          aria-label="Filters"
        >
          <Filter className={`w-4 h-4 ${th.textSecondary}`} />
          {value && value !== "all" && value !== "all-programs" && (
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#111827] dark:bg-white" />
          )}
        </button>
      ) : variant === "pill" ? (
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggle}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer select-none bg-transparent border-0 p-0 ${getStatusTextColor(
            value
          )} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="truncate">
            {getDisplayLabel()}
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="shrink-0 opacity-70"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </motion.div>
        </button>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggle}
          className={`w-full inline-flex items-center justify-between font-medium rounded-xl transition-all cursor-pointer select-none ${th.border} ${th.borderHover} ${
            sizeClasses[size] || sizeClasses.sm
          } ${th.bgTrigger} ${
            isOpen ? `${th.focusRing} ring-2 ring-[#1A73E8]/30 dark:ring-[#8AB4F8]/40 bg-white dark:bg-[#0F2136]` : ""
          } ${disabled ? "opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-zinc-900" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            {selectedOption?.icon && renderOptionIcon(selectedOption.icon, `w-3.5 h-3.5 shrink-0 ${th.textMuted}`)}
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
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="shrink-0 ml-2"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 ${th.textMuted} transition-colors ${
                isOpen ? "text-zinc-900 dark:text-zinc-100" : ""
              }`}
            />
          </motion.div>
        </button>
      )}

      {/* Floating Animated Popover Menu via Portal to document.body (Never Clipped by modals/tables) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && coords && (
              <>
                <div
                  className="fixed inset-0 z-[999998] md:hidden touch-none"
                  onClick={() => setIsOpen(false)}
                  onTouchMove={() => setIsOpen(false)}
                  aria-hidden="true"
                />
                <motion.div
                  ref={popoverRef}
                  role="listbox"
                  initial={{ opacity: 0, y: coords.openUp ? 8 : -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: coords.openUp ? 8 : -8, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  style={{
                    position: "fixed",
                    top: coords.top !== undefined ? `${coords.top}px` : undefined,
                    bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
                    left: coords.left !== undefined ? `${coords.left}px` : undefined,
                    right: coords.right !== undefined ? `${coords.right}px` : undefined,
                    width: `${coords.width}px`,
                    zIndex: 999999,
                  }}
                  className={`rounded-xl border overflow-hidden shadow-2xl overscroll-contain ${
                    th.popoverBg
                  } ${th.popoverBorder} ${th.popoverShadow} admin-scope font-gsc select-none ${
                    isDark ? "dark text-[#E8F0F8]" : "text-[#111827]"
                  }`}
                >
                  <div
                    className="max-h-60 overflow-y-auto overscroll-y-contain touch-pan-y text-xs no-scrollbar"
                    style={{ WebkitOverflowScrolling: "touch" }}
                  >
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
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onChange) onChange(optValue);
                          setIsOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left border-b border-[#F3F4F6] dark:border-[#1C3654] last:border-b-0 transition-colors duration-150 cursor-pointer select-none group min-h-[38px] ${
                          isSelected ? th.itemActive : th.itemHover
                        }`}
                        role="option"
                        aria-selected={isSelected}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {optDot && (
                            <span className={`w-2 h-2 rounded-full shrink-0 ${optDot}`} />
                          )}
                          {OptIcon && renderOptionIcon(OptIcon, "w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100")}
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
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
