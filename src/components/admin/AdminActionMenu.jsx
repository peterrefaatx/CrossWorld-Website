import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";

/**
 * Animated Action Dropdown Menu (e.g. Edit / Delete / Mark Complete on cards & table rows)
 * Matches the exact Emerald-UI aesthetic, border-b dividers, shadows, and motion of AdminDropdown (filters select).
 * Rendered via Portal to document.body with automatic upward/downward flipping so it is NEVER clipped
 * by tables or card boundaries.
 */
export function AdminActionMenu({
  items = [],
  title = "Actions",
  align = "right",
  className = "",
  triggerClassName = "",
  icon: TriggerIcon = MoreHorizontal,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const openedAtRef = useRef(0);
  const [coords, setCoords] = useState(null);

  const { adminTheme, isDark } = useAdminTheme();
  useBodyScrollLock(isOpen, 767);
  useOverlayHistory(isOpen, () => setIsOpen(false));

  // Exact theme styles matching AdminDropdown (Filters select)
  const themeStyles = {
    zinc: {
      bgTrigger: "bg-white text-[#202124] hover:bg-[#F8FAFD] border-0 shadow-xs",
      focusRing: "ring-2 ring-[#1A73E8]/30 bg-white",
      popoverBg: "bg-white",
      popoverBorder: "border-0",
      popoverShadow: "shadow-2xl shadow-black/8",
      itemHover: "hover:bg-[#F1F3F4] text-[#202124]",
      itemDanger: "text-[#D93025] hover:bg-[#FCE8E6]",
      iconMuted: "text-[#5F6368]",
      badgeBg: "bg-[#F0F4F9] text-[#3C4043] border-0",
    },
    dark: {
      bgTrigger: "bg-[#162C46] text-[#E8F0F8] hover:bg-[#213D5D] border-0 shadow-xs",
      focusRing: "ring-2 ring-[#8AB4F8]/40 bg-[#0F2136]",
      popoverBg: "bg-[#0F2136]",
      popoverBorder: "border-0",
      popoverShadow: "shadow-2xl",
      itemHover: "hover:bg-[#1C3654] text-[#E8F0F8]",
      itemDanger: "text-[#F28B82] hover:bg-[#3C1E1E]",
      iconMuted: "text-[#94ADC7]",
      badgeBg: "bg-[#0F2136] text-[#B9CBE0] border-0",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return null;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 800;
    const viewportWidth = window.innerWidth || 1200;
    const minMenuWidth = 170;
    const menuHeight = items.length * 38 + 12;

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

    let left;
    let right;
    if (align === "right") {
      right = Math.max(8, Math.round(viewportWidth - rect.right));
      left = undefined;
    } else {
      left = Math.max(8, Math.round(rect.left));
      right = undefined;
    }

    return {
      top: openUp ? undefined : Math.round(rect.bottom + 6),
      bottom: openUp ? Math.round(viewportHeight - rect.top + 6) : undefined,
      left,
      right,
      minWidth: minMenuWidth,
      openUp,
    };
  }, [align, items.length]);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      const pos = calculatePosition();
      setCoords(pos);
      openedAtRef.current = Date.now();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (Date.now() - openedAtRef.current < 150) return;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target) &&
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

  // Close on scrolling outside
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = (e) => {
      if (Date.now() - openedAtRef.current < 150) return;
      if (popoverRef.current && popoverRef.current.contains(e.target)) return;
      setIsOpen(false);
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  return (
    <div ref={triggerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button with Filters Select Aesthetic */}
      <button
        type="button"
        onClick={handleToggle}
        className={`w-8 h-8 inline-flex items-center justify-center font-medium rounded-xl border-0 transition-all cursor-pointer select-none group ${
          th.bgTrigger
        } ${isOpen ? `${th.focusRing} ring-2` : ""} ${triggerClassName}`}
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <TriggerIcon className={`w-4 h-4 transition-colors ${isOpen ? "text-[#111827] dark:text-white" : th.iconMuted}`} />
      </button>

      {/* Emerald-UI Animated Dropdown Menu Portaled to document.body (Immune to all container/table clipping) */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && coords && (
              <motion.div
                ref={popoverRef}
                role="menu"
                initial={{ opacity: 0, y: coords.openUp ? 8 : -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUp ? 8 : -8, scale: 0.96 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  position: "fixed",
                  top: coords.top !== undefined ? `${coords.top}px` : "auto",
                  bottom: coords.bottom !== undefined ? `${coords.bottom}px` : "auto",
                  left: coords.left !== undefined ? `${coords.left}px` : "auto",
                  right: coords.right !== undefined ? `${coords.right}px` : "auto",
                  minWidth: `${coords.minWidth}px`,
                  maxWidth: "min(90vw, 320px)",
                  width: "max-content",
                  zIndex: 9999999,
                }}
                className={`rounded-xl border overflow-hidden shadow-2xl admin-scope font-gsc select-none ${
                  th.popoverBg
                } ${th.popoverBorder} ${th.popoverShadow} ${
                  isDark ? "text-[#E8F0F8]" : "text-[#111827]"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.025,
                      },
                    },
                  }}
                  className="max-h-60 overflow-y-auto overscroll-y-contain touch-pan-y text-xs no-scrollbar"
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  {items.map((item, idx) => {
                    const IconComp = item.icon;
                    const isDanger = item.danger || item.variant === "danger";

                    return (
                      <motion.button
                        key={item.label || idx}
                        type="button"
                        variants={{
                          hidden: { opacity: 0, x: -12 },
                          visible: { opacity: 1, x: 0 },
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOpen(false);
                          item.onClick?.(e);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left border-b border-[#F3F4F6] dark:border-[#1C3654] last:border-b-0 transition-colors duration-150 cursor-pointer select-none group min-h-[38px] ${
                          isDanger ? th.itemDanger : th.itemHover
                        }`}
                        role="menuitem"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {IconComp && (
                            <IconComp
                              className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                                isDanger
                                  ? "text-[#D93025] dark:text-[#F28B82]"
                                  : "opacity-70 group-hover:opacity-100"
                              }`}
                            />
                          )}
                          <span className="truncate text-xs font-normal">
                            {item.label}
                          </span>
                        </span>

                        {item.badge && (
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border-0 shrink-0 ml-2 ${th.badgeBg}`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
