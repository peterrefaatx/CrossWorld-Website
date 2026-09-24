import React, { forwardRef } from "react";
import { ChevronDown } from "lucide-react";

export const AdminSelect = forwardRef(
  (
    {
      label,
      helperText,
      error,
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
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-medium text-slate-700"
          >
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            id={selectId}
            ref={ref}
            required={required}
            className={`w-full pl-3 pr-8 py-2 text-xs text-slate-900 bg-white border rounded-md appearance-none transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${
              error
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-500/15"
                : "border-slate-200 focus:border-slate-400"
            } ${className}`}
            {...props}
          >
            {children}
          </select>

          <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>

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

AdminSelect.displayName = "AdminSelect";
