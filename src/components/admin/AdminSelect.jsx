import React, { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

export const AdminSelect = forwardRef(
  (
    {
      label,
      helperText,
      error,
      options,
      children,
      className = "",
      required = false,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-[#111827] dark:text-[#E8EAED]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            required={required}
            className={`w-full h-10 pl-3.5 pr-9 text-[13px] border-0 rounded-xl appearance-none transition-all cursor-pointer bg-[#EEF0F4] dark:bg-[#303134] text-[#111827] dark:text-[#E8EAED] focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-[#282A2C] truncate disabled:opacity-50 disabled:cursor-not-allowed ${error
              ? "ring-2 ring-[#D93025] focus:ring-[#D93025]"
              : "focus:ring-[#111827]/20 dark:focus:ring-white/30"
              } ${className}`}
            {...props}
          >
            {children}
            {Array.isArray(options) &&
              options.map((opt) => {
                if (typeof opt === "string") {
                  return (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  );
                }
                return (
                  <option key={opt.value ?? opt.label} value={opt.value}>
                    {opt.label ?? opt.value}
                  </option>
                );
              })}
          </select>

          <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-[#5F6368] dark:text-[#9AA0A6]">
            <ChevronDown className="w-4 h-4" />
          </div>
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

AdminSelect.displayName = "AdminSelect";
