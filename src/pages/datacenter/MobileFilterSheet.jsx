import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { AdminButton } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";

/**
 * Shared mobile filter bottom sheet with hardware Back stack (popstate),
 * Escape closing, and drag-down-to-dismiss touch gestures.
 */
export function MobileFilterSheet({
  open,
  onClose,
  onReset,
  title,
  showLabel,
  resetLabel,
  closeLabel,
  isEn = false,
  children,
}) {
  const sheetRef = useRef(null);
  const backdropRef = useRef(null);

  useBodyScrollLock(open, 767);
  useOverlayHistory(open, onClose);
  useSwipeDismiss({
    enabled: open,
    direction: "down",
    containerRef: sheetRef,
    backdropRef,
    onDismiss: onClose,
    maxWidthPx: 767,
  });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      dir={isEn ? "ltr" : "rtl"}
      className="md:hidden fixed inset-0 z-[115] bg-black/50 backdrop-blur-[1px] flex items-end overscroll-contain animate-google-scrim"
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        className="w-full max-h-[85dvh] flex flex-col overflow-hidden rounded-t-2xl bg-white dark:bg-[#0F2136] shadow-2xl animate-mobile-bottom-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Grab Handle */}
        <div
          data-swipe-handle
          className="flex justify-center pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing touch-none"
        >
          <span className="w-10 h-1 rounded-full bg-[#DADCE0] dark:bg-[#5F6368]" />
        </div>

        <div className="shrink-0 flex items-center justify-between px-4 pt-1.5 pb-3 border-b border-[#E8EAED] dark:border-[#213D5D]">
          <span className="text-sm font-bold text-[#202124] dark:text-[#E8F0F8]">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="relative after:content-[''] after:absolute after:-inset-2 p-1.5 rounded-full text-[#5F6368] hover:bg-black/5 dark:hover:bg-white/10 touch-manipulation cursor-pointer"
            aria-label={closeLabel || (isEn ? "Close" : "إغلاق")}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 space-y-3 text-xs"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {children}
        </div>

        <div
          className="shrink-0 grid grid-cols-2 gap-2 px-4 pt-3 border-t border-[#E8EAED] dark:border-[#213D5D] bg-white dark:bg-[#0F2136]"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))" }}
        >
          <AdminButton
            variant="secondary"
            size="md"
            onClick={() => {
              onReset?.();
              onClose?.();
            }}
          >
            {resetLabel || (isEn ? "Reset" : "إعادة ضبط")}
          </AdminButton>
          <AdminButton variant="primary" size="md" onClick={onClose}>
            {showLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
