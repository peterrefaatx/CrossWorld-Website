import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

/**
 * Portal-based Action Dropdown Menu (e.g. Edit / Delete on cards and table rows)
 * Renders via React Portal to document.body so it is NEVER clipped by parent containers or cards.
 */
export function AdminActionMenu({
  items = [],
  title = "Actions",
  align = "right",
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const [coords, setCoords] = useState(null);

  const { isDark } = useAdminTheme();

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return null;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const menuWidth = 140; // width of the action dropdown
    const menuHeight = items.length * 36 + 12;

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < menuHeight && spaceAbove > spaceBelow;

    let left = align === "right" ? rect.right - menuWidth : rect.left;

    // Viewport boundary protection
    if (left + menuWidth > viewportWidth - 8) {
      left = viewportWidth - menuWidth - 8;
    }
    if (left < 8) left = 8;

    return {
      top: openUp ? undefined : Math.round(rect.bottom + 4),
      bottom: openUp ? Math.round(viewportHeight - rect.top + 4) : undefined,
      left: Math.round(left),
      openUp,
    };
  }, [align, items.length]);

  // Close menu immediately when scrolling page or parent container
  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = (e) => {
      // Allow scrolling inside the menu itself if items exceed max height
      if (popoverRef.current && popoverRef.current.contains(e.target)) {
        return;
      }
      setIsOpen(false);
      setCoords(null);
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      const pos = calculatePosition();
      if (pos) setCoords(pos);
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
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

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className={`p-1 rounded-md text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#3C4043] transition-colors cursor-pointer select-none ${
          isOpen ? "bg-[#F1F3F4] dark:bg-[#3C4043] text-[#202124] dark:text-[#E8EAED]" : ""
        }`}
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && coords && typeof document !== "undefined" && createPortal(
        <div
          ref={popoverRef}
          role="menu"
          style={{
            position: "fixed",
            top: coords.top !== undefined ? `${coords.top}px` : "auto",
            bottom: coords.bottom !== undefined ? `${coords.bottom}px` : "auto",
            left: `${coords.left}px`,
            width: "140px",
            zIndex: 999999,
            transition: "none",
          }}
          className={`rounded-xl border p-1 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-100 admin-scope font-gsc select-none ${
            isDark
              ? "dark text-[#E8EAED] bg-[#202124] border-[#3C4043] shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
              : "text-[#202124] bg-white border-[#DADCE0] shadow-[0_4px_24px_rgba(60,64,67,0.2)]"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="space-y-0.5 text-xs py-0.5">
            {items.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.label || idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(false);
                    item.onClick?.(e);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                    item.danger
                      ? "text-[#D93025] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#3C1E1E]"
                      : "text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#282A2C]"
                  }`}
                  role="menuitem"
                >
                  {IconComp && <IconComp className="w-3.5 h-3.5 shrink-0" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

