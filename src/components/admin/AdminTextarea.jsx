import React, { forwardRef } from "react";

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
      ...props
    },
    ref
  ) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-semibold text-[#111827] dark:text-[#E8EAED]"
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
          className={`w-full px-3.5 py-3 text-[13px] border-0 rounded-xl transition-all bg-[#EEF0F4] dark:bg-[#303134] text-[#111827] dark:text-[#E8EAED] placeholder:text-[#9CA3AF] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-[#282A2C] disabled:opacity-50 disabled:cursor-not-allowed ${error
            ? "ring-2 ring-[#D93025] focus:ring-[#D93025]"
            : "focus:ring-[#111827]/20 dark:focus:ring-white/30"
            } ${className}`}
          {...props}
        />

        {helperText && !error && (
          <p className="text-[11px] text-[#6B7280] dark:text-[#9AA0A6]">{helperText}</p>
        )}

        {error && (
          <p className="text-[11px] text-[#D93025] font-medium">{error}</p>
        )}
      </div>
    );
  }
);

AdminTextarea.displayName = "AdminTextarea";
