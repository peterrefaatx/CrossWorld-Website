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
    const { adminTheme, isDark } = useAdminTheme();

    const themeStyles = {
      zinc: {
        input: "bg-white text-zinc-900 border-zinc-200/90 placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-zinc-900/10 dark:bg-zinc-900/90 dark:text-zinc-100 dark:border-zinc-800 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:ring-zinc-600/20",
        label: "text-zinc-700 dark:text-zinc-300",
        icon: "text-zinc-400 dark:text-zinc-500",
      },
      dark: {
        input: "bg-zinc-900/90 text-zinc-100 border-zinc-800 placeholder:text-zinc-500 focus:border-zinc-600 focus:ring-zinc-600/20",
        label: "text-zinc-300",
        icon: "text-zinc-500",
      },
    };
    const th = isDark ? themeStyles.dark : (themeStyles[adminTheme] || themeStyles.zinc);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={`block text-xs font-medium ${th.label}`}
          >
            {label}
            {required && <span className="text-rose-500 ml-0.5">*</span>}
          </label>
        )}

        <div className="relative">
          {Icon && (
            <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${th.icon}`}>
              <Icon className="w-4 h-4" />
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            required={required}
            className={`w-full px-3 py-2 text-xs border rounded-lg transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              Icon ? "pl-9" : ""
            } ${rightElement ? "pr-9" : ""} ${
              error
                ? "border-rose-400 focus:border-rose-400 focus:ring-rose-500/15"
                : th.input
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
          <p className="text-[11px] text-slate-400">{helperText}</p>
        )}

        {error && (
          <p className="text-[11px] text-rose-600 font-medium">{error}</p>
        )}
      </div>
    );
  }
);

AdminInput.displayName = "AdminInput";
