import React, { forwardRef } from "react";
import { AdminDropdown } from "./AdminDropdown";
import { useAdminModal } from "./AdminModalContext";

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
      value,
      onChange,
      placeholder = "Select...",
      inModal: inModalProp,
      ...props
    },
    ref
  ) => {
    const { inModal } = useAdminModal();
    const isInModal = inModalProp !== undefined ? inModalProp : inModal;
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    let derivedOptions = [];
    if (Array.isArray(options)) {
      derivedOptions = options.map((opt) =>
        typeof opt === "string" ? { label: opt, value: opt } : opt
      );
    } else if (children) {
      React.Children.forEach(children, (child) => {
        if (child && child.props) {
          derivedOptions.push({
            value: child.props.value !== undefined ? child.props.value : child.props.children,
            label: child.props.children || child.props.value,
          });
        }
      });
    }

    if (derivedOptions.length > 0) {
      return (
        <div className="w-full space-y-1.5 font-gsc">
          <AdminDropdown
            id={selectId}
            label={label}
            required={required}
            value={value}
            inModal={isInModal}
            onChange={(val) => {
              if (onChange) {
                // Support synthetic event interface expected by forms
                onChange({
                  target: { value: val, name: props.name, id: selectId },
                });
              }
            }}
            options={derivedOptions}
            placeholder={placeholder}
            className={`w-full ${className}`}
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

    const borderClass = isInModal
      ? "border border-[#DADCE0] dark:border-[#213D5D]"
      : "border-0";

    return (
      <div className="w-full space-y-1.5 font-gsc">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-[#111827] dark:text-[#E8F0F8]"
          >
            {label}
            {required && <span className="text-[#D93025] ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            value={value}
            onChange={onChange}
            required={required}
            className={`w-full h-10 pl-3.5 pr-9 text-[13px] rounded-xl appearance-none transition-all cursor-pointer bg-white dark:bg-[#162C46] ${borderClass} text-[#202124] dark:text-[#E8F0F8] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30 dark:focus:ring-[#8AB4F8]/40 truncate disabled:opacity-50 disabled:cursor-not-allowed ${
              error
                ? "ring-2 ring-[#D93025] focus:ring-[#D93025]"
                : ""
            } ${className}`}
            {...props}
          >
            {children}
          </select>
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

AdminSelect.displayName = "AdminSelect";
