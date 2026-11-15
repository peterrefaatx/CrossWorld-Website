import React, { forwardRef } from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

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
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-[#202124] dark:text-[#E8EAED]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#5F6368] dark:text-[#9AA0A6]">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            required={required}
            className={`w-full px-3 py-2 text-base sm:text-xs border rounded-lg transition-colors bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              Icon ? "pl-9" : ""
            } ${rightElement ? "pr-9" : ""} ${
              error
                ? "border-[#D93025] focus:border-[#D93025] focus:ring-[#D93025]/15"
                : "border-[#DADCE0] dark:border-[#3C4043] focus:border-[#1A73E8] focus:ring-[#1A73E8]/20 dark:focus:border-[#8AB4F8] dark:focus:ring-[#8AB4F8]/20"
            } ${className}`}
            {...props}
          />

          {rightElement && (
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {helperText && !error && (
          <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">{helperText}</p>
        )}

        {error && (
          <p className="text-[11px] text-[#D93025] font-medium">{error}</p>
        )}
      </div>
    );
  }
);

AdminInput.displayName = "AdminInput";
