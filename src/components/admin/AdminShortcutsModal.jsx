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
        { keys: ["T"], label: "Toggle Theme (Linear Zinc ⇄ Matte Black)" },
        { keys: ["["], label: "Toggle Sidebar (Expand ⇄ Collapse)" },
        { keys: ["/"], label: "Focus page search bar" },
      ],
    },
    {
      title: "Page Actions (when not typing)",
      items: [
        { keys: ["M"], label: "Submissions: Open Email Lists & Campaigns modal" },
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
      description="Work faster across the CrossWorld Admin Panel"
      maxWidth="max-w-md"
    >
      <div className="space-y-4 py-1 text-xs">
        {shortcutGroups.map((group, idx) => (
          <div key={idx} className="space-y-2">
            <div className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
              {group.title}
            </div>
            <div className={`divide-y rounded-xl border overflow-hidden ${
              isDark ? "border-zinc-800/80 divide-zinc-800/60 bg-zinc-900/40" : "border-zinc-200/80 divide-zinc-100 bg-zinc-50/50"
            }`}>
              {group.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between px-3.5 py-2.5 gap-3">
                  <span className={isDark ? "text-zinc-300" : "text-zinc-700"}>
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.keys.map((k, kIdx) => (
                      <kbd
                        key={kIdx}
                        className={`min-w-[22px] px-1.5 py-0.5 text-[11px] font-mono font-semibold rounded border text-center shadow-2xs ${
                          isDark
                            ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                            : "bg-white border-zinc-300 text-zinc-800"
                        }`}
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
