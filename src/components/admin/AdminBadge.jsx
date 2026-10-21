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
      badgeClass: "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]",
      dotClass: "bg-[#D93025]",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      badgeClass: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
      dotClass: "bg-[#F29900]",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      badgeClass: "bg-[#F1F3F4] text-[#3C4043] border-[#DADCE0]",
      dotClass: "bg-[#5F6368]",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      badgeClass: "bg-[#E8F0FE] text-[#1967D2] border-[#D2E3FC]",
      dotClass: "bg-[#1A73E8]",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      badgeClass: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
      dotClass: "bg-[#1E8E3E]",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      badgeClass: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
      dotClass: "bg-[#1E8E3E]",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      badgeClass: "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]",
      dotClass: "bg-[#D93025]",
    },
    published: {
      label: t("admin.published", "Published"),
      badgeClass: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
      dotClass: "bg-[#1E8E3E]",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      badgeClass: "bg-[#F1F3F4] text-[#5F6368] border-[#DADCE0]",
      dotClass: "bg-[#80868B]",
    },
    admin: {
      label: "Admin",
      badgeClass: "bg-[#E8F0FE] text-[#1A73E8] border-[#D2E3FC]",
      dotClass: "bg-[#1A73E8]",
    },
    editor: {
      label: "Editor",
      badgeClass: "bg-[#F1F3F4] text-[#3C4043] border-[#DADCE0]",
      dotClass: "bg-[#5F6368]",
    },
  };

  const darkStatusMap = {
    new: {
      label: t("admin.statusNew", "New"),
      badgeClass: "bg-[#3C1E1E] text-[#F28B82] border-[#5C2B29]",
      dotClass: "bg-[#EA4335]",
    },
    pending: {
      label: t("admin.statusPending", "Pending"),
      badgeClass: "bg-[#3D2F0B] text-[#FDD663] border-[#664D03]",
      dotClass: "bg-[#FBBC04]",
    },
    read: {
      label: t("admin.statusRead", "Read"),
      badgeClass: "bg-[#282A2C] text-[#BDC1C6] border-[#3C4043]",
      dotClass: "bg-[#9AA0A6]",
    },
    replied: {
      label: t("admin.statusReplied", "Replied"),
      badgeClass: "bg-[#172B4D] text-[#8AB4F8] border-[#1A3A6B]",
      dotClass: "bg-[#4285F4]",
    },
    done: {
      label: t("admin.statusDone", "Done"),
      badgeClass: "bg-[#133A20] text-[#81C995] border-[#1D542E]",
      dotClass: "bg-[#34A853]",
    },
    approved: {
      label: t("admin.approved", "Approved"),
      badgeClass: "bg-[#133A20] text-[#81C995] border-[#1D542E]",
      dotClass: "bg-[#34A853]",
    },
    rejected: {
      label: t("admin.rejected", "Rejected"),
      badgeClass: "bg-[#3C1E1E] text-[#F28B82] border-[#5C2B29]",
      dotClass: "bg-[#EA4335]",
    },
    published: {
      label: t("admin.published", "Published"),
      badgeClass: "bg-[#133A20] text-[#81C995] border-[#1D542E]",
      dotClass: "bg-[#34A853]",
    },
    draft: {
      label: t("admin.draft", "Draft"),
      badgeClass: "bg-[#282A2C] text-[#9AA0A6] border-[#3C4043]",
      dotClass: "bg-[#80868B]",
    },
    admin: {
      label: "Admin",
      badgeClass: "bg-[#172B4D] text-[#8AB4F8] border-[#1A3A6B]",
      dotClass: "bg-[#4285F4]",
    },
    editor: {
      label: "Editor",
      badgeClass: "bg-[#282A2C] text-[#BDC1C6] border-[#3C4043]",
      dotClass: "bg-[#9AA0A6]",
    },
  };

  const statusMap = isDark ? darkStatusMap : lightStatusMap;
  const key = String(status || "").toLowerCase();
  const config = statusMap[key] || {
    label: children || status,
    badgeClass: isDark
      ? "bg-[#282A2C] text-[#BDC1C6] border-[#3C4043]"
      : "bg-[#F1F3F4] text-[#3C4043] border-[#DADCE0]",
    dotClass: isDark ? "bg-[#9AA0A6]" : "bg-[#5F6368]",
  };

  const sizeClasses = {
    xs: "text-[10px] px-2 py-0.5 font-medium",
    sm: "text-[11px] px-2.5 py-0.5 font-medium",
    md: "text-xs px-3 py-1 font-medium",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-gsc rounded-full border ${config.badgeClass} ${sizeClasses[size] || sizeClasses.sm} ${className}`}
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
