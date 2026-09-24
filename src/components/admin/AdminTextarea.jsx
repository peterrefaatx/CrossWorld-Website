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
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-medium text-slate-700"
          >
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}

        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          required={required}
          className={`w-full px-3 py-2 text-xs text-slate-900 bg-white border rounded-md transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-500/15"
              : "border-slate-200 focus:border-slate-400"
          } ${className}`}
          {...props}
        />

        {helperText && !error && (
          <p className="text-[11px] text-slate-400">{helperText}</p>
        )}

        {error && (
          <p className="text-[11px] text-rose-600 font-medium">{error}</p>
        )}
      </div>
    );
  }
);

AdminTextarea.displayName = "AdminTextarea";
