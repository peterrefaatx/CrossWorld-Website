import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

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

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const themeStyles = {
    zinc: {
      backdrop: "bg-zinc-950/45",
      card: "bg-white border-zinc-200/90 shadow-[0_0_0_1px_rgba(24,24,27,0.06),0_8px_20px_-4px_rgba(24,24,27,0.08),0_24px_48px_-12px_rgba(24,24,27,0.12)]",
      headerBorder: "border-zinc-100",
      title: "text-zinc-900",
      desc: "text-zinc-500",
      closeBtn: "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100",
      body: "text-zinc-700",
      footerBg: "bg-zinc-50/70 border-zinc-100",
    },
    dark: {
      backdrop: "bg-black/75",
      card: "bg-[#1c1c21] border-zinc-800 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_16px_40px_-8px_rgba(0,0,0,0.7)]",
      headerBorder: "border-zinc-800/90",
      title: "text-zinc-100",
      desc: "text-zinc-400",
      closeBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-[#24242b]",
      body: "text-zinc-300",
      footerBg: "bg-[#222228] border-zinc-800",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 admin-scope font-roboto-admin overflow-y-auto ${isDark ? "dark text-zinc-100" : "text-zinc-900"}`}>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 ${th.backdrop} backdrop-blur-md transition-opacity animate-in fade-in duration-150`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "admin-modal-title" : undefined}
        className={`relative z-10 w-full ${maxWidth} ${th.card} border rounded-2xl overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]`}
      >
        {/* Header */}
        {(title || description) && (
          <div className={`px-6 py-4 border-b ${th.headerBorder} flex items-center justify-between gap-4`}>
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
        <div className={`p-6 overflow-y-auto space-y-4 text-xs ${th.body}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className={`px-6 py-3.5 border-t flex items-center justify-end gap-2.5 shrink-0 ${th.footerBg}`}>
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
