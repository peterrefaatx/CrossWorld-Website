import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Trash2, Mail, Phone, Clock, Briefcase, Euro,
  FileCheck2, GraduationCap, ChevronDown, ChevronUp,
  MessageSquare, Sparkles, ExternalLink, Search, ShieldCheck,
  CheckCircle2, Copy, Check, CornerDownRight, AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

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

function StatusBadge({ status }) {
  const { t } = useTranslation();
  const map = {
    new: { label: t('admin.statusNew', 'New'), color: "#F15F22", bg: "#FFF2EB", border: "#FDD9C7" },
    read: { label: t('admin.statusRead', 'Read'), color: "#032C48", bg: "#EEF4F8", border: "#D6E4EE" },
    replied: { label: t('admin.statusReplied', 'Replied'), color: "#7C3AED", bg: "#F4F1FB", border: "#DFD6F7" },
    pending: { label: t('admin.statusPending', 'Pending'), color: "#D97706", bg: "#FEF3C7", border: "#FDE68A" },
    done: { label: t('admin.statusDone', 'Done'), color: "#059669", bg: "#EDF8F1", border: "#CEEED9" },
  };
  const s = map[status] || map.new;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-[7px]"
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

function hasField(val) {
  if (val === undefined || val === null) return false;
  const str = String(val).trim();
  if (!str) return false;
  const lower = str.toLowerCase();
  return lower !== "غير محدد" && lower !== "not specified" && lower !== "undefined" && lower !== "null";
}

function getSubmittedDetails(s) {
  const details = [];
  const nomad = s.digitalNomadDetails || {};

  const job = s.currentJob || nomad.currentJob;
  if (hasField(job)) {
    details.push({
      key: "job",
      label: "Current Job",
      value: String(job),
      icon: Briefcase,
    });
  }

  const salary = s.salary3000 !== undefined && s.salary3000 !== null ? s.salary3000 : nomad.salary3000;
  if (hasField(salary)) {
    const isPositive = salary === "yes" || String(salary).includes("نعم") || String(salary).includes("3,000") || String(salary).includes("3000");
    details.push({
      key: "salary",
      label: "Monthly Income",
      value: isPositive ? "≥ €3,000 / mo" : "< €3,000 / mo",
      isPositive,
      icon: Euro,
    });
  }

  const schengen = s.hasSchengen !== undefined && s.hasSchengen !== null ? s.hasSchengen : nomad.hasSchengen;
  if (hasField(schengen)) {
    const isPositive = schengen === "yes" || String(schengen).includes("نعم");
    const valStr = String(schengen).trim();
    const displayVal = isPositive ? "Valid Visa" : valStr === "no" || valStr === "لا" ? "No Visa" : valStr;
    details.push({
      key: "schengen",
      label: "Schengen Visa",
      value: displayVal,
      isPositive,
      icon: ShieldCheck,
    });
  }

  const reg = s.hasCommercialRegister !== undefined && s.hasCommercialRegister !== null ? s.hasCommercialRegister : nomad.hasCommercialRegister;
  if (hasField(reg)) {
    const isPositive = reg === "yes" || String(reg).includes("نعم");
    const valStr = String(reg).trim();
    const displayVal = isPositive ? "Registered" : valStr === "no" || valStr === "لا" ? "Not Registered" : valStr;
    details.push({
      key: "register",
      label: "Commercial Reg.",
      value: displayVal,
      isPositive,
      icon: FileCheck2,
    });
  }

  const deg = s.hasDegreeOrExperience !== undefined && s.hasDegreeOrExperience !== null ? s.hasDegreeOrExperience : nomad.hasDegreeOrExperience;
  if (hasField(deg)) {
    const isPositive = deg === "yes" || String(deg).includes("نعم");
    const valStr = String(deg).trim();
    const displayVal = isPositive ? "Qualified" : valStr === "no" || valStr === "لا" ? "No" : valStr;
    details.push({
      key: "degree",
      label: "Degree / 5y Exp",
      value: displayVal,
      isPositive,
      icon: GraduationCap,
    });
  }

  return details;
}

function getDisplayMessage(s, hasSubmittedDetails) {
  if (!s.message || typeof s.message !== "string") return null;
  const raw = s.message.trim();
  if (!raw) return null;

  if (hasSubmittedDetails) {
    const match = raw.match(/(?:• ملاحظات إضافية:|ملاحظات إضافية:|Additional Notes:|Notes:)\s*([\s\S]+)/i);
    if (match && match[1]?.trim()) {
      return { label: "Client Notes", text: match[1].trim() };
    }
    if (raw.includes("• العمل الحالي") || raw.includes("العمل الحالي:")) {
      return null;
    }
  }

  return { label: "Inquiry Message", text: raw };
}

export default function Submissions() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar";
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);

  const load = async (skipCache = true) => {
    setLoading(true);
    try {
      const data = await api.submissions.getAll({ skipCache });
      setList(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("Failed to load submissions");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, newStatus) => {
    // 1. Optimistic update - immediately reflect the change in UI
    setList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );

    try {
      await api.submissions.updateStatus(id, newStatus);
      toast.success("Status updated");
    } catch (error) {
      // Revert if error
      toast.error("Failed to update status");
      load();
    }
  };

  const del = async (id) => {
    if (!confirm(t("admin.confirmDeleteSubmission", "Are you sure you want to delete this submission?"))) return;
    
    // Optimistic delete - immediately remove from UI
    setList((prev) => prev.filter((item) => item.id !== id));

    try {
      await api.submissions.delete(id);
      toast.success(t("admin.deletedSuccess", "Deleted successfully"));
    } catch (error) {
      toast.error("Failed to delete submission");
      load();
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

  const copyContact = (s) => {
    const text = `Name: ${s.name || ""}\nPhone: ${s.phone || ""}\nEmail: ${s.email || ""}\nService: ${s.service || ""}`;
    navigator.clipboard.writeText(text);
    setCopiedId(s.id);
    toast.success("Contact details copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = list.filter((s) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = String(s.name || "").toLowerCase().includes(q);
      const matchEmail = String(s.email || "").toLowerCase().includes(q);
      const matchPhone = String(s.phone || "").toLowerCase().includes(q);
      const matchService = String(s.service || "").toLowerCase().includes(q);
      const matchJob = String(s.currentJob || "").toLowerCase().includes(q);
      const matchMsg = String(s.message || "").toLowerCase().includes(q);
      return matchName || matchEmail || matchPhone || matchService || matchJob || matchMsg;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header with Title and Search (No filter tabs) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-[#032C48] tracking-tight font-space">
              {t("admin.submissions", "Submissions")}
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-[7px] bg-[#EEF4F8] border border-[#D6E4EE] text-[#032C48]">
              {list.length} total
            </span>
          </div>
          <p className="text-sm text-[#032C48]/40 mt-1 font-medium">
            {t("admin.reviewSubmissionsDesc", "Review client inquiries, consultations, and digital nomad applications")}
          </p>
        </div>

        {/* Clean Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute inset-y-0 start-3 my-auto text-[#032C48]/35 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRTL ? "بحث بالاسم، الإيميل، الهاتف..." : "Search submissions..."}
            className="w-full bg-white border border-slate-200/80 text-[#032C48] placeholder:text-[#032C48]/35 text-xs rounded-[7px] ps-9 pe-3 py-2 outline-none focus:border-[#032C48]/40 transition-colors"
          />
        </div>
      </div>

      {/* Submissions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-[7px] border border-slate-200/80 p-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-[7px] animate-pulse bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded animate-pulse bg-slate-100" />
                  <div className="h-3 w-64 rounded animate-pulse bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          filtered.map((s) => {
            const isExpanded = expandedIds.has(s.id);
            const submissionDateTime = formatDateTime(
              s.created_at || s.created_date || s.createdAt,
              currentLang
            );
            const phoneDigits = s.phone ? String(s.phone).replace(/[^\d+]/g, "").replace(/^\+/, "") : "";
            const submittedDetails = getSubmittedDetails(s);
            const displayMessage = getDisplayMessage(s, submittedDetails.length > 0);

            return (
              <div
                key={s.id}
                className="bg-white rounded-[7px] border border-slate-200/80 hover:border-slate-300 transition-colors overflow-hidden"
              >
                {/* 1. Name Section Header (No avatar, click toggles dropdown) */}
                <div
                  onClick={() => toggleExpand(s.id)}
                  className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none transition-colors hover:bg-slate-50/60"
                >
                  {/* Left: Name + Badges + Date */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-bold text-[#032C48] font-space tracking-tight">
                        {String(s.name || "Unnamed Client")}
                      </span>
                      <StatusBadge status={s.status || "new"} />
                      {s.service && (
                        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-[7px] bg-[#FFF2EB] text-[#F15F22] border border-[#FDD9C7]">
                          {String(s.service)}
                        </span>
                      )}
                    </div>
                    {submissionDateTime && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[#032C48]/45 mt-1 font-medium">
                        <Clock className="w-3 h-3 text-[#032C48]/40 flex-shrink-0" />
                        <span>{submissionDateTime}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions + Dropdown Arrow (Responsive layout on mobile) */}
                  <div
                    className="flex items-center justify-between sm:justify-end gap-2 pt-2.5 sm:pt-0 border-t border-slate-100 sm:border-none flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <select
                        value={s.status || "new"}
                        onChange={(e) => updateStatus(s.id, e.target.value)}
                        className="text-xs font-bold rounded-[7px] px-2.5 py-1.5 outline-none cursor-pointer bg-white border border-slate-200 text-[#032C48] hover:border-slate-300 transition-colors"
                      >
                        <option value="new">{t("admin.statusNew", "New")}</option>
                        <option value="read">{t("admin.statusRead", "Read")}</option>
                        <option value="replied">{t("admin.statusReplied", "Replied")}</option>
                        <option value="pending">{t("admin.statusPending", "Pending")}</option>
                        <option value="done">{t("admin.statusDone", "Done")}</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => del(s.id)}
                        className="p-1.5 rounded-[7px] text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title={t("admin.delete", "Delete")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Dropdown Chevron with mobile Details label */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(s.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-[7px] text-xs font-semibold text-[#032C48]/70 hover:text-[#032C48] bg-[#EEF4F8] hover:bg-[#D6E4EE] transition-colors cursor-pointer"
                      title={isExpanded ? "Collapse info" : "Show more info"}
                    >
                      <span className="sm:hidden text-[11px]">{isExpanded ? "Less" : "Details"}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[#032C48]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#032C48]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* 2. Dropdown Content (Other info revealed when expanded) */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-white">
                    {/* Contact Details Strip */}
                    <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-slate-100 flex flex-wrap items-center gap-2 bg-slate-50/40">
                      {s.email && (
                        <a
                          href={`mailto:${s.email}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[7px] text-[#032C48] bg-[#EEF4F8] hover:bg-[#D6E4EE] border border-[#D6E4EE] transition-colors max-w-full truncate"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#032C48]/70 flex-shrink-0" />
                          <span className="truncate">{String(s.email)}</span>
                        </a>
                      )}

                      {s.phone && (
                        <a
                          href={`tel:${s.phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[7px] text-[#032C48] bg-[#EEF4F8] hover:bg-[#D6E4EE] border border-[#D6E4EE] transition-colors"
                          dir="ltr"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#032C48]/70 flex-shrink-0" />
                          <span>{String(s.phone)}</span>
                        </a>
                      )}

                      {phoneDigits && (
                        <a
                          href={`https://wa.me/${phoneDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-[7px] text-[#F15F22] bg-[#FFF2EB] hover:bg-[#FDD9C7] border border-[#FDD9C7] transition-colors"
                        >
                          <span>WhatsApp</span>
                          <ExternalLink className="w-3 h-3 text-[#F15F22]" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => copyContact(s)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[7px] text-[#032C48]/60 hover:text-[#032C48] bg-slate-100/70 hover:bg-slate-200/70 transition-colors cursor-pointer sm:ms-auto"
                        title="Copy contact details"
                      >
                        {copiedId === s.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#F15F22]" />
                            <span className="text-[#F15F22] font-semibold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Info</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Main Information Body */}
                    <div className="p-4 sm:p-5 space-y-4">
                      {/* Submitted Questionnaire Details - ONLY shown if fields were actually submitted */}
                      {submittedDetails.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-2.5 text-xs font-bold text-[#032C48]">
                            <Sparkles className="w-3.5 h-3.5 text-[#F15F22]" />
                            <span>Questionnaire Details</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
                            {submittedDetails.map((item) => (
                              <div
                                key={item.key}
                                className={`p-3 rounded-[7px] border transition-colors ${
                                  item.isPositive
                                    ? "bg-[#FFF2EB] border-[#FDD9C7]"
                                    : "bg-[#EEF4F8] border-[#D6E4EE]"
                                }`}
                              >
                                <div
                                  className={`flex items-center gap-1.5 text-[11px] font-bold mb-1 ${
                                    item.isPositive ? "text-[#F15F22]" : "text-[#032C48]"
                                  }`}
                                >
                                  <item.icon className="w-3.5 h-3.5" />
                                  <span>{item.label}</span>
                                </div>
                                <div className="text-xs sm:text-[13px] font-bold text-[#032C48] truncate" title={item.value}>
                                  {item.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Client Message / Notes - ONLY shown if real text exists */}
                      {displayMessage && (
                        <div className="p-3.5 rounded-[7px] bg-slate-50 border border-slate-200/70">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-bold text-[#032C48]/60 flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-[#032C48]/50" />
                              <span>{displayMessage.label}</span>
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-[#032C48]/85 leading-relaxed whitespace-pre-line font-sans">
                            {displayMessage.text}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Quick Status Update Footer (Navy & Orange accents) */}
                    <div className="px-4 sm:px-5 py-2.5 bg-slate-50/50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#032C48]/45">
                        <CornerDownRight className="w-3 h-3 text-[#032C48]/35" />
                        <span>Quick status update:</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {s.status !== "read" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateStatus(s.id, "read");
                            }}
                            className="text-[11px] font-bold px-2 py-0.5 rounded-[7px] bg-[#EEF4F8] hover:bg-[#D6E4EE] text-[#032C48] border border-[#D6E4EE] transition-colors cursor-pointer"
                          >
                            Mark Read
                          </button>
                        )}
                        {s.status !== "replied" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateStatus(s.id, "replied");
                            }}
                            className="text-[11px] font-bold px-2 py-0.5 rounded-[7px] bg-[#F4F1FB] hover:bg-[#DFD6F7] text-[#7C3AED] border border-[#DFD6F7] transition-colors cursor-pointer"
                          >
                            Mark Replied
                          </button>
                        )}
                        {s.status !== "done" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateStatus(s.id, "done");
                            }}
                            className="text-[11px] font-bold px-2 py-0.5 rounded-[7px] bg-[#EDF8F1] hover:bg-[#CEEED9] text-[#059669] border border-[#CEEED9] transition-colors cursor-pointer"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-[7px] border border-slate-200/80 flex flex-col items-center justify-center py-16 text-center">
            <Mail className="w-8 h-8 text-[#032C48]/20 mb-3" />
            <p className="text-sm text-[#032C48]/50 font-semibold font-space">
              {t("admin.noNewSubmissions", "No submissions found")}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs font-bold text-[#F15F22] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}