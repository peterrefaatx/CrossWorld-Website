import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Trash2, Mail, Phone, Filter } from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "./Dashboard";
import { useTranslation } from "react-i18next";

const FILTERS = [
  { key: "all", labelKey: "admin.allFilter" },
  { key: "new", labelKey: "admin.statusNew" },
  { key: "read", labelKey: "admin.statusRead" },
  { key: "replied", labelKey: "admin.statusReplied" },
];

function PanelCard({ children, className = "" }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
      {children}
    </div>
  );
}

export default function Submissions() {
  const { t, i18n } = useTranslation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.submissions.getAll();
      setList(data);
    } catch (error) {
      toast.error('Failed to load submissions');
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.submissions.updateStatus(id, status);
      load();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const del = async (id) => {
    if (!confirm(t('admin.confirmDeleteSubmission'))) return;
    try {
      await api.submissions.delete(id);
      toast.success(t('admin.deletedSuccess'));
      load();
    } catch (error) {
      toast.error('Failed to delete submission');
    }
  };

  const filtered = filter === "all" ? list : list.filter(s => (s.status || "new") === filter);

  const countFor = (key) => key === "all" ? list.length : list.filter(s => (s.status || "new") === key).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">{t('admin.submissions')}</h1>
          <p className="text-sm text-white/35 mt-1 font-medium">{t('admin.reviewSubmissionsDesc')}</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <Filter className="w-3.5 h-3.5 text-white/30" />
          <span className="text-xs font-bold text-white/50">
            {list.length} {i18n.language === 'ar' ? 'طلب' : 'submissions'}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => {
          const active = filter === f.key;
          const count = countFor(f.key);
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all duration-200"
              style={active ? {
                background: "linear-gradient(135deg, #e87a10, #f5a040)",
                color: "white",
                boxShadow: "0 4px 12px rgba(232,122,16,0.25)",
                border: "1px solid transparent",
              } : {
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.45)",
              }}>
              {t(f.labelKey)}
              <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${active ? "bg-white/20 text-white" : "bg-white/08 text-white/30"}`}
                style={{ background: active ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)" }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <PanelCard>
        {loading ? (
          <div className="p-5 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-full animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                  <div className="h-2.5 w-64 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
                  <div className="h-2.5 w-48 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.03)" }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length ? filtered.map((s, i) => (
          <div key={s.id}
            className="flex flex-col sm:flex-row gap-4 sm:items-start px-5 py-5 transition-all duration-150 hover:bg-white/[0.02] group"
            style={{ borderBottom: i < filtered.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0 mt-0.5"
              style={{ background: "linear-gradient(135deg, #032c48, #0d4268)", boxShadow: "0 2px 8px rgba(13,66,104,0.4)" }}>
              {s.name?.slice(0, 1)?.toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 mb-2 flex-wrap">
                <span className="text-sm font-bold text-white/85">{s.name}</span>
                <StatusBadge status={s.status || "new"} />
                <span className="text-[10px] text-white/25 font-medium">{s.created_date?.slice(0, 10)}</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-2.5">
                {s.email && (
                  <a href={`mailto:${s.email}`}
                    className="flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-colors hover:text-blue-300"
                    style={{ background: "rgba(58,127,173,0.12)", color: "#7ab8d8", border: "1px solid rgba(58,127,173,0.15)" }}>
                    <Mail className="w-3 h-3" />{s.email}
                  </a>
                )}
                {s.phone && (
                  <a href={`tel:${s.phone}`}
                    className="flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-lg transition-colors hover:text-blue-300"
                    style={{ background: "rgba(58,127,173,0.12)", color: "#7ab8d8", border: "1px solid rgba(58,127,173,0.15)" }}
                    dir="ltr">
                    <Phone className="w-3 h-3" />{s.phone}
                  </a>
                )}
                {s.service && (
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg"
                    style={{ background: "rgba(232,122,16,0.12)", color: "#e87a10", border: "1px solid rgba(232,122,16,0.2)" }}>
                    {s.service}
                  </span>
                )}
              </div>

              {s.message && (
                <p className="text-xs text-white/35 leading-relaxed line-clamp-2">{s.message}</p>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 sm:mt-0">
              <select
                value={s.status || "new"}
                onChange={e => updateStatus(s.id, e.target.value)}
                className="text-xs font-semibold rounded-xl px-3 py-2 outline-none cursor-pointer transition-all duration-200"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "rgba(255,255,255,0.65)",
                }}>
                <option value="new">{t('admin.statusNew')}</option>
                <option value="read">{t('admin.statusRead')}</option>
                <option value="replied">{t('admin.statusReplied')}</option>
                <option value="pending">{t('admin.statusPending')}</option>
                <option value="done">{t('admin.statusDone')}</option>
              </select>
              <button onClick={() => del(s.id)}
                className="p-2 rounded-lg transition-all duration-200 text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100"
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <Mail className="w-6 h-6 text-white/20" />
            </div>
            <p className="text-sm text-white/30 font-semibold">{t('admin.noNewSubmissions')}</p>
          </div>
        )}
      </PanelCard>
    </div>
  );
}