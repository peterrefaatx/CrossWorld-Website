import React, { forwardRef } from "react";
import { useAdminModal } from "./AdminModalContext";

export const AdminTextarea = forwardRef(
  (
    {
      label,
      helperText,
      error,
      className = "",
      required = false,
      rows = 4,
      id,
      inModal: inModalProp,
      ...props
    },
    ref
  ) => {
    const { inModal } = useAdminModal();
    const isInModal = inModalProp !== undefined ? inModalProp : inModal;
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const borderClass = isInModal
      ? "border border-[#DADCE0] dark:border-[#213D5D]"
      : "border-0";

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-semibold text-[#111827] dark:text-[#E8F0F8]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          required={required}
          className={`w-full px-3.5 py-3 text-[13px] rounded-xl transition-all bg-white dark:bg-[#162C46] ${borderClass} text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 disabled:opacity-50 disabled:cursor-not-allowed ${error
            ? "ring-2 ring-[#D93025] focus:ring-[#D93025]"
            : ""
            } ${className}`}
          {...props}
        />

        {helperText && !error && (
          <p className="text-[11px] text-[#6B7280] dark:text-[#94ADC7]">{helperText}</p>
        )}

        {error && (
          <p className="text-[11px] text-[#D93025] font-medium">{error}</p>
        )}
      </div>
    );
  }
);

AdminTextarea.displayName = "AdminTextarea";
