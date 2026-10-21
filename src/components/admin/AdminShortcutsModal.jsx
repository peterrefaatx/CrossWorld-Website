import React from "react";
import { AdminModal } from "./AdminModal";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminShortcutsModal({ open, onClose }) {
  const { isDark } = useAdminTheme();

  const shortcutGroups = [
    {
      title: "Universal & Controls",
      items: [
        { keys: ["Esc"], label: "Close active modal / Dismiss dropdown / Collapse sidebar" },
        { keys: ["?"], label: "Open this keyboard shortcuts cheat sheet" },
        { keys: ["T"], label: "Toggle Theme (Google Light ⇄ Dark)" },
        { keys: ["["], label: "Toggle Sidebar (Expand ⇄ Collapse)" },
        { keys: ["/"], label: "Focus page search bar" },
      ],
    },
    {
      title: "Page Actions (when not typing)",
      items: [
        { keys: ["M"], label: "Submissions: Open Emails page" },
        { keys: ["R"], label: "Submissions & Dashboard: Refresh live pipeline" },
        { keys: ["N"], label: "Articles & Testimonials: Open new item modal" },
        { keys: ["H"], label: "Invoices: Open saved invoices archive modal" },
        { keys: ["Ctrl", "S"], label: "Invoices: Save invoice to JSON database" },
        { keys: ["Ctrl", "P"], label: "Invoices: Print or export current invoice" },
      ],
    },
  ];

  return (
    <AdminModal
      open={open}
      onClose={onClose}
      title="Keyboard Shortcuts"
      maxWidth="max-w-md"
    >
      <div className="space-y-4 py-1 text-xs font-gsc">
        {shortcutGroups.map((group, idx) => (
          <div key={idx} className="space-y-2">
            <div className="text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
              {group.title}
            </div>
            <div className="divide-y rounded-lg overflow-hidden border-0 divide-[#E8EAED] dark:divide-[#333537] bg-[#F0F4F9] dark:bg-[#282A2C]">
              {group.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between px-3.5 py-2.5 gap-3">
                  <span className="text-[#202124] dark:text-[#E8EAED]">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k, kIdx) => (
                      <kbd
                        key={kIdx}
                        className="min-w-[22px] px-2 py-0.5 text-[11px] font-mono font-medium rounded-lg text-center bg-white dark:bg-[#1E1F20] text-[#202124] dark:text-[#E8EAED] border-0 shadow-none"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className={`text-[11px] text-center pt-2 ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
          Shortcuts are automatically paused when typing inside text inputs.
        </div>
      </div>
    </AdminModal>
  );
}
