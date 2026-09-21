import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Trash2,
  Mail,
  Phone,
  Filter,
  Clock,
  Briefcase,
  Euro,
  FileCheck2,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Search,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "./Dashboard";
import { useTranslation } from "react-i18next";

const FILTERS = [
  { key: "all", labelKey: "admin.allFilter" },
  { key: "new", labelKey: "admin.statusNew" },
  { key: "read", labelKey: "admin.statusRead" },
  { key: "replied", labelKey: "admin.statusReplied" },
  { key: "nomad", label: "الرحالة الرقمي", labelEn: "Digital Nomad" },
];

function formatDateTime(rawDate, lang = "ar") {
  if (!rawDate) return "";
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    const isAr = lang === "ar";
    const datePart = d.toLocaleDateString(isAr ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString(isAr ? "ar-EG" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart} • ${timePart}`;
  } catch {
    return String(rawDate);
  }
}

function extractDigitalNomadInfo(s) {
  if (s.digitalNomadDetails && typeof s.digitalNomadDetails === "object") {
    return s.digitalNomadDetails;
  }

  // Check top-level properties
  if (
    s.currentJob ||
    s.salary3000 ||
    s.hasSchengen ||
    s.hasCommercialRegister ||
    s.hasDegreeOrExperience
  ) {
    const mapVal = (val, type) => {
      if (!val) return "";
      if (val === "yes") return type === "salary" ? "نعم (3000€+)" : "نعم";
      if (val === "no") return "لا";
      if (val === "no-can-get") return "يمكن استخراجها بسهولة";
      return val;
    };
    return {
      currentJob: s.currentJob || "",
      salary3000: mapVal(s.salary3000, "salary"),
      hasSchengen: mapVal(s.hasSchengen),
      hasCommercialRegister: mapVal(s.hasCommercialRegister),
      hasDegreeOrExperience: mapVal(s.hasDegreeOrExperience),
      notes: s.notes || "",
    };
  }

  // Parse structured message if answers were compiled with bullet points
  if (s.message && s.message.includes("•")) {
    const lines = s.message.split("\n");
    const getVal = (keyword) => {
      const line = lines.find((l) => l.includes(keyword));
      if (!line) return "";
      const idx = line.indexOf(":");
      return idx !== -1 ? line.slice(idx + 1).trim() : "";
    };

    const job = getVal("العمل الحالي") || getVal("Current occupation");
    if (job || lines.some((l) => l.includes("3000") || l.includes("شنجن"))) {
      return {
        currentJob: job,
        salary3000: getVal("3000") || getVal("الراتب") || getVal("salary"),
        hasSchengen: getVal("شنجن") || getVal("Schengen"),
        hasCommercialRegister: getVal("سجل تجاري") || getVal("commercial"),
        hasDegreeOrExperience: getVal("شهادة جامعية") || getVal("خبرة") || getVal("degree"),
        notes: getVal("ملاحظات إضافية") || getVal("Additional notes"),
      };
    }
  }

  // Check if service name indicates digital nomad
  const sName = (s.service || "").toLowerCase();
  if (sName.includes("nomad") || sName.includes("رحالة") || sName.includes("الرقمي")) {
    return {
      currentJob: s.currentJob || "",
      salary3000: s.salary3000 || "",
      hasSchengen: s.hasSchengen || "",
      hasCommercialRegister: s.hasCommercialRegister || "",
      hasDegreeOrExperience: s.hasDegreeOrExperience || "",
      notes: "",
    };
  }

  return null;
}

function PanelCard({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {children}
    </div>
  );
}

export default function Submissions() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar";
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState(new Set());

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.submissions.getAll();
      setList(data);
    } catch (error) {
      toast.error("Failed to load submissions");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.submissions.updateStatus(id, status);
      toast.success("Updated status");
      load();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const del = async (id) => {
    if (!confirm(t("admin.confirmDeleteSubmission", "هل أنت متأكد من حذف هذا الطلب؟"))) return;
    try {
      await api.submissions.delete(id);
      toast.success(t("admin.deletedSuccess", "تم الحذف بنجاح"));
      load();
    } catch (error) {
      toast.error("Failed to delete submission");
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isNomadSubmission = (s) => {
    const sName = (s.service || "").toLowerCase();
    const sKey = (s.serviceKey || "").toLowerCase();
    return (
      sKey === "digital-nomad" ||
      sName.includes("nomad") ||
      sName.includes("رحالة") ||
      sName.includes("الرقمي") ||
      Boolean(s.digitalNomadDetails) ||
      Boolean(s.currentJob) ||
      (s.message && s.message.includes("العمل الحالي"))
    );
  };

  // Filter by status or digital nomad category
  const filtered = list.filter((s) => {
    if (filter === "nomad") {
      if (!isNomadSubmission(s)) return false;
    } else if (filter !== "all") {
      if ((s.status || "new") !== filter) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (s.name || "").toLowerCase().includes(q);
      const matchEmail = (s.email || "").toLowerCase().includes(q);
      const matchPhone = (s.phone || "").toLowerCase().includes(q);
      const matchService = (s.service || "").toLowerCase().includes(q);
      const matchJob = (s.currentJob || "").toLowerCase().includes(q);
      const matchMsg = (s.message || "").toLowerCase().includes(q);
      return matchName || matchEmail || matchPhone || matchService || matchJob || matchMsg;
    }
    return true;
  });

  const countFor = (key) => {
    if (key === "all") return list.length;
    if (key === "nomad") return list.filter(isNomadSubmission).length;
    return list.filter((s) => (s.status || "new") === key).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {t("admin.submissions", "طلبات التواصل والاستشارات")}
          </h1>
          <p className="text-sm text-white/35 mt-1 font-medium">
            {t(
              "admin.reviewSubmissionsDesc",
              "راجع طلبات التواصل واستبيانات الرحالة الرقمي مع التاريخ والوقت والتفاصيل الكاملة"
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <Filter className="w-3.5 h-3.5 text-white/30" />
            <span className="text-xs font-bold text-white/60">
              {filtered.length} / {list.length} {isRTL ? "طلب" : "Submissions"}
            </span>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filter Buttons */}
        <div className="flex gap-2 flex-wrap items-center">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            const count = countFor(f.key);
            const labelText = f.labelKey
              ? t(f.labelKey)
              : isRTL
              ? f.label
              : f.labelEn || f.label;

            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer"
                style={
                  active
                    ? {
                        background:
                          f.key === "nomad"
                            ? "linear-gradient(135deg, #0d4268, #3a7fad)"
                            : "linear-gradient(135deg, #e87a10, #f5a040)",
                        color: "white",
                        boxShadow: "0 4px 12px rgba(232,122,16,0.25)",
                        border: "1px solid transparent",
                      }
                    : {
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "rgba(255,255,255,0.55)",
                      }
                }
              >
                {f.key === "nomad" && <Sparkles className="w-3 h-3 text-amber-300" />}
                {labelText}
                <span
                  className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                    active ? "bg-white/20 text-white" : "bg-white/08 text-white/40"
                  }`}
                  style={{
                    background: active
                      ? "rgba(255,255,255,0.2)"
                      : "rgba(255,255,255,0.08)",
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute inset-y-0 start-3 my-auto text-white/30 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRTL ? "بحث بالاسم، الإيميل، الهاتف..." : "Search submissions..."}
            className="w-full bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-xs rounded-xl ps-9 pe-3 py-2 outline-none focus:border-[#e87a10]/50 transition-colors"
          />
        </div>
      </div>

      <PanelCard>
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-xl animate-pulse"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
                <div className="flex-1 space-y-2">
                  <div
                    className="h-3.5 w-48 rounded animate-pulse"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                  />
                  <div
                    className="h-3 w-64 rounded animate-pulse"
                    style={{ background: "rgba(255,255,255,0.04)" }}
                  />
                  <div
                    className="h-3 w-80 rounded animate-pulse"
                    style={{ background: "rgba(255,255,255,0.03)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length ? (
          filtered.map((s, i) => {
            const nomad = extractDigitalNomadInfo(s);
            const isExpanded = expandedIds.has(s.id);
            const submissionDateTime = formatDateTime(
              s.created_at || s.created_date || s.createdAt,
              currentLang
            );
            const phoneDigits = s.phone ? s.phone.replace(/[^\d+]/g, "").replace(/^\+/, "") : "";

            return (
              <div
                key={s.id}
                className="flex flex-col gap-4 px-5 sm:px-6 py-5 transition-all duration-150 hover:bg-white/[0.015] group"
                style={{
                  borderBottom:
                    i < filtered.length - 1
                      ? "1px solid rgba(255,255,255,0.05)"
                      : "none",
                }}
              >
                {/* Main Row: Header + Badges + Actions */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Left: Avatar & Personal Info */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0 shadow-md"
                      style={{
                        background: nomad
                          ? "linear-gradient(135deg, #032c48, #0d4268)"
                          : "linear-gradient(135deg, #1e3a5f, #2e5984)",
                      }}
                    >
                      {s.name?.slice(0, 1)?.toUpperCase() || "C"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap mb-1">
                        <span className="text-sm sm:text-base font-bold text-white tracking-wide">
                          {s.name}
                        </span>
                        <StatusBadge status={s.status || "new"} />

                        {/* Exact Date & Time */}
                        {submissionDateTime && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/50 bg-white/[0.04] px-2.5 py-0.5 rounded-md border border-white/[0.06]">
                            <Clock className="w-3 h-3 text-[#e87a10]" />
                            <span>{submissionDateTime}</span>
                          </span>
                        )}
                      </div>

                      {/* Contact Badges */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {s.email && (
                          <a
                            href={`mailto:${s.email}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors hover:text-white"
                            style={{
                              background: "rgba(58,127,173,0.12)",
                              color: "#8dc5e3",
                              border: "1px solid rgba(58,127,173,0.2)",
                            }}
                          >
                            <Mail className="w-3 h-3" />
                            <span>{s.email}</span>
                          </a>
                        )}

                        {s.phone && (
                          <a
                            href={`tel:${s.phone}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors hover:text-white"
                            style={{
                              background: "rgba(58,127,173,0.12)",
                              color: "#8dc5e3",
                              border: "1px solid rgba(58,127,173,0.2)",
                            }}
                            dir="ltr"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{s.phone}</span>
                          </a>
                        )}

                        {phoneDigits && (
                          <a
                            href={`https://wa.me/${phoneDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20"
                          >
                            <span>واتساب WhatsApp</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {s.service && (
                          <span
                            className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                            style={{
                              background: "rgba(232,122,16,0.12)",
                              color: "#f59e0b",
                              border: "1px solid rgba(232,122,16,0.25)",
                            }}
                          >
                            {s.service}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Status Change & Delete */}
                  <div className="flex items-center gap-2 flex-shrink-0 self-start sm:self-center">
                    <select
                      value={s.status || "new"}
                      onChange={(e) => updateStatus(s.id, e.target.value)}
                      className="text-xs font-bold rounded-xl px-3 py-2 outline-none cursor-pointer transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        color: "rgba(255,255,255,0.85)",
                      }}
                    >
                      <option value="new" className="bg-[#032C48] text-white">{t("admin.statusNew", "جديد")}</option>
                      <option value="read" className="bg-[#032C48] text-white">{t("admin.statusRead", "تمت القراءة")}</option>
                      <option value="replied" className="bg-[#032C48] text-white">{t("admin.statusReplied", "تم الرد")}</option>
                      <option value="pending" className="bg-[#032C48] text-white">{t("admin.statusPending", "قيد المتابعة")}</option>
                      <option value="done" className="bg-[#032C48] text-white">{t("admin.statusDone", "مكتمل")}</option>
                    </select>

                    <button
                      onClick={() => del(s.id)}
                      className="p-2 rounded-lg transition-all duration-200 text-white/30 hover:text-red-400 hover:bg-red-500/10"
                      title={t("admin.delete", "حذف")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Digital Nomad Questionnaire Card - All Questions Answered in Form */}
                {nomad && (
                  <div className="p-4 sm:p-5 rounded-xl bg-[#032C48]/40 border border-[#3a7fad]/25 relative overflow-hidden">
                    <div className="flex items-center gap-2 mb-3 text-xs font-extrabold text-[#f59e0b]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isRTL ? "إجابات استبيان الرحالة الرقمي (Digital Nomad)" : "Digital Nomad Questionnaire Answers"}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {/* Q1: Current Job */}
                      <div className="bg-white/[0.03] p-3 rounded-lg border border-white/[0.05]">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/45 mb-1">
                          <Briefcase className="w-3 h-3 text-[#f59e0b]" />
                          <span>{isRTL ? "العمل / التخصص الحالي" : "Current Occupation"}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-white">
                          {nomad.currentJob || (isRTL ? "غير محدد" : "Not specified")}
                        </div>
                      </div>

                      {/* Q2: Monthly Income 3000€+ */}
                      <div className="bg-white/[0.03] p-3 rounded-lg border border-white/[0.05]">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/45 mb-1">
                          <Euro className="w-3 h-3 text-emerald-400" />
                          <span>{isRTL ? "الراتب الشهري 3000€ أو أكثر" : "Monthly Income €3k+"}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-white flex items-center gap-1.5">
                          <span
                            className={`inline-block w-2 h-2 rounded-full ${
                              (nomad.salary3000 || "").includes("نعم") || (nomad.salary3000 || "").toLowerCase().includes("yes")
                                ? "bg-emerald-400"
                                : "bg-red-400"
                            }`}
                          />
                          <span>{nomad.salary3000 || (isRTL ? "غير محدد" : "Not specified")}</span>
                        </div>
                      </div>

                      {/* Q3: Valid Schengen Visa */}
                      <div className="bg-white/[0.03] p-3 rounded-lg border border-white/[0.05]">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/45 mb-1">
                          <ShieldCheck className="w-3 h-3 text-blue-400" />
                          <span>{isRTL ? "تأشيرة شنجن سارية" : "Valid Schengen Visa"}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-white flex items-center gap-1.5">
                          <span
                            className={`inline-block w-2 h-2 rounded-full ${
                              (nomad.hasSchengen || "").includes("نعم") || (nomad.hasSchengen || "").toLowerCase().includes("yes")
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                            }`}
                          />
                          <span>{nomad.hasSchengen || (isRTL ? "غير محدد" : "Not specified")}</span>
                        </div>
                      </div>

                      {/* Q4: Commercial Register / Syndicate */}
                      <div className="bg-white/[0.03] p-3 rounded-lg border border-white/[0.05]">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/45 mb-1">
                          <FileCheck2 className="w-3 h-3 text-purple-400" />
                          <span>{isRTL ? "سجل تجاري فردي أو نقابة" : "Commercial Register / Syndicate"}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-white flex items-center gap-1.5">
                          <span
                            className={`inline-block w-2 h-2 rounded-full ${
                              (nomad.hasCommercialRegister || "").includes("نعم") || (nomad.hasCommercialRegister || "").toLowerCase().includes("yes")
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                            }`}
                          />
                          <span>{nomad.hasCommercialRegister || (isRTL ? "غير محدد" : "Not specified")}</span>
                        </div>
                      </div>

                      {/* Q5: University Degree or 5y Experience */}
                      <div className="bg-white/[0.03] p-3 rounded-lg border border-white/[0.05] sm:col-span-2 lg:col-span-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/45 mb-1">
                          <GraduationCap className="w-3 h-3 text-indigo-400" />
                          <span>{isRTL ? "شهادة جامعية أو خبرة 5 سنوات في مجاله" : "Degree or 5y Work Experience"}</span>
                        </div>
                        <div className="text-xs sm:text-[13px] font-bold text-white flex items-center gap-1.5">
                          <span
                            className={`inline-block w-2 h-2 rounded-full ${
                              (nomad.hasDegreeOrExperience || "").includes("نعم") || (nomad.hasDegreeOrExperience || "").toLowerCase().includes("yes")
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                            }`}
                          />
                          <span>{nomad.hasDegreeOrExperience || (isRTL ? "غير محدد" : "Not specified")}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Additional Notes or Regular Message */}
                {s.message && (
                  <div className="bg-white/[0.02] p-3.5 sm:p-4 rounded-xl border border-white/[0.05]">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-bold text-white/40 flex items-center gap-1.5">
                        <MessageSquare className="w-3 h-3" />
                        <span>{isRTL ? "نص الرسالة / التفاصيل" : "Message / Full Details"}</span>
                      </span>

                      {s.message.length > 120 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(s.id)}
                          className="text-[11px] font-bold text-[#e87a10] hover:text-[#f5a040] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>{isExpanded ? (isRTL ? "إخفاء التفاصيل" : "Collapse") : (isRTL ? "عرض كامل النص" : "Expand")}</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    <p
                      className={`text-xs sm:text-[13px] text-white/70 leading-relaxed whitespace-pre-line font-sans ${
                        !isExpanded && s.message.length > 120 ? "line-clamp-2" : ""
                      }`}
                    >
                      {s.message}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <Mail className="w-6 h-6 text-white/20" />
            </div>
            <p className="text-sm text-white/30 font-semibold">
              {t("admin.noNewSubmissions", "لا توجد طلبات")}
            </p>
          </div>
        )}
      </PanelCard>
    </div>
  );
}