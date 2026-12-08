import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";
import { AdminModalContext } from "./AdminModalContext";

export function AdminModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-lg",
}) {
  const { adminTheme, isDark } = useAdminTheme();
  const dialogRef = useRef(null);
  const backdropRef = useRef(null);
  useBodyScrollLock(open);
  useOverlayHistory(open, onClose);
  useSwipeDismiss({
    enabled: open,
    direction: "down",
    containerRef: dialogRef,
    backdropRef,
    onDismiss: onClose,
    maxWidthPx: 639,
  });

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const themeStyles = {
    zinc: {
      backdrop: "bg-black/40",
      card: "bg-white border border-[#DADCE0] shadow-2xl",
      headerBorder: "border-b border-[#DADCE0]",
      title: "text-[#202124] font-gsc",
      desc: "text-[#5F6368]",
      closeBtn: "text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] rounded-full",
      body: "text-[#202124]",
      footerBg: "bg-[#F8FAFD] border-t border-[#DADCE0]",
    },
    dark: {
      backdrop: "bg-black/70",
      card: "bg-[#1E1F20] border border-[#3C4043] shadow-2xl",
      headerBorder: "border-b border-[#3C4043]",
      title: "text-[#E8EAED] font-gsc",
      desc: "text-[#9AA0A6]",
      closeBtn: "text-[#9AA0A6] hover:text-[#E8EAED] hover:bg-[#282A2C] rounded-full",
      body: "text-[#E8EAED]",
      footerBg: "bg-[#282A2C] border-t border-[#3C4043]",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 admin-scope font-roboto-admin overscroll-contain ${isDark ? "dark text-zinc-100" : "text-zinc-900"}`}>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        className="fixed inset-0 bg-black/45 backdrop-blur-[3px] animate-google-scrim"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog (Bottom sheet on mobile < sm, centered dialog on sm+) */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "admin-modal-title" : undefined}
        className={`relative z-10 w-full ${maxWidth} ${th.card} admin-modal-dialog rounded-t-2xl sm:rounded-xl overflow-hidden animate-mobile-sheet sm:animate-google-dialog flex flex-col max-h-[90dvh] sm:max-h-[90vh]`}
      >
        <AdminModalContext.Provider value={{ inModal: true }}>
          {/* Mobile Swipe Grab Handle */}
          <div
            data-swipe-handle
            className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing touch-none"
          >
            <span className="w-10 h-1 rounded-full bg-[#DADCE0] dark:bg-[#5F6368]" />
          </div>

          {/* Header */}
          {(title || description) && (
            <div className={`px-4 sm:px-6 pt-2 pb-3 sm:py-4 flex items-center justify-between gap-4 ${th.headerBorder}`}>
              <div className="min-w-0">
                {title && (
                  <h3
                    id="admin-modal-title"
                    className={`text-sm font-semibold tracking-tight ${th.title}`}
                  >
                    {title}
                  </h3>
                )}
                {description && (
                  <p className={`text-xs mt-0.5 ${th.desc}`}>
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`relative after:content-[''] after:absolute after:-inset-2 p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer touch-manipulation ${th.closeBtn}`}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Body */}
          <div
            className={`p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y space-y-4 text-xs ${th.body}`}
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div
              className={`px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-end gap-2.5 shrink-0 ${th.footerBg}`}
              style={{ paddingBottom: "max(0.85rem, env(safe-area-inset-bottom, 0px))" }}
            >
              {footer}
            </div>
          )}
        </AdminModalContext.Provider>
      </div>
    </div>,
    document.body
  );
}
