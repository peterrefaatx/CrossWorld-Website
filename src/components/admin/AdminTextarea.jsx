import React, { forwardRef } from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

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
    const { adminTheme, isDark } = useAdminTheme();

    const themeStyles = {
      zinc: {
        textarea: "bg-white text-zinc-900 border-zinc-200/90 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-zinc-900/10 dark:bg-zinc-900/90 dark:text-zinc-100 dark:border-zinc-800 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:ring-zinc-600/20",
        label: "text-zinc-700 dark:text-zinc-300",
      },
      dark: {
        textarea: "bg-zinc-900/90 text-zinc-100 border-zinc-800 placeholder:text-zinc-500 focus:border-zinc-600 focus:ring-zinc-600/20",
        label: "text-zinc-300",
      },
    };
    const th = isDark ? themeStyles.dark : (themeStyles[adminTheme] || themeStyles.zinc);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className={`block text-xs font-medium ${th.label}`}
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
          className={`w-full px-3 py-2 text-xs border rounded-lg transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
            error
              ? "border-rose-400 focus:border-rose-400 focus:ring-rose-500/15"
              : th.textarea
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
