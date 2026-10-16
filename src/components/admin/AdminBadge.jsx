import React from "react";
import { useTranslation } from "react-i18next";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminBadge({
  status,
  children,
  className = "",
  dot = true,
  size = "sm",
}) {
  const { t } = useTranslation();
  const { isDark } = useAdminTheme();

  const lightStatusMap = {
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
      badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-200",
      dotClass: "bg-zinc-500",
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
      badgeClass: "bg-zinc-100 text-zinc-600 border-zinc-200",
      dotClass: "bg-zinc-400",
    },
    admin: {
      label: "Admin",
      badgeClass: "bg-zinc-900/10 text-zinc-900 border-zinc-900/20",
      dotClass: "bg-zinc-900",
    },
    editor: {
      label: "Editor",
      badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-200",
      dotClass: "bg-zinc-500",
    },
  };

  const darkStatusMap = {
    new: {
      label: t("admin.statusNew", "New"),
      badgeClass: "bg-rose-950/50 text-rose-300 border-rose-800/70",
      dotClass: "bg-rose-400",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      badgeClass: "bg-amber-950/50 text-amber-300 border-amber-800/70",
      dotClass: "bg-amber-400",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      badgeClass: "bg-zinc-800/90 text-zinc-300 border-zinc-700/70",
      dotClass: "bg-zinc-400",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      badgeClass: "bg-blue-950/50 text-blue-300 border-blue-800/70",
      dotClass: "bg-blue-400",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      badgeClass: "bg-emerald-950/50 text-emerald-300 border-emerald-800/70",
      dotClass: "bg-emerald-400",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      badgeClass: "bg-emerald-950/50 text-emerald-300 border-emerald-800/70",
      dotClass: "bg-emerald-400",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      badgeClass: "bg-rose-950/50 text-rose-300 border-rose-800/70",
      dotClass: "bg-rose-400",
    },
    published: {
      label: t("admin.published", "Published"),
      badgeClass: "bg-emerald-950/50 text-emerald-300 border-emerald-800/70",
      dotClass: "bg-emerald-400",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      badgeClass: "bg-zinc-800/80 text-zinc-400 border-zinc-700/80",
      dotClass: "bg-zinc-500",
    },
    admin: {
      label: "Admin",
      badgeClass: "bg-zinc-800 text-zinc-100 border-zinc-700",
      dotClass: "bg-zinc-200",
    },
    editor: {
      label: "Editor",
      badgeClass: "bg-zinc-800/80 text-zinc-300 border-zinc-700",
      dotClass: "bg-zinc-400",
    },
  };

  const statusMap = isDark ? darkStatusMap : lightStatusMap;
  const key = String(status || "").toLowerCase();
  const config = statusMap[key] || {
    label: children || status,
    badgeClass: isDark
      ? "bg-zinc-800/80 text-zinc-300 border-zinc-700"
      : "bg-zinc-100 text-zinc-700 border-zinc-200",
    dotClass: isDark ? "bg-zinc-400" : "bg-zinc-500",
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
