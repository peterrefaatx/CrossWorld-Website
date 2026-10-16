import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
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
  Download,
  X,
  Send,
  CheckCircle2,
  Filter,
  Sparkles,
  Edit3,
  Loader2,
  AtSign,
  AlertCircle,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import {
  AdminPageHeader,
  AdminCard,
  AdminButton,
  AdminInput,
  AdminTableSkeleton,
  AdminEmptyState,
  AdminDropdown,
} from "@/components/admin";

export const SERVICE_CATEGORIES = [
  { key: "all", label: "All Services (جميع الخدمات)", shortLabel: "All Services" },
  { key: "digital-nomad", label: "Digital Nomad Visa (إقامة الرحل الرقميين)", shortLabel: "Digital Nomad" },
  { key: "non-lucrativa", label: "Non-Lucrative Residency (الإقامة غير الربحية)", shortLabel: "Non-Lucrative" },
  { key: "study", label: "Student Visa (إقامة وتأشيرة الدراسة)", shortLabel: "Student Visa" },
  { key: "formacion-profesional", label: "Vocational Training FP (التكوين المهني)", shortLabel: "FP Training" },
  { key: "arraigo", label: "Arraigo & Regularization (تسوية الأوضاع / أرايجو)", shortLabel: "Arraigo / تسوية" },
  { key: "schengen-visa", label: "Schengen Visa (تأشيرة شنغن)", shortLabel: "Schengen" },
  { key: "general", label: "General Legal Consultation (استشارة قانونية عامة)", shortLabel: "General" },
];

export const SERVICE_TEMPLATES = {
  all: {
    subject: "Spain Immigration & Legal Residency Updates | CrossWorld",
    message: `Dear Client,

Thank you for your interest in CrossWorld and our immigration & residency legal services.

We are writing to share important updates regarding Spanish residency regulations, processing timelines, and consultation availability.

Whether you are pursuing a Digital Nomad Visa, Non-Lucrative Residency, Student Visa, or Regularization (Arraigo), our team is available to assist you with:
• Preliminary eligibility assessment & dossier checklist
• Official submission via Spanish Digital Certificate (100% online)
• Continuous case tracking before the Spanish Immigration Office (Extranjería / UGE)

Please feel free to reply directly to this email (info@crossworldspain.com) or book an online consultation via our website.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  default: {
    subject: "Spain Immigration & Legal Residency Updates | CrossWorld",
    message: `Dear Client,

Thank you for contacting CrossWorld regarding Spanish immigration and legal residency services.

We are writing to follow up on your inquiry and provide professional guidance tailored to your situation in Spain. Our team specializes in residency applications, legal appeals, and regularizations.

Please reply directly to this email (info@crossworldspain.com) with any questions, or visit our website to schedule your consultation.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "digital-nomad": {
    subject: "Important Updates: Spain Digital Nomad Visa | CrossWorld",
    message: `Dear Client,

Thank you for your inquiry on CrossWorld regarding the Spain Digital Nomad Visa (Visado para Teletrabajadores de Carácter Internacional).

We are reaching out to provide important updates regarding application requirements, minimum remote income thresholds, and processing timelines through UGE (Unidad de Grandes Empresas) in Madrid.

If you are currently evaluating your eligibility or preparing your application, our team can assist you with:
• Full eligibility evaluation and income compliance check
• Tax planning (including Beckham Law 24% flat tax rate applicability)
• Official preparation and 100% online submission via Digital Certificate

Please feel free to reply directly to this email (info@crossworldspain.com) or book a consultation via our website.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "non-lucrativa": {
    subject: "Spain Non-Lucrative Residency (Visado No Lucrativo) Updates | CrossWorld",
    message: `Dear Client,

Thank you for reaching out to CrossWorld regarding Spain's Non-Lucrative Residency (Residencia No Lucrativa).

We would like to share key updates regarding financial means requirements (IPREM thresholds), health insurance specifications, and submission guidelines at Spanish consulates.

Our team is available to assist you with:
• Verifying sufficient passive income and savings documentation
• Sworn translations and Hague apostilles coordination
• Complete dossier preparation and representation

Feel free to reply directly to this email (info@crossworldspain.com) with any questions or to schedule a consultation.

Warm regards,
CrossWorld Immigration Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "study": {
    subject: "Spain Student Visa & Residency Guidance | CrossWorld",
    message: `Dear Student / Applicant,

Thank you for your inquiry regarding Student Visas and Residency for Studies in Spain.

We are pleased to inform you of the latest regulations allowing student visa applications directly from within Spain during your initial 90-day stay, as well as work authorization rights of up to 30 hours per week.

Our legal services include:
• Academic program verification (official university & accredited degrees)
• In-country visa submission without traveling back to your home country
• Financial means and private insurance verification

Reply directly to this email (info@crossworldspain.com) to discuss your academic plans in Spain.

Best regards,
CrossWorld Education Services
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "formacion-profesional": {
    subject: "Vocational Training FP (Formación Profesional) in Spain | CrossWorld",
    message: `Dear Applicant,

Thank you for your inquiry regarding Vocational Training (Formación Profesional / FP) in Spain.

Spain offers direct pathways to residency and career opportunities through accredited FP programs. We assist applicants from admission to visa approval and legal residency authorization.

Feel free to reply to this email (info@crossworldspain.com) with your background so we can guide you to the right FP institutes and requirements.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "arraigo": {
    subject: "Arraigo & Residency Regularization in Spain | CrossWorld",
    message: `Dear Client,

Thank you for contacting CrossWorld regarding Arraigo (Arraigo Social, Laboral, Familiar, para la Formación) and Spanish residency regularization.

With recent updates to Spanish immigration regulations, we help clients navigate regularizations smoothly with full representation before the Extranjería office.

Reply to this email (info@crossworldspain.com) to schedule a confidential review of your situation.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
  "general": {
    subject: "Legal Consultation & Residency Updates in Spain | CrossWorld",
    message: `Dear Client,

Thank you for contacting CrossWorld regarding Spanish immigration and legal residency services.

We are writing to follow up on your inquiry and provide professional guidance tailored to your situation in Spain. Our team specializes in residency applications, legal appeals, golden visas, and regularizations.

Please reply directly to this email (info@crossworldspain.com) with any questions, or visit our website to schedule your consultation.

Best regards,
CrossWorld Team
info@crossworldspain.com | www.crossworldspain.com`,
  },
};

export function matchesService(sub, serviceKey) {
  if (!sub) return false;
  if (!serviceKey || serviceKey === "all") return true;
  const rawKey = String(sub.serviceKey || "").toLowerCase();
  const rawService = String(sub.service || "").toLowerCase();

  if (serviceKey === "digital-nomad") {
    return rawKey === "digital-nomad" || rawService.includes("nomad") || rawService.includes("رقمي") || rawService.includes("رحل");
  }
  if (serviceKey === "non-lucrativa") {
    return rawKey === "non-lucrativa" || rawKey === "non-lucrative" || rawService.includes("lucrativ") || rawService.includes("ربحي");
  }
  if (serviceKey === "study") {
    return rawKey === "study" || rawService.includes("طالب") || rawService.includes("دراس") || rawService.includes("study") || rawService.includes("student");
  }
  if (serviceKey === "formacion-profesional") {
    return rawKey === "formacion-profesional" || rawKey === "fp" || rawService.includes("fp") || rawService.includes("تكوين");
  }
  if (serviceKey === "arraigo") {
    return rawKey.includes("arraigo") || rawKey.includes("regularizacion") || rawService.includes("arraigo") || rawService.includes("تسوية") || rawService.includes("أرايجو");
  }
  if (serviceKey === "schengen-visa") {
    return rawKey === "schengen-visa" || rawService.includes("شنغن") || rawService.includes("schengen");
  }
  if (serviceKey === "general") {
    return rawKey === "general" || rawService.includes("عام") || rawService.includes("general");
  }
  return rawKey === serviceKey.toLowerCase() || rawService.includes(serviceKey.toLowerCase());
}

export function exportToCSV(contacts, filename = "crossworld_contacts.csv") {
  const headers = ["Name", "Email", "Phone", "Service", "Marketing Consent", "Date"];
  const rows = contacts.map((c) => [
    `"${(c.name || '').replace(/"/g, '""')}"`,
    `"${(c.email || '').replace(/"/g, '""')}"`,
    `"${(c.phone || '').replace(/"/g, '""')}"`,
    `"${(c.service || '').replace(/"/g, '""')}"`,
    c.marketingConsent !== false && c.marketingConsent !== 'false' && c.marketingConsent !== undefined ? "Yes" : "No",
    `"${(c.created_at || c.created_date || '').replace(/"/g, '""')}"`,
  ]);
  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const MODAL_THEMES = {
  zinc: {
    id: "zinc",
    label: "Linear Zinc & Titanium",
    shortLabel: "Linear Zinc",
    dot: "bg-zinc-700",
    backdrop: "bg-zinc-950/45",
    cardBg: "bg-white",
    cardBorder: "border-zinc-200/80",
    shadow: "shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_8px_20px_-4px_rgba(0,0,0,0.08),0_24px_48px_-12px_rgba(0,0,0,0.12)]",
    subStripBg: "bg-zinc-50/70",
    subStripBorder: "border-zinc-200/70",
    headerBorder: "border-zinc-100",
    footerBg: "bg-zinc-50/40",
    footerBorder: "border-zinc-100",
    textPrimary: "text-zinc-900",
    textSecondary: "text-zinc-600",
    textMuted: "text-zinc-400",
    iconBoxBg: "bg-zinc-100/90 border-zinc-200/80 text-zinc-800",
    iconColor: "text-zinc-700",
    segmentedTrack: "bg-zinc-100/80 border-zinc-200/70",
    activeTab: "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.04)]",
    inactiveTab: "text-zinc-600 hover:text-zinc-900",
    badgeBg: "bg-zinc-100 text-zinc-700 border-zinc-200/50",
    metricPill: "bg-white border-zinc-200/80 text-zinc-500",
    metricValue: "text-zinc-900",
    inputBg: "bg-white border-zinc-200/90 hover:border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-900 focus:border-zinc-900",
    searchBg: "bg-zinc-50/60 hover:bg-white focus:bg-white border-zinc-200/90 hover:border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-900 focus:border-zinc-900",
    accentCheckbox: "accent-zinc-900",
    btnPrimary: "bg-zinc-900 hover:bg-zinc-800 active:scale-[0.99] text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.15)]",
    btnSecondary: "bg-white border-zinc-200/90 hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
    tableBorder: "border-zinc-200/90",
    tableHeaderBg: "bg-zinc-50/90 text-zinc-500 border-zinc-100",
    tableDivide: "divide-zinc-100",
    tableRowHover: "hover:bg-zinc-50/70",
    avatarBg: "bg-zinc-100 border-zinc-200/80 text-zinc-700",
    subBadge: "bg-zinc-100 text-zinc-700 border-zinc-200/80",
    optOutBadge: "bg-zinc-50 text-zinc-400 border-zinc-200/60",
    actionCardBg: "bg-zinc-50/70 border-zinc-200/80",
    previewCardBg: "bg-zinc-100/40 border-zinc-200/90",
    previewInnerBg: "bg-white border-zinc-200/90",
    previewHeaderBg: "bg-white border-zinc-100",
    previewFooterBg: "bg-zinc-50 border-zinc-100 text-zinc-500",
    previewBadge: "bg-zinc-100 border-zinc-200 text-zinc-700",
  },
  dark: {
    id: "dark",
    label: "Matte Black & Titanium",
    shortLabel: "Matte Black",
    dot: "bg-zinc-200",
    backdrop: "bg-black/75",
    cardBg: "bg-[#1c1c21]",
    cardBorder: "border-zinc-800/90",
    shadow: "shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_12px_32px_-8px_rgba(0,0,0,0.65)]",
    subStripBg: "bg-[#222228]",
    subStripBorder: "border-zinc-800",
    headerBorder: "border-zinc-800/90",
    footerBg: "bg-[#202025]",
    footerBorder: "border-zinc-800",
    textPrimary: "text-zinc-100",
    textSecondary: "text-zinc-300",
    textMuted: "text-zinc-500",
    iconBoxBg: "bg-[#272730] border-zinc-700/70 text-zinc-200",
    iconColor: "text-zinc-300",
    segmentedTrack: "bg-[#17171c] border-zinc-800",
    activeTab: "bg-[#272730] text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.4)] border border-zinc-700/60 font-semibold",
    inactiveTab: "text-zinc-400 hover:text-zinc-200",
    badgeBg: "bg-[#272730] text-zinc-300 border-zinc-700/70",
    metricPill: "bg-[#272730] border-zinc-700 text-zinc-400",
    metricValue: "text-zinc-100",
    inputBg: "bg-[#17171c] border-zinc-800 hover:border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:ring-zinc-600 focus:border-zinc-600 focus:bg-[#1c1c21]",
    searchBg: "bg-[#17171c] hover:bg-[#1a1a20] focus:bg-[#1c1c21] border-zinc-800 hover:border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:ring-zinc-600 focus:border-zinc-600",
    accentCheckbox: "accent-zinc-100",
    btnPrimary: "bg-zinc-100 hover:bg-white active:scale-[0.99] text-zinc-950 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)]",
    btnSecondary: "bg-[#202026] border-zinc-800 hover:bg-[#272730] hover:border-zinc-700 text-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
    tableBorder: "border-zinc-800",
    tableHeaderBg: "bg-[#222228] text-zinc-400 border-zinc-800",
    tableDivide: "divide-zinc-800/80",
    tableRowHover: "hover:bg-[#222228]",
    avatarBg: "bg-[#272730] border-zinc-700 text-zinc-200",
    subBadge: "bg-[#272730] text-zinc-300 border-zinc-700",
    optOutBadge: "bg-[#17171c] text-zinc-500 border-zinc-800",
    actionCardBg: "bg-[#17171c] border-zinc-800",
    previewCardBg: "bg-[#151519] border-zinc-800",
    previewInnerBg: "bg-[#1c1c21] border-zinc-800",
    previewHeaderBg: "bg-white border-zinc-200",
    previewFooterBg: "bg-[#202025] border-zinc-800 text-zinc-400",
    previewBadge: "bg-zinc-100 border-zinc-200 text-zinc-700",
  },
};

// Aliases for backward compatibility
MODAL_THEMES.slate = MODAL_THEMES.zinc;
MODAL_THEMES.warm = MODAL_THEMES.zinc;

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

  const consent = s.marketingConsent;
  if (consent !== undefined && consent !== null) {
    const isPositive = consent !== false && consent !== "false";
    details.push({
      key: "marketingConsent",
      label: "Email Updates",
      value: isPositive ? "Agreed / Subscribed" : "Not Opted-in",
      isPositive,
      icon: Mail,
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

export const SUBMISSION_STATUS_OPTIONS = [
  { value: "new", label: "New", dot: "bg-rose-500" },
  { value: "read", label: "Read", dot: "bg-slate-400" },
  { value: "replied", label: "Replied", dot: "bg-slate-700" },
  { value: "pending", label: "Pending", dot: "bg-amber-500" },
  { value: "done", label: "Done", dot: "bg-emerald-500" },
];

export default function Submissions() {
  const { t, i18n } = useTranslation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterService, setFilterService] = useState("all");
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);

  // Email Lists by Service Modal state & Theme Context
  const { adminTheme } = useAdminTheme();
  const th = MODAL_THEMES[adminTheme] || MODAL_THEMES.zinc;

  const [emailListsModalOpen, setEmailListsModalOpen] = useState(false);
  const [selectedSegmentService, setSelectedSegmentService] = useState("digital-nomad");
  const [consentOnlyFilter, setConsentOnlyFilter] = useState(false);
  const [segmentSearchQuery, setSegmentSearchQuery] = useState("");
  const [copiedSegmentList, setCopiedSegmentList] = useState(false);
  const [copiedIndividualEmail, setCopiedIndividualEmail] = useState(null);

  // Email Campaign Sending State (info@crossworldspain.com)
  const [modalActiveTab, setModalActiveTab] = useState("contacts"); // "contacts" | "compose"
  const [campaignSubject, setCampaignSubject] = useState("");
  const [campaignMessage, setCampaignMessage] = useState("");
  const [campaignTargetMode, setCampaignTargetMode] = useState("subscribed"); // "subscribed" | "all"
  const [campaignTestEmail, setCampaignTestEmail] = useState("info.crossworldspain@gmail.com");
  const [isSendingCampaign, setIsSendingCampaign] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testEmailSent, setTestEmailSent] = useState(false);
  const [campaignPreviewMode, setCampaignPreviewMode] = useState(false);
  const [campaignSentReport, setCampaignSentReport] = useState(null);
  const testEmailTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (testEmailTimeoutRef.current) clearTimeout(testEmailTimeoutRef.current);
    };
  }, []);


  const [refreshing, setRefreshing] = useState(false);

  const load = async (skipCache = false) => {
    if (list.length === 0) {
      setLoading(true);
    }
    setRefreshing(true);
    try {
      const data = await api.submissions.getAll({ skipCache });
      setList(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error("Failed to load submissions");
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    load();
  }, []);

  // Keyboard Shortcuts for Submissions (Esc to close modal, M to open email lists, R to refresh)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If Email Lists & Campaigns modal is open:
      if (emailListsModalOpen) {
        if (e.key === "Escape") {
          e.preventDefault();
          setEmailListsModalOpen(false);
        }
        return;
      }

      // If user is focused on an input/textarea/select, do NOT trigger page actions
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // 'm' or 'M': Open Email Lists & Campaigns modal
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setEmailListsModalOpen(true);
        return;
      }

      // 'r' or 'R': Refresh submissions live data
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        toast.info("Refreshing submissions pipeline...");
        load(true);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [emailListsModalOpen]);

  // Lock body scroll when Email Lists modal is open
  useEffect(() => {
    if (emailListsModalOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [emailListsModalOpen]);

  const updateStatus = async (id, newStatus) => {
    // Optimistic update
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

  // Main table filtered list
  const filtered = list.filter((s) => {
    if (filterStatus !== "all") {
      const current = s.status || "new";
      if (current !== filterStatus) return false;
    }
    if (filterService !== "all") {
      if (!matchesService(s, filterService)) return false;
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

  // Segment contacts calculation for Email Modal
  const segmentContacts = useMemo(() => {
    return list.filter((s) => {
      if (!s.email || !s.email.includes("@")) return false;
      if (!matchesService(s, selectedSegmentService)) return false;
      if (consentOnlyFilter) {
        const consent = s.marketingConsent;
        if (consent === false || consent === "false") return false;
      }
      if (segmentSearchQuery.trim()) {
        const q = segmentSearchQuery.toLowerCase();
        return (
          String(s.name || "").toLowerCase().includes(q) ||
          String(s.email || "").toLowerCase().includes(q) ||
          String(s.phone || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [list, selectedSegmentService, consentOnlyFilter, segmentSearchQuery]);

  // Unique list of email addresses for copying (deduplicated)
  const uniqueSegmentEmails = useMemo(() => {
    const seen = new Set();
    const result = [];
    segmentContacts.forEach((c) => {
      const em = (c.email || "").trim().toLowerCase();
      if (em && !seen.has(em)) {
        seen.add(em);
        result.push(c.email.trim());
      }
    });
    return result;
  }, [segmentContacts]);

  const optedInCount = useMemo(() => {
    return segmentContacts.filter(
      (c) => c.marketingConsent !== false && c.marketingConsent !== "false" && c.marketingConsent !== undefined
    ).length;
  }, [segmentContacts]);

  const handleCopyAllEmails = () => {
    if (uniqueSegmentEmails.length === 0) {
      toast.error("No email addresses found in this segment");
      return;
    }
    const joined = uniqueSegmentEmails.join(", ");
    navigator.clipboard.writeText(joined);
    setCopiedSegmentList(true);
    toast.success(`Copied ${uniqueSegmentEmails.length} unique emails to clipboard`);
    setTimeout(() => setCopiedSegmentList(false), 2500);
  };

  const handleCopySingleEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email.trim());
    setCopiedIndividualEmail(email);
    toast.success(`Copied: ${email}`);
    setTimeout(() => setCopiedIndividualEmail(null), 2000);
  };

  const handleExportCSV = () => {
    if (segmentContacts.length === 0) {
      toast.error("No contacts to export");
      return;
    }
    const currentCat = SERVICE_CATEGORIES.find((c) => c.key === selectedSegmentService);
    const slug = (currentCat?.shortLabel || selectedSegmentService).toLowerCase().replace(/\s+/g, "_");
    exportToCSV(segmentContacts, `crossworld_${slug}_emails.csv`);
    toast.success(`Exported ${segmentContacts.length} contacts to CSV`);
  };

  const getServiceCount = (catKey) => {
    return list.filter((s) => s.email && matchesService(s, catKey)).length;
  };

  const serviceFilterOptions = useMemo(() => {
    return SERVICE_CATEGORIES.map((cat) => ({
      value: cat.key,
      label: cat.shortLabel,
      count: cat.key !== "all" ? getServiceCount(cat.key) : list.length,
    }));
  }, [list]);

  const modalSegmentOptions = useMemo(() => {
    return SERVICE_CATEGORIES.map((cat) => ({
      value: cat.key,
      label: cat.shortLabel,
      count: getServiceCount(cat.key),
    }));
  }, [list]);

  // Campaign recipients calculation based on campaignTargetMode
  const campaignTargetEmails = useMemo(() => {
    const matched = list.filter((s) => {
      if (!s.email || !s.email.includes("@")) return false;
      if (!matchesService(s, selectedSegmentService)) return false;
      if (campaignTargetMode === "subscribed") {
        const consent = s.marketingConsent;
        if (consent === false || consent === "false") return false;
      }
      return true;
    });

    const seen = new Set();
    const result = [];
    matched.forEach((c) => {
      const em = (c.email || "").trim().toLowerCase();
      if (em && !seen.has(em)) {
        seen.add(em);
        result.push(c.email.trim());
      }
    });
    return result;
  }, [list, selectedSegmentService, campaignTargetMode]);

  // Load suggested template for the selected visa service
  const handleLoadTemplate = () => {
    const tpl = SERVICE_TEMPLATES[selectedSegmentService] || SERVICE_TEMPLATES["all"] || SERVICE_TEMPLATES["default"];
    setCampaignSubject(tpl?.subject || "");
    setCampaignMessage(tpl?.message || "");
    const cat = SERVICE_CATEGORIES.find((c) => c.key === selectedSegmentService);
    toast.success(`Loaded suggested template for ${cat?.shortLabel || "Service"}`);
  };

  // Auto-sync suggested template whenever selected service changes
  useEffect(() => {
    const tpl = SERVICE_TEMPLATES[selectedSegmentService] || SERVICE_TEMPLATES["all"] || SERVICE_TEMPLATES["default"];
    setCampaignSubject(tpl?.subject || "");
    setCampaignMessage(tpl?.message || "");
  }, [selectedSegmentService]);

  const handleSendTestEmail = async () => {
    if (!campaignTestEmail || !campaignTestEmail.includes("@")) {
      toast.error("Please enter a valid test email address");
      return;
    }
    if (!campaignSubject.trim()) {
      toast.error("Please enter an email subject");
      return;
    }
    if (!campaignMessage.trim()) {
      toast.error("Please enter a message body");
      return;
    }

    const currentCat = SERVICE_CATEGORIES.find((c) => c.key === selectedSegmentService);
    const serviceLabel = currentCat?.shortLabel || "Spanish Immigration";

    setIsSendingTest(true);
    setTestEmailSent(false);
    try {
      const res = await api.submissions.sendCampaign({
        recipients: [campaignTestEmail.trim()],
        subject: campaignSubject.trim(),
        message: campaignMessage.trim(),
        serviceLabel,
        isTest: true,
        testEmail: campaignTestEmail.trim(),
      });

      if (res?.success) {
        setTestEmailSent(true);
        toast.success("Email sent successfully");
        if (testEmailTimeoutRef.current) clearTimeout(testEmailTimeoutRef.current);
        testEmailTimeoutRef.current = setTimeout(() => {
          setTestEmailSent(false);
        }, 3500);
      } else {
        toast.error(res?.message || "Failed to send test email");
      }
    } catch (err) {
      toast.error(err.message || "Failed to send test email");
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleSendCampaign = async () => {
    if (campaignTargetEmails.length === 0) {
      toast.error("No recipients found for this selection");
      return;
    }
    if (!campaignSubject.trim()) {
      toast.error("Please enter an email subject");
      return;
    }
    if (!campaignMessage.trim()) {
      toast.error("Please write the email message body");
      return;
    }

    const currentCat = SERVICE_CATEGORIES.find((c) => c.key === selectedSegmentService);
    const serviceLabel = currentCat?.shortLabel || "Spanish Immigration";

    const confirmMsg = `Are you sure you want to send this email to ${campaignTargetEmails.length} recipients in "${serviceLabel}" using info@crossworldspain.com?\n\n(Recipients are protected via BCC)`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    setIsSendingCampaign(true);
    try {
      const res = await api.submissions.sendCampaign({
        recipients: campaignTargetEmails,
        subject: campaignSubject.trim(),
        message: campaignMessage.trim(),
        serviceLabel,
        isTest: false,
      });

      if (res?.success) {
        toast.success(`Campaign successfully dispatched to ${res?.data?.count || campaignTargetEmails.length} recipients from info@crossworldspain.com!`);
        setCampaignSentReport({
          timestamp: new Date().toISOString(),
          serviceLabel,
          count: res?.data?.count || campaignTargetEmails.length,
          sender: "info@crossworldspain.com",
          subject: campaignSubject,
        });
      } else {
        toast.error(res?.message || "Failed to send email campaign");
      }
    } catch (err) {
      toast.error(err.message || "Failed to send email campaign");
    } finally {
      setIsSendingCampaign(false);
    }
  };

  const handleOpenInMailApp = () => {
    const bcc = campaignTargetEmails.slice(0, 40).join(",");
    const subjectEncoded = encodeURIComponent(campaignSubject || "CrossWorld Updates");
    const bodyEncoded = encodeURIComponent(campaignMessage || "");
    const mailtoUrl = `mailto:info@crossworldspain.com?bcc=${bcc}&subject=${subjectEncoded}&body=${bodyEncoded}`;
    window.open(mailtoUrl, "_blank");
  };


  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.submissions", "Client Inquiries")}
        description="Prospective immigration clients, consultation requests, and dossier evaluations"
        actions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <AdminButton
              variant="outline"
              icon={RotateCw}
              iconClassName={`text-emerald-500 dark:text-emerald-400 ${refreshing ? "animate-spin" : ""}`}
              onClick={() => load(true)}
              disabled={refreshing}
              className="justify-center"
            >
              Refresh
            </AdminButton>
            <AdminButton
              variant="primary"
              icon={Mail}
              onClick={() => setEmailListsModalOpen(true)}
              className="justify-center"
            >
              Email Campaigns
            </AdminButton>
          </div>
        }
      />

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Status Filter Tabs - High-End Segmented Control */}
        <div className={`flex items-center p-1 rounded-xl border ${th.segmentedTrack} max-w-full overflow-x-auto no-scrollbar flex-nowrap`}>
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
              className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? `${th.activeTab} font-semibold`
                  : `${th.inactiveTab} font-medium`
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${
                  tab.urgent
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : th.badgeBg
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Right side: Custom Dropdown Service Filter + Custom Inset Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          {/* Custom Service Filter Dropdown */}
          <div className="w-full sm:min-w-[210px] sm:w-auto">
            <AdminDropdown
              options={serviceFilterOptions}
              value={filterService}
              onChange={setFilterService}
              placeholder="Filter by Service"
              size="sm"
            />
          </div>

          {/* Custom Search Input with Theme Inset Styling */}
          <div className="relative w-full sm:w-64">
            <Search className={`w-3.5 h-3.5 ${th.textMuted} absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none`} />
            <input
              type="text"
              data-shortcut="search"
              placeholder="Search inquiries... (/)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-lg ${th.searchBg} transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]`}
            />
          </div>
        </div>
      </div>

      {/* ── Submissions Ingestion Pipeline List ── */}
      <div className={`${th.cardBg} border ${th.cardBorder} ${th.shadow} rounded-2xl overflow-hidden transition-all duration-150`}>
        {/* Sub-header strip with metrics */}
        <div className={`px-4 sm:px-5 py-3 ${th.subStripBg} border-b ${th.subStripBorder} flex items-center justify-between text-xs`}>
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${th.textPrimary}`}>
              {filterStatus === "all" ? "All Inquiries" : `${filterStatus.toUpperCase()} Inquiries`}
            </span>
            <span className={`text-[11px] px-2 py-0.2 rounded font-mono font-medium border ${th.badgeBg}`}>
              {filtered.length} of {list.length}
            </span>
          </div>
          <div className={`text-[11px] ${th.textMuted} hidden sm:flex items-center gap-2`}>
            {filterService !== "all" && (
              <span>Filtered: <strong className={th.textSecondary}>{SERVICE_CATEGORIES.find(c => c.key === filterService)?.shortLabel}</strong> •</span>
            )}
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Ingestion
            </span>
          </div>
        </div>

        {/* Column Headers for Desktop */}
        <div className={`hidden md:grid md:grid-cols-12 gap-3 px-5 py-2.5 border-b text-[11px] font-semibold uppercase tracking-wider ${th.textMuted} ${th.subStripBg}`}>
          <div className="col-span-5">Client</div>
          <div className="col-span-3">Service &amp; Date</div>
          <div className="col-span-2 text-left">Status</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {loading ? (
          <div className="p-4">
            <AdminTableSkeleton rows={6} columns={5} />
          </div>
        ) : filtered.length > 0 ? (
          <div className={`divide-y ${th.tableDivide} text-xs`}>
            {filtered.map((s) => {
              const isExpanded = expandedIds.has(s.id);
              const submittedDetails = getSubmittedDetails(s);
              const hasSubmittedDetails = submittedDetails.length > 0;
              const displayMessage = getDisplayMessage(s, hasSubmittedDetails);
              const status = s.status || "new";
              const isSubscribed =
                s.marketingConsent !== false &&
                s.marketingConsent !== "false" &&
                s.marketingConsent !== undefined;

              // Clean phone link
              const cleanPhone = String(s.phone || "").replace(/[^\d+]/g, "");

              return (
                <div
                  key={s.id}
                  className={`transition-colors ${
                    isExpanded ? th.subStripBg : th.tableRowHover
                  }`}
                >
                  {/* Master Row */}
                  <div className="p-3.5 sm:p-4 md:px-5">
                    {/* Mobile View (< md) */}
                    <div className="md:hidden space-y-3">
                      {/* Top: Avatar + Name/Badge + Status Dropdown */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className={`w-9 h-9 rounded-full ${th.avatarBg} font-mono text-xs font-semibold flex items-center justify-center shrink-0 border uppercase shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}>
                            {String(s.name || "C").slice(0, 1)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className={`font-semibold ${th.textPrimary} truncate`}>
                              {s.name || "Valued Client"}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                              {isSubscribed && (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Subscribed
                                </span>
                              )}
                              <span className={`text-[10px] ${th.textMuted} tabular-nums font-mono`}>
                                {formatDateTime(s.created_at || s.created_date, i18n.language)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Status Dropdown */}
                        <div className="shrink-0">
                          <AdminDropdown
                            variant="pill"
                            size="xs"
                            options={SUBMISSION_STATUS_OPTIONS}
                            value={status}
                            onChange={(newVal) => updateStatus(s.id, newVal)}
                            align="right"
                          />
                        </div>
                      </div>

                      {/* Middle: Service chip + Contact info */}
                      <div className="flex flex-col gap-1 text-xs pl-11">
                        <span className={`font-medium ${th.textPrimary} text-xs truncate`}>
                          {s.service || "General Consultation"}
                        </span>
                        <div className={`text-[11px] ${th.textMuted} truncate flex items-center gap-2 flex-wrap`}>
                          {s.email && <span className={`font-mono ${th.textSecondary}`}>{s.email}</span>}
                          {s.phone && (
                            <>
                              <span>•</span>
                              <span className="font-mono">{s.phone}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Bottom Row: Actions Bar */}
                      <div className="flex items-center justify-between pt-2 border-t border-dashed border-zinc-200/60 dark:border-zinc-800/80 pl-11">
                        <div className="flex items-center gap-1">
                          {/* Copy details */}
                          <button
                            onClick={() => copyContact(s)}
                            className={`p-1.5 rounded-lg ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} transition-colors cursor-pointer`}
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
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                              title="Chat on WhatsApp"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {/* Delete */}
                          <button
                            onClick={() => del(s.id)}
                            className={`p-1.5 rounded-lg ${th.textMuted} hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer`}
                            title="Delete submission"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Expand / Collapse toggle */}
                        <button
                          onClick={() => toggleExpand(s.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} transition-colors cursor-pointer`}
                        >
                          <span>{isExpanded ? "Hide Details" : "View Details"}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Desktop View (>= md) */}
                    <div className="hidden md:grid md:grid-cols-12 md:items-center gap-3">
                      {/* Left: Avatar (Circle) + Client Identity (col-span-5) */}
                      <div className="flex items-center gap-3 min-w-0 md:col-span-5">
                        <div className={`w-9 h-9 rounded-full ${th.avatarBg} font-mono text-xs font-semibold flex items-center justify-center shrink-0 border uppercase shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}>
                          {String(s.name || "C").slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <div className={`font-semibold ${th.textPrimary} truncate flex items-center gap-1.5 flex-wrap`}>
                            <span>{s.name || "Valued Client"}</span>
                            {isSubscribed && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                                title="Client consented to future updates & emails"
                              >
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                Subscribed
                              </span>
                            )}
                          </div>
                          <div className={`text-[11px] ${th.textMuted} truncate flex items-center gap-2 mt-0.5`}>
                            {s.email && <span className={`font-mono ${th.textSecondary}`}>{s.email}</span>}
                            {s.phone && (
                              <>
                                <span>•</span>
                                <span className="font-mono">{s.phone}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Middle: Service & Timestamp (col-span-3) */}
                      <div className="flex items-center gap-4 text-xs min-w-0 md:col-span-3">
                        <div className="min-w-0">
                          <span className={`font-medium ${th.textPrimary} truncate block`}>
                            {s.service || "General Consultation"}
                          </span>
                          <span className={`text-[11px] ${th.textMuted} tabular-nums flex items-center gap-1 mt-0.5 font-mono`}>
                            <Clock className={`w-3 h-3 ${th.textMuted}`} />
                            {formatDateTime(s.created_at || s.created_date, i18n.language)}
                          </span>
                        </div>
                      </div>

                      {/* Dedicated Status Column (col-span-2) */}
                      <div className="flex items-center justify-start md:col-span-2">
                        <AdminDropdown
                          variant="pill"
                          size="xs"
                          options={SUBMISSION_STATUS_OPTIONS}
                          value={status}
                          onChange={(newVal) => updateStatus(s.id, newVal)}
                          align="left"
                        />
                      </div>

                      {/* Right: Quick Action Buttons (col-span-2) */}
                      <div className="flex items-center justify-end gap-1 shrink-0 md:col-span-2">
                        {/* Copy details */}
                        <button
                          onClick={() => copyContact(s)}
                          className={`p-1.5 rounded-lg ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} transition-colors cursor-pointer`}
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
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Chat on WhatsApp"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Delete */}
                        <button
                          onClick={() => del(s.id)}
                          className={`p-1.5 rounded-lg ${th.textMuted} hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer`}
                          title="Delete submission"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Expand / Collapse toggle */}
                        <button
                          onClick={() => toggleExpand(s.id)}
                          className={`p-1.5 rounded-lg ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} transition-colors ml-1 cursor-pointer`}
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
                    <div className={`px-5 pb-5 pt-3 space-y-4 border-t ${th.headerBorder} ${th.subStripBg} transition-colors`}>
                      {/* Qualification Criteria Grid */}
                      {hasSubmittedDetails && (
                        <div>
                          <div className={`text-[10px] font-semibold uppercase tracking-wider ${th.textMuted} mb-2`}>
                            Immigration Assessment Criteria
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                            {submittedDetails.map((item) => {
                              const Icon = item.icon;
                              return (
                                <div
                                  key={item.key}
                                  className={`p-3 ${th.cardBg} border ${th.cardBorder} rounded-xl shadow-2xs space-y-1`}
                                >
                                  <div className={`flex items-center gap-1.5 ${th.textMuted} text-[10px] font-medium`}>
                                    <Icon className="w-3 h-3 shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                  </div>
                                  <div
                                    className={`text-xs font-semibold truncate ${
                                      item.isPositive === true
                                        ? "text-emerald-700"
                                        : item.isPositive === false
                                        ? th.textMuted
                                        : th.textPrimary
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
                          <div className={`text-[10px] font-semibold uppercase tracking-wider ${th.textMuted} mb-1.5`}>
                            {displayMessage.label}
                          </div>
                          <div className={`p-3.5 ${th.cardBg} border ${th.cardBorder} rounded-xl text-xs ${th.textPrimary} leading-relaxed whitespace-pre-wrap font-sans shadow-2xs`}>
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
          <div className="p-8">
            <AdminEmptyState
              icon={Mail}
              title="No Inquiries Found"
              description="No submissions match your active filter or search criteria."
            />
          </div>
        )}
      </div>

      {/* ── High-End, Minimal Email Lists & Campaigns Modal (Nordic Slate & Custom Themes) ── */}
      {emailListsModalOpen && (() => {
        const th = MODAL_THEMES[adminTheme] || MODAL_THEMES.slate;
        return createPortal(
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto font-sans admin-scope font-roboto-admin">
            {/* Full-screen backdrop covering whole page with zero gap at top header */}
            <div
              className={`fixed inset-0 ${th.backdrop} backdrop-blur-md transition-opacity animate-in fade-in duration-150`}
              onClick={() => setEmailListsModalOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              className={`relative z-10 ${th.cardBg} rounded-t-2xl sm:rounded-2xl ${th.shadow} border ${th.cardBorder} w-full max-w-4xl max-h-[94vh] sm:max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-[0.98] duration-150`}
            >
              {/* Modal Header */}
              <div className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b ${th.headerBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${th.cardBg} shrink-0`}>
                <div className="flex items-center justify-between w-full sm:w-auto">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg ${th.iconBoxBg} flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]`}>
                      <Mail className={`w-4 h-4 ${th.iconColor}`} />
                    </div>
                    <div>
                      <h3 className={`text-xs sm:text-sm font-semibold ${th.textPrimary} tracking-tight leading-tight`}>
                        Email Campaigns
                      </h3>
                      <div className={`flex items-center gap-1.5 text-[10px] sm:text-[11px] ${th.textMuted} font-normal mt-0.5`}>
                        <span>Sender:</span>
                        <span className={`font-mono ${th.textSecondary} ${th.subStripBg} px-1.5 py-0.2 rounded border ${th.subStripBorder}`}>
                          info@crossworldspain.com
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Close button on mobile top-right */}
                  <button
                    onClick={() => setEmailListsModalOpen(false)}
                    className={`p-1.5 sm:hidden ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} rounded-md transition-colors cursor-pointer`}
                    title="Close modal"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Right Header: Segmented Tabs + Close on desktop */}
                <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                  {/* High-End Segmented Tab Switcher */}
                  <div className={`flex items-center p-0.5 rounded-lg text-xs border ${th.segmentedTrack} w-full sm:w-auto justify-center`}>
                    <button
                      onClick={() => setModalActiveTab("contacts")}
                      className={`flex-1 sm:flex-initial px-3 py-1 rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        modalActiveTab === "contacts"
                          ? th.activeTab
                          : `${th.inactiveTab} font-medium`
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Contacts</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium border ${th.badgeBg}`}>
                        {segmentContacts.length}
                      </span>
                    </button>

                    <button
                      onClick={() => setModalActiveTab("compose")}
                      className={`flex-1 sm:flex-initial px-3 py-1 rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        modalActiveTab === "compose"
                          ? th.activeTab
                          : `${th.inactiveTab} font-medium`
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Compose &amp; Send</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setEmailListsModalOpen(false)}
                    className={`hidden sm:block p-1.5 ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} rounded-md transition-colors cursor-pointer ml-1`}
                    title="Close modal"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-Header Strip: Custom Dropdown + Refined Metrics */}
              <div className={`px-4 sm:px-6 py-2.5 ${th.subStripBg} border-b ${th.subStripBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs shrink-0`}>
                {/* Custom Segment Dropdown */}
                <div className="flex flex-col xs:flex-row xs:items-center gap-1.5 sm:gap-2 min-w-0 w-full sm:w-auto">
                  <label className={`text-xs font-medium ${th.textSecondary} shrink-0`}>
                    Target Segment:
                  </label>
                  <div className="w-full sm:min-w-[210px] sm:w-auto">
                    <AdminDropdown
                      options={modalSegmentOptions}
                      value={selectedSegmentService}
                      onChange={setSelectedSegmentService}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Minimal metrics pills */}
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] overflow-x-auto no-scrollbar flex-nowrap py-0.5">
                  <span className={`px-2 sm:px-2.5 py-1 rounded-md ${th.metricPill} shrink-0`}>
                    Total: <strong className={`font-mono font-semibold ${th.metricValue}`}>{segmentContacts.length}</strong>
                  </span>
                  <span className={`px-2 sm:px-2.5 py-1 rounded-md ${th.metricPill} shrink-0`}>
                    Unique: <strong className={`font-mono font-semibold ${th.metricValue}`}>{uniqueSegmentEmails.length}</strong>
                  </span>
                  <span className={`px-2 sm:px-2.5 py-1 rounded-md ${th.metricPill} shrink-0`}>
                    Subscribed: <strong className={`font-mono font-semibold ${th.metricValue}`}>{optedInCount}</strong>
                  </span>
                </div>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
                {/* ── TAB 1: Contacts & Export ── */}
                {modalActiveTab === "contacts" && (
                  <div className="space-y-4 animate-in fade-in duration-100">
                    {/* Clean Search & Actions Toolbar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Custom Search Input */}
                        <div className="relative w-full sm:w-64">
                          <Search className={`w-3.5 h-3.5 ${th.textMuted} absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none`} />
                          <input
                            type="text"
                            placeholder="Search contacts..."
                            value={segmentSearchQuery}
                            onChange={(e) => setSegmentSearchQuery(e.target.value)}
                            className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-lg ${th.searchBg} transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]`}
                          />
                        </div>

                        {/* Custom Subscribed Checkbox */}
                        <label className={`flex items-center gap-2 text-xs ${th.textSecondary} cursor-pointer select-none whitespace-nowrap`}>
                          <input
                            type="checkbox"
                            checked={consentOnlyFilter}
                            onChange={(e) => setConsentOnlyFilter(e.target.checked)}
                            className={`w-3.5 h-3.5 rounded border-slate-300 ${th.accentCheckbox} cursor-pointer`}
                          />
                          <span>Only Subscribed</span>
                        </label>
                      </div>

                      {/* Custom Action Buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          onClick={handleExportCSV}
                          disabled={segmentContacts.length === 0}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${th.btnSecondary} disabled:opacity-40`}
                          title="Export contact list as CSV"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export CSV</span>
                        </button>

                        <button
                          onClick={handleCopyAllEmails}
                          disabled={uniqueSegmentEmails.length === 0}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${th.btnSecondary} disabled:opacity-40`}
                          title="Copy all emails for BCC"
                        >
                          {copiedSegmentList ? <Check className={`w-3.5 h-3.5 ${th.textPrimary}`} /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSegmentList ? "Copied!" : `Copy (${uniqueSegmentEmails.length})`}</span>
                        </button>

                        <button
                          onClick={() => setModalActiveTab("compose")}
                          disabled={uniqueSegmentEmails.length === 0}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${th.btnPrimary} disabled:opacity-40`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Compose Email</span>
                        </button>
                      </div>
                    </div>

                    {/* Clean Contacts List */}
                    <div className={`border ${th.tableBorder} rounded-xl overflow-hidden ${th.cardBg} shadow-[0_1px_2px_rgba(0,0,0,0.02)]`}>
                      <div className={`${th.tableHeaderBg} px-4 py-2 border-b flex items-center justify-between text-[11px] font-medium tracking-wide`}>
                        <span>Contacts ({segmentContacts.length})</span>
                        <span className="text-[11px] opacity-75">Click icon to copy address</span>
                      </div>

                      {segmentContacts.length > 0 ? (
                        <div className={`max-h-[340px] overflow-y-auto divide-y ${th.tableDivide} text-xs`}>
                          {segmentContacts.map((c, idx) => {
                            const isSub =
                              c.marketingConsent !== false &&
                              c.marketingConsent !== "false" &&
                              c.marketingConsent !== undefined;
                            const isCopied = copiedIndividualEmail === c.email;

                            return (
                              <div
                                key={c.id || `${c.email}-${idx}`}
                                className={`px-4 py-2.5 flex items-center justify-between gap-3 ${th.tableRowHover} transition-colors group`}
                              >
                                <div className="min-w-0 flex items-center gap-2.5">
                                  <div className={`w-7 h-7 rounded-full ${th.avatarBg} font-mono text-xs font-medium flex items-center justify-center shrink-0 uppercase`}>
                                    {String(c.name || "C").slice(0, 1)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className={`font-medium ${th.textPrimary} truncate`}>
                                      {c.name || "Anonymous Client"}
                                    </div>
                                    <div className={`text-[11px] ${th.textMuted} truncate flex items-center gap-2`}>
                                      <span className={`font-mono ${th.textSecondary}`}>{c.email}</span>
                                      {c.phone && <span>• {c.phone}</span>}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {isSub ? (
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${th.subBadge}`}>
                                      <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                                      Subscribed
                                    </span>
                                  ) : (
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${th.optOutBadge}`}>
                                      Opted-out
                                    </span>
                                  )}

                                  <button
                                    onClick={() => handleCopySingleEmail(c.email)}
                                    className={`p-1 rounded-md ${th.textMuted} hover:${th.textPrimary} hover:${th.subStripBg} transition-colors cursor-pointer`}
                                    title="Copy email address"
                                  >
                                    {isCopied ? (
                                      <Check className={`w-3.5 h-3.5 ${th.textPrimary}`} />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className={`p-8 text-center text-xs ${th.textMuted}`}>
                          No contacts found in this segment matching the current filter.
                        </div>
                      )}
                    </div>

                    {/* Minimal BCC preview bar */}
                    {uniqueSegmentEmails.length > 0 && (
                      <div className={`p-2.5 ${th.actionCardBg} rounded-xl flex items-center justify-between gap-3 text-xs`}>
                        <div className="min-w-0 flex items-center gap-2">
                          <span className={`font-medium ${th.textSecondary} shrink-0 text-[11px] uppercase tracking-wider`}>
                            BCC String:
                          </span>
                          <div className={`truncate font-mono text-[11px] ${th.textMuted}`}>
                            {uniqueSegmentEmails.join(", ")}
                          </div>
                        </div>
                        <button
                          onClick={handleCopyAllEmails}
                          className={`text-xs ${th.textPrimary} font-semibold shrink-0 flex items-center gap-1 cursor-pointer hover:underline`}
                        >
                          {copiedSegmentList ? <Check className={`w-3.5 h-3.5 ${th.textPrimary}`} /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSegmentList ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB 2: Compose & Send View ── */}
                {modalActiveTab === "compose" && (
                  <div className="space-y-4 animate-in fade-in duration-100">
                    {/* Sender & Audience Strip */}
                    <div className={`p-3 ${th.actionCardBg} rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs`}>
                      <div className="flex items-center gap-2">
                        <span className={`font-medium ${th.textMuted}`}>From:</span>
                        <span className={`font-mono ${th.textPrimary}`}>CrossWorld &lt;info@crossworldspain.com&gt;</span>
                        <span className={`px-1.5 py-0.2 text-[10px] font-medium ${th.badgeBg} rounded`}>
                          Official
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className={`font-medium ${th.textMuted}`}>Send To:</span>
                        <label className={`flex items-center gap-1.5 cursor-pointer font-medium ${th.textPrimary} select-none`}>
                          <input
                            type="radio"
                            name="targetMode"
                            checked={campaignTargetMode === "subscribed"}
                            onChange={() => setCampaignTargetMode("subscribed")}
                            className={`${th.accentCheckbox} cursor-pointer`}
                          />
                          <span>Subscribed ({optedInCount})</span>
                        </label>
                        <label className={`flex items-center gap-1.5 cursor-pointer font-medium ${th.textPrimary} select-none`}>
                          <input
                            type="radio"
                            name="targetMode"
                            checked={campaignTargetMode === "all"}
                            onChange={() => setCampaignTargetMode("all")}
                            className={`${th.accentCheckbox} cursor-pointer`}
                          />
                          <span>All Inquiries ({uniqueSegmentEmails.length})</span>
                        </label>
                      </div>
                    </div>

                    {/* Subject Line Field + Template Loader */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className={`text-xs font-medium ${th.textSecondary}`}>
                          Subject Line:
                        </label>
                        <button
                          onClick={handleLoadTemplate}
                          className={`text-xs ${th.textSecondary} hover:${th.textPrimary} font-medium flex items-center gap-1 cursor-pointer`}
                          title="Load pre-written template for this service"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Load Template</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={campaignSubject}
                        onChange={(e) => setCampaignSubject(e.target.value)}
                        placeholder="Email subject..."
                        className={`w-full text-xs sm:text-sm px-3.5 py-2 rounded-lg ${th.inputBg} transition-all font-normal shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]`}
                      />
                    </div>

                    {/* Email Content with Write / Preview Tabs */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className={`text-xs font-medium ${th.textSecondary}`}>
                          Email Content:
                        </label>
                        <div className={`flex items-center gap-0.5 p-0.5 rounded-lg text-[11px] border ${th.segmentedTrack}`}>
                          <button
                            onClick={() => setCampaignPreviewMode(false)}
                            className={`px-2.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                              !campaignPreviewMode
                                ? `${th.activeTab} font-medium`
                                : `${th.textMuted} hover:${th.textPrimary} font-normal`
                            }`}
                          >
                            Write Text
                          </button>
                          <button
                            onClick={() => setCampaignPreviewMode(true)}
                            className={`px-2.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                              campaignPreviewMode
                                ? `${th.activeTab} font-medium`
                                : `${th.textMuted} hover:${th.textPrimary} font-normal`
                            }`}
                          >
                            Preview Layout
                          </button>
                        </div>
                      </div>

                      {!campaignPreviewMode ? (
                        <textarea
                          rows={9}
                          value={campaignMessage}
                          onChange={(e) => setCampaignMessage(e.target.value)}
                          placeholder="Type your message to clients here..."
                          className={`w-full text-xs p-3.5 rounded-lg ${th.inputBg} leading-relaxed font-sans shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]`}
                        />
                      ) : (
                        /* Minimal Clean Email Preview Mockup */
                        <div className={`border rounded-xl overflow-hidden ${th.previewCardBg} p-4`}>
                          <div className={`max-w-lg mx-auto ${th.previewInnerBg} rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.05),0_10px_25px_-5px_rgba(0,0,0,0.05)] overflow-hidden text-xs`}>
                            {/* Top Accent Line (Navy & Orange) */}
                            <div className="h-[3px] bg-[#032C48] border-b-2 border-[#F15F22]"></div>

                            {/* Clean Light Brand Header - Always White Background for Logo Visibility */}
                            <div className="!bg-white px-5 py-3.5 border-b !border-zinc-200 flex items-center justify-start" style={{ backgroundColor: "#ffffff" }}>
                              <div className="flex items-center gap-2">
                                <img
                                  src="/images/email-official-logo.png"
                                  alt="CrossWorld"
                                  className="h-7 w-auto object-contain"
                                />
                              </div>
                            </div>

                            {/* Body */}
                            <div className="p-5 space-y-3.5">
                              <h4 className={`text-sm font-semibold ${th.textPrimary} leading-snug`}>
                                {campaignSubject || "(Subject Line)"}
                              </h4>

                              <div className={`${th.textSecondary} leading-relaxed whitespace-pre-wrap text-[11px] font-sans`}>
                                {campaignMessage || "(Your message will appear here...)"}
                              </div>

                              <div className="pt-2">
                                <span className={`inline-block px-4 py-2 ${th.btnPrimary} text-[11px] font-medium rounded-lg shadow-xs`}>
                                  Schedule a Consultation / التواصل معنا
                                </span>
                              </div>
                            </div>

                            {/* Minimal Footer */}
                            <div className={`p-3.5 ${th.previewFooterBg} border-t text-[10px] leading-relaxed`}>
                              <div className={`font-semibold ${th.textPrimary} text-[11px] mb-0.5`}>CrossWorld</div>
                              <div>Official inquiries: <span className={`font-mono ${th.textSecondary}`}>info@crossworldspain.com</span> &nbsp;|&nbsp; <a href="https://crossworldspain.com" target="_blank" rel="noopener noreferrer" className={`${th.textPrimary} underline`}>www.crossworldspain.com</a></div>
                              <div className="text-[9px] opacity-75 mt-1">Reply with "Unsubscribe" to stop receiving these updates.</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Success Alert if sent */}
                    {campaignSentReport && (
                      <div className={`p-3 ${th.actionCardBg} rounded-xl flex items-center justify-between text-xs ${th.textPrimary} animate-in fade-in`}>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            Delivered to <strong>{campaignSentReport.count}</strong> recipients in "{campaignSentReport.serviceLabel}" from <strong>{campaignSentReport.sender}</strong>!
                          </span>
                        </div>
                        <button
                          onClick={() => setCampaignSentReport(null)}
                          className={`${th.textMuted} hover:${th.textPrimary} cursor-pointer`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Minimal Action & Test Bar */}
                    <div className={`p-3 sm:p-3.5 ${th.actionCardBg} rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs`}>
                      {/* Test email input & feedback container */}
                      <div className="flex flex-col gap-1 w-full lg:max-w-md">
                        <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-1.5">
                          <span className={`font-medium ${th.textMuted} shrink-0 text-[11px]`}>Test to:</span>
                          <div className="flex items-center gap-1.5 flex-1">
                            <input
                              type="email"
                              value={campaignTestEmail}
                              onChange={(e) => {
                                setCampaignTestEmail(e.target.value);
                                if (testEmailSent) setTestEmailSent(false);
                              }}
                              className={`w-full px-3 py-1.5 rounded-lg text-xs ${th.inputBg} transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]`}
                            />
                            <button
                              onClick={handleSendTestEmail}
                              disabled={isSendingTest}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 cursor-pointer transition-all flex items-center justify-center gap-1.5 ${th.btnSecondary} disabled:opacity-50`}
                            >
                              {isSendingTest && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                              <span>{isSendingTest ? "Loading..." : "Send Test"}</span>
                            </button>
                          </div>
                        </div>
                        {testEmailSent && (
                          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium xs:pl-11 animate-in fade-in duration-150">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>email sent successfully</span>
                          </div>
                        )}
                      </div>

                      {/* Primary buttons */}
                      <div className="flex items-center gap-2 w-full lg:w-auto justify-end pt-1 lg:pt-0 border-t lg:border-t-0 border-zinc-200/50 dark:border-zinc-800/60">
                        <button
                          onClick={handleOpenInMailApp}
                          className={`flex-1 sm:flex-initial justify-center px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1 ${th.btnSecondary}`}
                          title="Open in default mail client"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Mail App</span>
                        </button>

                        <button
                          onClick={handleSendCampaign}
                          disabled={isSendingCampaign || campaignTargetEmails.length === 0}
                          className={`flex-1 sm:flex-initial justify-center px-4 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${th.btnPrimary} disabled:opacity-40 cursor-pointer`}
                        >
                          {isSendingCampaign ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isSendingCampaign
                              ? "Sending..."
                              : `Send to ${campaignTargetEmails.length} Clients`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className={`px-6 py-3 border-t ${th.footerBorder} ${th.footerBg} flex items-center justify-between text-xs ${th.textSecondary} shrink-0`}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
                  <span>Active Sender: <strong className={`font-mono font-medium ${th.textPrimary}`}>info@crossworldspain.com</strong></span>
                </div>
                <button
                  onClick={() => setEmailListsModalOpen(false)}
                  className={`px-3 py-1 text-xs rounded-lg cursor-pointer transition-colors ${th.btnSecondary}`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        );
      })()}
    </div>
  );
}