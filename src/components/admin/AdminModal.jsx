import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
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
  useBodyScrollLock(open);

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
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 admin-scope font-roboto-admin overscroll-contain ${isDark ? "dark text-zinc-100" : "text-zinc-900"}`}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[3px] animate-google-scrim"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "admin-modal-title" : undefined}
        className={`relative z-10 w-full ${maxWidth} ${th.card} admin-modal-dialog rounded-xl overflow-hidden animate-google-dialog flex flex-col max-h-[90vh]`}
      >
        <AdminModalContext.Provider value={{ inModal: true }}>
          {/* Header */}
          {(title || description) && (
            <div className={`px-6 py-4 flex items-center justify-between gap-4 ${th.headerBorder}`}>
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
                onClick={onClose}
                className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${th.closeBtn}`}
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Body */}
          <div
            className={`p-6 flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y space-y-4 text-xs ${th.body}`}
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className={`px-6 py-3.5 flex items-center justify-end gap-2.5 shrink-0 ${th.footerBg}`}>
              {footer}
            </div>
          )}
        </AdminModalContext.Provider>
      </div>
    </div>,
    document.body
  );
}
