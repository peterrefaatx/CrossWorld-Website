import React from "react";

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-12 px-4 text-center font-gsc shadow-none border-0 ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-[#F1F3F4] dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] flex items-center justify-center mb-3 text-[#5F6368] dark:text-[#9AA0A6]">
          <Icon className="w-6 h-6" />
        </div>
      )}

      {title && (
        <h4 className="text-sm font-medium text-[#202124] dark:text-[#E8EAED] tracking-tight mb-1">
          {title}
        </h4>
      )}

      {description && (
        <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] max-w-sm mb-4">
          {description}
        </p>
      )}

      {action && <div>{action}</div>}
    </div>
  );
}
