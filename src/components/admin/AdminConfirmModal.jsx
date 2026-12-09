import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Trash2, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import { useOverlayHistory } from "@/lib/useOverlayHistory";

/**
 * AdminConfirmModal — Google Material inspired minimal and clean confirmation modal.
 *
 * @param {boolean}  open          – Whether the modal is visible
 * @param {Function} onClose       – Called on cancel / backdrop / Escape
 * @param {Function} onConfirm     – Called when user clicks the confirm button
 * @param {string}   title         – Modal title
 * @param {string}   description   – Body text describing the action
 * @param {string}   confirmLabel  – Label for the confirm button
 * @param {string}   cancelLabel   – Label for the cancel button
 * @param {"danger"|"warning"|"primary"|"success"} variant – Visual style
 * @param {boolean}  loading       – Show spinner on confirm button
 * @param {React.ReactNode} icon   – Custom icon
 */
export function AdminConfirmModal({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "",
  message = "",
  confirmLabel = "Confirm",
  confirmText,
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  icon: CustomIcon,
}) {
  const modalDescription = description || message || "";
  const effectiveConfirmLabel = confirmText || confirmLabel || "Confirm";
  const { isDark } = useAdminTheme();
  const confirmRef = useRef(null);
  useBodyScrollLock(open);
  useOverlayHistory(open, onClose);

  // ESC handler
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    // Auto-focus the cancel button for safe keyboard navigation
    const t = setTimeout(() => confirmRef.current?.focus(), 50);

    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Google Material icon and color tokens
  const DefaultIcon =
    variant === "danger"
      ? Trash2
      : variant === "warning"
      ? AlertTriangle
      : variant === "success"
      ? CheckCircle2
      : AlertCircle;
  const Icon = CustomIcon || DefaultIcon;

  const iconStyles = {
    danger: isDark
      ? "bg-[#481B1D] text-[#F28B82]"
      : "bg-[#FCE8E6] text-[#D93025]",
    warning: isDark
      ? "bg-[#422D0A] text-[#FDD663]"
      : "bg-[#FEF7E0] text-[#E37400]",
    primary: isDark
      ? "bg-[#17345E] text-[#8AB4F8]"
      : "bg-[#E8F0FE] text-[#1A73E8]",
    success: isDark
      ? "bg-[#0F381E] text-[#81C995]"
      : "bg-[#E6F4EA] text-[#137333]",
  };

  const confirmBtnStyles = {
    danger: isDark
      ? "bg-[#F28B82] hover:bg-[#EE7064] text-[#601410] active:scale-[0.98]"
      : "bg-[#D93025] hover:bg-[#B3261E] text-white active:scale-[0.98]",
    warning: isDark
      ? "bg-[#FDD663] hover:bg-[#FAC832] text-[#422D0A] active:scale-[0.98]"
      : "bg-[#E37400] hover:bg-[#C46500] text-white active:scale-[0.98]",
    primary: isDark
      ? "bg-[#8AB4F8] hover:bg-[#72A5F6] text-[#041E49] active:scale-[0.98]"
      : "bg-[#1A73E8] hover:bg-[#155724] text-white active:scale-[0.98]",
    success: isDark
      ? "bg-[#81C995] hover:bg-[#A8DAB5] text-[#0A3818] active:scale-[0.98]"
      : "bg-[#1E8E3E] hover:bg-[#188038] text-white active:scale-[0.98]",
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 admin-scope font-gsc selection:bg-zinc-200 ${
        isDark ? "dark text-zinc-100" : "text-zinc-900"
      }`}
    >
      {/* Scrim (Backdrop with subtle blur & Material fade) */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[3px] animate-google-scrim"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Google Material Dialog Card */}
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-desc"
        className={`relative z-10 w-full max-w-[420px] rounded-xl p-5 sm:p-6 transition-all animate-google-dialog border border-[#DADCE0] dark:border-[#213D5D] shadow-2xl admin-modal-dialog ${
          isDark ? "bg-[#081726]" : "bg-white"
        }`}
      >
        {/* Top Header Row: Icon on start, Close X on opposite side (never above each other) */}
        <div className="flex items-start justify-between gap-4 mb-3.5">
          {/* Status Icon Badge with reduced corners */}
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              iconStyles[variant] || iconStyles.danger
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>

          {/* Minimal Close Button aligned opposite the icon */}
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5F6368] hover:text-[#1F1F1F] hover:bg-[#F1F3F4] dark:text-[#94ADC7] dark:hover:text-[#F1F3F4] dark:hover:bg-[#1C3654] transition-colors cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title */}
        <h3
          id="confirm-modal-title"
          className={`text-[17px] font-semibold tracking-[-0.015em] ${
            isDark ? "text-[#F1F3F4]" : "text-[#1F1F1F]"
          }`}
        >
          {title}
        </h3>

        {/* Description */}
        {modalDescription && (
          <p
            id="confirm-modal-desc"
            className={`text-[13px] leading-relaxed mt-1.5 ${
              isDark ? "text-[#94ADC7]" : "text-[#5F6368]"
            }`}
          >
            {modalDescription}
          </p>
        )}

        {/* Action Buttons with reduced corners */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg px-4 py-2 text-xs font-semibold text-[#5F6368] hover:text-[#1F1F1F] hover:bg-[#F1F3F4] dark:text-[#94ADC7] dark:hover:text-[#F1F3F4] dark:hover:bg-[#1C3654] transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-lg px-5 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${
              confirmBtnStyles[variant] || confirmBtnStyles.danger
            }`}
          >
            {loading && (
              <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            )}
            <span>{effectiveConfirmLabel}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
