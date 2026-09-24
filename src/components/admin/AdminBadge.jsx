import React from "react";
import { useTranslation } from "react-i18next";

export function AdminBadge({
  status,
  children,
  className = "",
  dot = true,
  size = "sm",
}) {
  const { t } = useTranslation();

  const statusMap = {
    new: {
      label: t("admin.statusNew", "New"),
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      dotClass: "bg-rose-500",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      dotClass: "bg-amber-500",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      dotClass: "bg-slate-500",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      dotClass: "bg-blue-500",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dotClass: "bg-emerald-500",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dotClass: "bg-emerald-500",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      dotClass: "bg-rose-500",
    },
    published: {
      label: t("admin.published", "Published"),
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dotClass: "bg-emerald-500",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
      dotClass: "bg-slate-400",
    },
    admin: {
      label: "Admin",
      badgeClass: "bg-[#032C48]/10 text-[#032C48] border-[#032C48]/20",
      dotClass: "bg-[#032C48]",
    },
    editor: {
      label: "Editor",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      dotClass: "bg-slate-500",
    },
  };

  const key = String(status || "").toLowerCase();
  const config = statusMap[key] || {
    label: children || status,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
  };

  const sizeClasses = {
    xs: "text-[10px] px-1.5 py-0.5",
    sm: "text-[11px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${config.badgeClass} ${sizeClasses[size] || sizeClasses.sm} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dotClass}`}
        />
      )}
      <span>{children || config.label}</span>
    </span>
  );
}
