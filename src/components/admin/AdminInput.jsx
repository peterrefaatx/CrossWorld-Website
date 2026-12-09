import React, { forwardRef } from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useAdminModal } from "./AdminModalContext";

export const AdminInput = forwardRef(
  (
    {
      label,
      helperText,
      error,
      icon: Icon,
      rightElement,
      className = "",
      required = false,
      id,
      inModal: inModalProp,
      ...props
    },
    ref
  ) => {
    const { inModal } = useAdminModal();
    const isInModal = inModalProp !== undefined ? inModalProp : inModal;
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const borderClass = isInModal
      ? "border border-[#DADCE0] dark:border-[#213D5D]"
      : "border-0";

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[#111827] dark:text-[#E8F0F8]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#6B7280] dark:text-[#94ADC7] z-10">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            required={required}
            className={`w-full h-10 px-3.5 text-[13px] rounded-xl transition-all bg-white dark:bg-[#162C46] ${borderClass} text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 disabled:opacity-50 disabled:cursor-not-allowed ${Icon ? "pl-10" : ""
              } ${rightElement ? "pr-10" : ""} ${error
                ? "ring-2 ring-[#D93025] focus:ring-[#D93025]"
                : ""
              } ${className}`}
            {...props}
          />

          {rightElement && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center z-10">
              {rightElement}
            </div>
          )}
        </div>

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

AdminInput.displayName = "AdminInput";
