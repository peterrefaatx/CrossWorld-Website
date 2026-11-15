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
            className="block text-xs font-medium text-[#202124] dark:text-[#E8EAED]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            required={required}
            className={`w-full pl-3 pr-8 py-2 text-base sm:text-xs border rounded-lg appearance-none transition-colors cursor-pointer bg-white dark:bg-[#202124] text-[#202124] dark:text-[#E8EAED] focus:outline-none focus:ring-2 truncate disabled:opacity-50 disabled:cursor-not-allowed ${
              error
                ? "border-[#D93025] focus:border-[#D93025] focus:ring-[#D93025]/15"
                : "border-[#DADCE0] dark:border-[#3C4043] focus:border-[#1A73E8] focus:ring-[#1A73E8]/20 dark:focus:border-[#8AB4F8] dark:focus:ring-[#8AB4F8]/20"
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
