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
      textClass: "text-[#C5221F]",
      dotClass: "bg-[#D93025]",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      textClass: "text-[#B06000]",
      dotClass: "bg-[#F29900]",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      textClass: "text-[#5F6368]",
      dotClass: "bg-[#5F6368]",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      textClass: "text-[#1967D2]",
      dotClass: "bg-[#1A73E8]",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      textClass: "text-[#137333]",
      dotClass: "bg-[#1E8E3E]",
    },
    not_qualified: {
      label: t("admin.statusNotQualified", "Not Qualified"),
      textClass: "text-[#5F6368]",
      dotClass: "bg-[#80868B]",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      textClass: "text-[#137333]",
      dotClass: "bg-[#1E8E3E]",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      textClass: "text-[#C5221F]",
      dotClass: "bg-[#D93025]",
    },
    published: {
      label: t("admin.published", "Published"),
      textClass: "text-[#137333]",
      dotClass: "bg-[#1E8E3E]",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      textClass: "text-[#5F6368]",
      dotClass: "bg-[#80868B]",
    },
    admin: {
      label: "Admin",
      textClass: "text-[#1A73E8]",
      dotClass: "bg-[#1A73E8]",
    },
    editor: {
      label: "Editor",
      textClass: "text-[#5F6368]",
      dotClass: "bg-[#5F6368]",
    },
    staff: {
      label: "Staff",
      textClass: "text-[#137333]",
      dotClass: "bg-[#1E8E3E]",
    },
    active: {
      label: "Active",
      textClass: "text-[#137333]",
      dotClass: "bg-[#1E8E3E]",
    },
  };

  const darkStatusMap = {
    new: {
      label: t("admin.statusNew", "New"),
      textClass: "text-[#F28B82]",
      dotClass: "bg-[#EA4335]",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      textClass: "text-[#FDD663]",
      dotClass: "bg-[#FBBC04]",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      textClass: "text-[#9AA0A6]",
      dotClass: "bg-[#9AA0A6]",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      textClass: "text-[#8AB4F8]",
      dotClass: "bg-[#4285F4]",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      textClass: "text-[#81C995]",
      dotClass: "bg-[#34A853]",
    },
    not_qualified: {
      label: t("admin.statusNotQualified", "Not Qualified"),
      textClass: "text-[#9AA0A6]",
      dotClass: "bg-[#80868B]",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      textClass: "text-[#81C995]",
      dotClass: "bg-[#34A853]",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      textClass: "text-[#F28B82]",
      dotClass: "bg-[#EA4335]",
    },
    published: {
      label: t("admin.published", "Published"),
      textClass: "text-[#81C995]",
      dotClass: "bg-[#34A853]",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      textClass: "text-[#9AA0A6]",
      dotClass: "bg-[#80868B]",
    },
    admin: {
      label: "Admin",
      textClass: "text-[#8AB4F8]",
      dotClass: "bg-[#4285F4]",
    },
    editor: {
      label: "Editor",
      textClass: "text-[#BDC1C6]",
      dotClass: "bg-[#9AA0A6]",
    },
    staff: {
      label: "Staff",
      textClass: "text-[#81C995]",
      dotClass: "bg-[#34A853]",
    },
    active: {
      label: "Active",
      textClass: "text-[#81C995]",
      dotClass: "bg-[#34A853]",
    },
  };

  const statusMap = isDark ? darkStatusMap : lightStatusMap;
  const key = String(status || "").toLowerCase();
  const config = statusMap[key] || {
    label: children || status,
    textClass: isDark ? "text-[#B9CBE0]" : "text-[#5F6368]",
    dotClass: isDark ? "bg-[#94ADC7]" : "bg-[#5F6368]",
  };

  const sizeClasses = {
    xs: "text-[10px] font-medium",
    sm: "text-[11px] font-medium",
    md: "text-xs font-medium",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-gsc ${config.textClass} ${sizeClasses[size] || sizeClasses.sm} ${className}`}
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
