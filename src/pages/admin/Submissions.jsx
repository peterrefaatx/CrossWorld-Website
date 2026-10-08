import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import {
  Trash2,
  Mail,
  Clock,
  Briefcase,
  Euro,
  FileCheck2,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Search,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  RotateCw,
  Wallet,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminCard,
  AdminButton,
  AdminInput,
  AdminTableSkeleton,
  AdminEmptyState,
} from "@/components/admin";

export function formatDateTime(rawDate, lang = "en") {
  if (!rawDate) return "";
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    const datePart = d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart} • ${timePart}`;
  } catch {
    return String(rawDate);
  }
}

function hasField(val) {
  if (val === undefined || val === null) return false;
  const str = String(val).trim();
  if (!str) return false;
  const lower = str.toLowerCase();
  return (
    lower !== "غير محدد" &&
    lower !== "not specified" &&
    lower !== "undefined" &&
    lower !== "null"
  );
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

  const salary =
    s.salary3000 !== undefined && s.salary3000 !== null
      ? s.salary3000
      : nomad.salary3000;
  if (hasField(salary)) {
    const isPositive =
      salary === "yes" ||
      String(salary).includes("نعم") ||
      String(salary).includes("3,000") ||
      String(salary).includes("3000");
    details.push({
      key: "salary",
      label: "Monthly Income",
      value: isPositive ? "≥ €3,000 / mo" : "< €3,000 / mo",
      isPositive,
      icon: Euro,
    });
  }

  const schengen =
    s.hasSchengen !== undefined && s.hasSchengen !== null
      ? s.hasSchengen
      : nomad.hasSchengen;
  if (hasField(schengen)) {
    const isPositive = schengen === "yes" || String(schengen).includes("نعم");
    const valStr = String(schengen).trim();
    const displayVal = isPositive
      ? "Valid Visa"
      : valStr === "no" || valStr === "لا"
      ? "No Visa"
      : valStr;
    details.push({
      key: "schengen",
      label: "Schengen Visa",
      value: displayVal,
      isPositive,
      icon: ShieldCheck,
    });
  }

  const reg =
    s.hasCommercialRegister !== undefined && s.hasCommercialRegister !== null
      ? s.hasCommercialRegister
      : nomad.hasCommercialRegister;
  if (hasField(reg)) {
    const isPositive = reg === "yes" || String(reg).includes("نعم");
    const valStr = String(reg).trim();
    const displayVal = isPositive
      ? "Registered"
      : valStr === "no" || valStr === "لا"
      ? "Not Registered"
      : valStr;
    details.push({
      key: "register",
      label: "Commercial Reg.",
      value: displayVal,
      isPositive,
      icon: FileCheck2,
    });
  }

  const deg =
    s.hasDegreeOrExperience !== undefined &&
    s.hasDegreeOrExperience !== null
      ? s.hasDegreeOrExperience
      : nomad.hasDegreeOrExperience;
  if (hasField(deg)) {
    const isPositive = deg === "yes" || String(deg).includes("نعم");
    const valStr = String(deg).trim();
    const displayVal = isPositive
      ? "Qualified"
      : valStr === "no" || valStr === "لا"
      ? "No"
      : valStr;
    details.push({
      key: "degree",
      label: "Degree / 5y Exp",
      value: displayVal,
      isPositive,
      icon: GraduationCap,
    });
  }

  // Non-Lucrativa Residency Details
  const nlv = s.nonLucrativaDetails || {};

  const income =
    s.incomeSource !== undefined && s.incomeSource !== null
      ? s.incomeSource
      : nlv.incomeSourceLabel || nlv.incomeSource;
  if (hasField(income)) {
    details.push({
      key: "incomeSource",
      label: "Income Source",
      value: String(income),
      icon: Wallet,
    });
  }

  const savings =
    s.savings30000 !== undefined && s.savings30000 !== null
      ? s.savings30000
      : nlv.savings30000Label || nlv.savings30000;
  if (hasField(savings)) {
    const isPositive =
      savings === "yes" ||
      String(savings).includes("نعم") ||
      String(savings).includes("30,000") ||
      String(savings).includes("30000") ||
      String(savings).includes("≥");
    details.push({
      key: "savings",
      label: "Savings / Income",
      value: String(savings),
      isPositive,
      icon: Euro,
    });
  }

  const family =
    s.familyMembers !== undefined && s.familyMembers !== null
      ? s.familyMembers
      : nlv.familyMembersLabel || nlv.familyMembers;
  if (hasField(family)) {
    details.push({
      key: "family",
      label: "Applicants / Family",
      value: String(family),
      icon: Users,
    });
  }

  return details;
}

function getDisplayMessage(s, hasSubmittedDetails) {
  if (!s.message || typeof s.message !== "string") return null;
  const raw = s.message.trim();
  if (!raw) return null;

  if (hasSubmittedDetails) {
    const match = raw.match(
      /(?:• ملاحظات إضافية:|ملاحظات إضافية:|Additional Notes:|Notes:)\s*([\s\S]+)/i
    );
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
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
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
    // 1. Optimistic update
    setList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    try {
      await api.submissions.updateStatus(id, newStatus);
      toast.success("Status updated");
    } catch (error) {
      toast.error("Failed to update status");
      load();
    }
  };

  const del = async (id) => {
    if (
      !confirm(
        t(
          "admin.confirmDeleteSubmission",
          "Are you sure you want to delete this submission?"
        )
      )
    )
      return;

    // Optimistic delete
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
    const text = `Name: ${s.name || ""}\nPhone: ${s.phone || ""}\nEmail: ${
      s.email || ""
    }\nService: ${s.service || ""}`;
    navigator.clipboard.writeText(text);
    setCopiedId(s.id);
    toast.success("Contact details copied to clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filtered = list.filter((s) => {
    if (filterStatus !== "all") {
      const current = s.status || "new";
      if (current !== filterStatus) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = String(s.name || "").toLowerCase().includes(q);
      const matchEmail = String(s.email || "").toLowerCase().includes(q);
      const matchPhone = String(s.phone || "").toLowerCase().includes(q);
      const matchService = String(s.service || "").toLowerCase().includes(q);
      const matchJob = String(s.currentJob || "").toLowerCase().includes(q);
      const matchMsg = String(s.message || "").toLowerCase().includes(q);
      return (
        matchName ||
        matchEmail ||
        matchPhone ||
        matchService ||
        matchJob ||
        matchMsg
      );
    }
    return true;
  });

  const newCount = list.filter((s) => s.status === "new" || !s.status).length;

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.submissions", "Client Inquiries")}
        description="Prospective immigration clients, consultation requests, and dossier evaluations"
        actions={
          <AdminButton
            variant="outline"
            icon={RotateCw}
            onClick={() => load(true)}
          >
            Refresh Inquiries
          </AdminButton>
        }
      />

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto max-w-full">
          {[
            { id: "all", label: "All", count: list.length },
            { id: "new", label: "New", count: newCount, urgent: newCount > 0 },
            {
              id: "read",
              label: "Read",
              count: list.filter((s) => s.status === "read").length,
            },
            {
              id: "replied",
              label: "Replied",
              count: list.filter((s) => s.status === "replied").length,
            },
            {
              id: "pending",
              label: "Pending",
              count: list.filter((s) => s.status === "pending").length,
            },
            {
              id: "done",
              label: "Done",
              count: list.filter((s) => s.status === "done").length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? "bg-white text-slate-900 shadow-2xs font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                  tab.urgent
                    ? "bg-rose-100 text-rose-800"
                    : "bg-slate-200/60 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-full sm:w-64">
          <AdminInput
            icon={Search}
            placeholder="Search inquiries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Submissions Ingestion Pipeline List ── */}
      <AdminCard>
        {loading ? (
          <AdminTableSkeleton rows={6} columns={5} />
        ) : filtered.length > 0 ? (
          <div className="divide-y divide-slate-100 text-xs">
            {filtered.map((s) => {
              const isExpanded = expandedIds.has(s.id);
              const submittedDetails = getSubmittedDetails(s);
              const hasSubmittedDetails = submittedDetails.length > 0;
              const displayMessage = getDisplayMessage(s, hasSubmittedDetails);
              const status = s.status || "new";

              // Clean phone link
              const cleanPhone = String(s.phone || "").replace(/[^\d+]/g, "");

              return (
                <div
                  key={s.id}
                  className={`transition-colors ${
                    isExpanded ? "bg-slate-50/40" : "hover:bg-slate-50/70"
                  }`}
                >
                  {/* Master Row */}
                  <div className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* Left: Avatar + Client Identity */}
                    <div className="flex items-center gap-3 min-w-0 md:w-1/3">
                      <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-semibold flex items-center justify-center shrink-0 text-xs uppercase">
                        {String(s.name || "C").slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 truncate">
                          {s.name || "Valued Client"}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate flex items-center gap-2 mt-0.5">
                          {s.email && <span>{s.email}</span>}
                          {s.phone && (
                            <>
                              <span>•</span>
                              <span>{s.phone}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Middle: Service & Timestamp */}
                    <div className="flex items-center gap-4 text-xs text-slate-600 md:w-1/3">
                      <div className="min-w-0">
                        <span className="font-medium text-slate-800 truncate block">
                          {s.service || "General Consultation"}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-300" />
                          {formatDateTime(s.created_at || s.created_date, i18n.language)}
                        </span>
                      </div>
                    </div>

                    {/* Right: Status selector & Action Buttons */}
                    <div className="flex items-center justify-between md:justify-end gap-2 shrink-0 md:w-1/3">
                      {/* Status Dropdown */}
                      <select
                        value={status}
                        onChange={(e) => updateStatus(s.id, e.target.value)}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border appearance-none cursor-pointer focus:outline-none transition-colors ${
                          status === "new"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : status === "pending"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : status === "replied"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : status === "done"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        <option value="new">● New</option>
                        <option value="read">● Read</option>
                        <option value="replied">● Replied</option>
                        <option value="pending">● Pending</option>
                        <option value="done">● Done</option>
                      </select>

                      {/* Quick Actions */}
                      <div className="flex items-center gap-1">
                        {/* Copy details */}
                        <button
                          onClick={() => copyContact(s)}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="Copy contact information"
                        >
                          {copiedId === s.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* WhatsApp Web link if phone exists */}
                        {cleanPhone && (
                          <a
                            href={`https://wa.me/${cleanPhone.replace("+", "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Chat on WhatsApp"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Delete */}
                        <button
                          onClick={() => del(s.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete submission"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Expand / Collapse toggle */}
                        <button
                          onClick={() => toggleExpand(s.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
                          title={isExpanded ? "Collapse info" : "View full dossier"}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Detail Drawer */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100/80 bg-white">
                      {/* Qualification Criteria Grid */}
                      {hasSubmittedDetails && (
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            Immigration Assessment Criteria
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                            {submittedDetails.map((item) => {
                              const Icon = item.icon;
                              return (
                                <div
                                  key={item.key}
                                  className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-md space-y-1"
                                >
                                  <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-medium">
                                    <Icon className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                  </div>
                                  <div
                                    className={`text-xs font-semibold truncate ${
                                      item.isPositive === true
                                        ? "text-emerald-700"
                                        : item.isPositive === false
                                        ? "text-slate-600"
                                        : "text-slate-800"
                                    }`}
                                  >
                                    {item.value}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Client Inquiry / Notes */}
                      {displayMessage && (
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                            {displayMessage.label}
                          </div>
                          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-md text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                            {displayMessage.text}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <AdminEmptyState
            icon={Mail}
            title="No Inquiries Found"
            description="No submissions match your active filter or search criteria."
          />
        )}
      </AdminCard>
    </div>
  );
}