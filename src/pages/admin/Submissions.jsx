import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/api/apiClient";
import {
  Trash2,
  Mail,
  Clock,
  Briefcase,
  Euro,
  FileCheck2,
  GraduationCap,
  BookOpen,
  Calendar,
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
  Globe,
  Plane,
  Compass,
  Tag,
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
  AdminConfirmModal,
} from "@/components/admin";

export const SERVICE_CATEGORIES = [
  { key: "all", label: "All Services (جميع الخدمات)", shortLabel: "All Services" },
  { key: "digital-nomad", label: "Digital Nomad Visa (إقامة الرحل الرقميين)", shortLabel: "Digital Nomad" },
  { key: "non-lucrativa", label: "Non-Lucrative Residency (الإقامة غير الربحية)", shortLabel: "Non-Lucrative" },
  { key: "study", label: "University Study (الدراسة الجامعية)", shortLabel: "University Study" },
  { key: "formacion-profesional", label: "Vocational Training FP (التكوين المهني)", shortLabel: "FP Training" },
  { key: "schengen-visa", label: "Schengen Visa (تأشيرة شنغن)", shortLabel: "Schengen" },
  { key: "translation", label: "Sworn Translation (الترجمة المحلفة المعتمدة)", shortLabel: "Translation" },
  { key: "arraigo", label: "Arraigo & Regularization (تسوية الأوضاع / أرايجو)", shortLabel: "Arraigo / تسوية" },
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
  "translation": {
    subject: "Certified Sworn Translation Services in Spain (Traducción Jurada) | CrossWorld",
    message: `Dear Client,

Thank you for contacting CrossWorld regarding official sworn translations in Spain (Traducción Jurada).

Our certified sworn translators (MAEC-accredited) provide:
• Legal sworn translations of official certificates (birth, marriage, diplomas, police records, bank statements)
• Validated electronic delivery with certified digital signatures accepted 100% online across all Spanish authorities
• Hague Apostille and legalization guidance

Please reply to this email with your document(s) attached so we can review them and provide a formal price quote and completion timeline within 24 hours.

Best regards,
CrossWorld Legal & Sworn Translation Team
Madrid, Spain | info@crossworldspain.com
WhatsApp: +34 614 74 13 47`,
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
  if (serviceKey === "translation") {
    return rawKey === "translation" || rawService.includes("ترجم") || rawService.includes("translat") || rawService.includes("jurada");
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
    label: "Light",
    shortLabel: "Light",
    dot: "bg-[#1A73E8]",
    backdrop: "bg-black/40",
    cardBg: "bg-white",
    cardBorder: "border-0",
    shadow: "shadow-none",
    subStripBg: "bg-[#F8FAFD]",
    subStripBorder: "border-b border-[#F0F4F9]",
    headerBorder: "border-b border-[#F0F4F9]",
    footerBg: "bg-[#F8FAFD]",
    footerBorder: "border-t border-[#F0F4F9]",
    textPrimary: "text-[#202124]",
    textSecondary: "text-[#5F6368]",
    textMuted: "text-[#5F6368]",
    iconBoxBg: "bg-[#EEF3FB] text-[#1A73E8]",
    iconColor: "text-[#1A73E8]",
    segmentedTrack: "bg-[#F0F4F9]",
    activeTab: "bg-white text-[#1A73E8] font-medium",
    inactiveTab: "text-[#5F6368] hover:text-[#202124]",
    badgeBg: "bg-[#F0F4F9] text-[#3C4043]",
    metricPill: "bg-white text-[#5F6368]",
    metricValue: "text-[#202124]",
    inputBg: "bg-[#F0F4F9] text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:ring-2 focus:ring-[#1A73E8]/40",
    searchBg: "bg-[#F0F4F9] hover:bg-white focus:bg-white text-[#202124] placeholder:text-[#5F6368] focus:ring-2 focus:ring-[#1A73E8]/40",
    accentCheckbox: "accent-[#1A73E8]",
    btnPrimary: "bg-[#1A73E8] hover:bg-[#1557B0] active:scale-[0.99] text-white",
    btnSecondary: "bg-[#F0F4F9] hover:bg-[#E8F0FE] text-[#1A73E8]",
    tableBorder: "border-0",
    tableHeaderBg: "bg-[#F8FAFD] text-[#5F6368]",
    tableDivide: "divide-[#F0F4F9]",
    tableRowHover: "hover:bg-[#F8FAFD]",
    avatarBg: "bg-[#1A73E8] text-white",
    subBadge: "bg-[#E6F4EA] text-[#137333]",
    optOutBadge: "bg-[#F1F3F4] text-[#80868B]",
    actionCardBg: "bg-[#F8FAFD]",
    previewCardBg: "bg-[#F8FAFD]",
    previewInnerBg: "bg-white",
    previewHeaderBg: "bg-white",
    previewFooterBg: "bg-[#F8FAFD] text-[#5F6368]",
    previewBadge: "bg-[#F0F4F9] text-[#3C4043]",
  },
  dark: {
    id: "dark",
    label: "Dark",
    shortLabel: "Dark",
    dot: "bg-[#8AB4F8]",
    backdrop: "bg-black/70",
    cardBg: "bg-[#0F2136]",
    cardBorder: "border-0",
    shadow: "shadow-none",
    subStripBg: "bg-[#081726]",
    subStripBorder: "border-b border-[#081726]",
    headerBorder: "border-b border-[#081726]",
    footerBg: "bg-[#081726]",
    footerBorder: "border-t border-[#081726]",
    textPrimary: "text-[#E8F0F8]",
    textSecondary: "text-[#94ADC7]",
    textMuted: "text-[#94ADC7]",
    iconBoxBg: "bg-[#0E4B82] text-[#8AB4F8]",
    iconColor: "text-[#8AB4F8]",
    segmentedTrack: "bg-[#081726]",
    activeTab: "bg-[#0E4B82] text-[#C2E7FF] font-medium",
    inactiveTab: "text-[#94ADC7] hover:text-[#E8F0F8]",
    badgeBg: "bg-[#162C46] text-[#B9CBE0] border-0",
    metricPill: "bg-[#162C46] text-[#94ADC7]",
    metricValue: "text-[#E8F0F8]",
    inputBg: "bg-[#081726] text-[#E8F0F8] placeholder:text-[#94ADC7] border-0 focus:ring-2 focus:ring-[#8AB4F8]/40",
    searchBg: "bg-[#162C46] hover:bg-[#081726] focus:bg-[#081726] text-[#E8F0F8] placeholder:text-[#94ADC7] border-0 focus:ring-2 focus:ring-[#8AB4F8]/40",
    accentCheckbox: "accent-[#8AB4F8]",
    btnPrimary: "bg-[#8AB4F8] hover:bg-[#AECBFA] active:scale-[0.99] text-[#081726] font-medium",
    btnSecondary: "bg-[#162C46] hover:bg-[#213D5D] text-[#8AB4F8] border-0",
    tableBorder: "border-0",
    tableHeaderBg: "bg-[#081726] text-[#94ADC7]",
    tableDivide: "divide-[#081726]",
    tableRowHover: "hover:bg-[#162C46]",
    avatarBg: "bg-[#0E4B82] text-[#C2E7FF]",
    subBadge: "bg-[#133A20] text-[#81C995]",
    optOutBadge: "bg-[#162C46] text-[#80868B]",
    actionCardBg: "bg-[#081726]",
    previewCardBg: "bg-[#0F2136]",
    previewInnerBg: "bg-[#081726]",
    previewHeaderBg: "bg-[#081726]",
    previewFooterBg: "bg-[#081726] text-[#94ADC7]",
    previewBadge: "bg-[#162C46] text-[#B9CBE0] border-0",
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

  // Vocational Training (FP) & Study in Spain Details
  const fp = s.vocationalTrainingDetails || s.studyDetails || {};

  const education =
    s.fpEducation !== undefined && s.fpEducation !== null
      ? s.fpEducation
      : fp.educationLabel || fp.education;
  if (hasField(education)) {
    details.push({
      key: "fpEducation",
      label: "Qualification",
      value: String(education),
      icon: GraduationCap,
    });
  }

  const educationCountry =
    s.fpEducationCountry !== undefined && s.fpEducationCountry !== null
      ? s.fpEducationCountry
      : fp.educationCountry;
  if (hasField(educationCountry)) {
    details.push({
      key: "fpEducationCountry",
      label: "Degree Country",
      value: String(educationCountry),
      icon: Globe,
    });
  }

  const age =
    s.fpAge !== undefined && s.fpAge !== null
      ? s.fpAge
      : fp.ageLabel || fp.age;
  if (hasField(age)) {
    const ageVal = String(age);
    const ageDisplay = ageVal.includes("سنة") || ageVal.toLowerCase().includes("year")
      ? ageVal
      : `${ageVal} years old`;
    details.push({
      key: "fpAge",
      label: "Age",
      value: ageDisplay,
      icon: Calendar,
    });
  }

  const spanishLevel =
    s.fpSpanishLevel !== undefined && s.fpSpanishLevel !== null
      ? s.fpSpanishLevel
      : fp.spanishLevelLabel || fp.spanishLevel;
  if (hasField(spanishLevel)) {
    details.push({
      key: "fpSpanishLevel",
      label: "Spanish Level",
      value: String(spanishLevel),
      icon: BookOpen,
    });
  }

  const fpField =
    s.studyField !== undefined && s.studyField !== null
      ? s.studyField
      : s.fpField !== undefined && s.fpField !== null
      ? s.fpField
      : fp.fieldLabel || fp.field;
  if (hasField(fpField)) {
    const isStudy = s.serviceKey === "study" || !!s.studyDetails;
    details.push({
      key: "fpField",
      label: isStudy ? "Study Field / Major" : "FP Specialty",
      value: String(fpField),
      icon: Briefcase,
    });
  }

  const fpLocation =
    s.fpLocation !== undefined && s.fpLocation !== null
      ? s.fpLocation
      : fp.locationLabel || fp.location;
  if (hasField(fpLocation)) {
    details.push({
      key: "fpLocation",
      label: "Current Location",
      value: String(fpLocation),
      icon: Globe,
    });
  }

  const fpFinancial =
    s.fpFinancial !== undefined && s.fpFinancial !== null
      ? s.fpFinancial
      : fp.financialLabel || fp.financial;
  if (hasField(fpFinancial)) {
    const isPositive =
      fpFinancial === "yes" ||
      String(fpFinancial).includes("نعم") ||
      String(fpFinancial).toLowerCase().includes("yes");
    details.push({
      key: "fpFinancial",
      label: "Solvency (€7k-€8k)",
      value: String(fpFinancial),
      isPositive,
      icon: Euro,
    });
  }

  // Schengen Visa Details
  const sc = s.schengenVisaDetails || {};
  const scPurpose =
    s.schengenPurpose !== undefined && s.schengenPurpose !== null
      ? s.schengenPurpose
      : sc.purposeLabel || sc.purpose;
  if (hasField(scPurpose)) {
    details.push({
      key: "schengenPurpose",
      label: "Travel Purpose",
      value: String(scPurpose),
      icon: Plane,
    });
  }

  const scCompanions =
    s.schengenCompanions !== undefined && s.schengenCompanions !== null
      ? s.schengenCompanions
      : sc.companionsLabel || sc.companions;
  if (hasField(scCompanions)) {
    details.push({
      key: "schengenCompanions",
      label: "Travel Companions",
      value: String(scCompanions),
      icon: Users,
    });
  }

  const scEmployment =
    s.schengenEmployment !== undefined && s.schengenEmployment !== null
      ? s.schengenEmployment
      : sc.employmentLabel || sc.employment;
  if (hasField(scEmployment)) {
    details.push({
      key: "schengenEmployment",
      label: "Employment Status",
      value: String(scEmployment),
      icon: Briefcase,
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

  // Lead Traffic Source Attribution
  const traffic = s.trafficSource;
  if (traffic && typeof traffic === "object") {
    if (traffic.source) {
      const srcText = traffic.medium && traffic.medium !== "none"
        ? `${traffic.source} (${traffic.medium})`
        : traffic.source;
      details.push({
        key: "trafficSource",
        label: "Lead Source",
        value: srcText,
        isPositive: true,
        icon: Globe,
      });
    }

    if (traffic.campaign) {
      details.push({
        key: "trafficCampaign",
        label: "Campaign",
        value: String(traffic.campaign),
        icon: Tag,
      });
    }

    if (traffic.landingPage) {
      details.push({
        key: "landingPage",
        label: "Landing Page",
        value: String(traffic.landingPage),
        icon: Compass,
      });
    }

    if (traffic.referrerUrl && typeof window !== 'undefined' && !traffic.referrerUrl.includes(window.location.hostname)) {
      details.push({
        key: "referrerUrl",
        label: "Referrer",
        value: String(traffic.referrerUrl),
        icon: ExternalLink,
      });
    }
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
  { value: "not_qualified", label: "Not Qualified", dot: "bg-zinc-500" },
];

export default function Submissions() {
  const { t, i18n } = useTranslation();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterService, setFilterService] = useState("all");
  const navigate = useNavigate();

  // Keep searchQuery synced when URL search parameter changes
  useEffect(() => {
    const q = searchParams.get("q") || "";
    if (q !== searchQuery) {
      setSearchQuery(q);
      if (q.trim()) {
        setFilterStatus("all");
        setFilterService("all");
      }
    }
  }, [searchParams]);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);

  // Auto-expand inquiry row if single match from search
  useEffect(() => {
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    if (q && list.length > 0) {
      const matched = list.filter((s) => {
        const matchName = String(s.name || "").toLowerCase().includes(q);
        const matchEmail = String(s.email || "").toLowerCase().includes(q);
        const matchPhone = String(s.phone || "").toLowerCase().includes(q);
        return matchName || matchEmail || matchPhone;
      });
      if (matched.length === 1) {
        setExpandedIds((prev) => new Set([...prev, matched[0].id]));
      }
    }
  }, [searchParams, list]);

  // Theme Context for table styling
  const { adminTheme, isDark } = useAdminTheme();
  const th = MODAL_THEMES[adminTheme] || MODAL_THEMES.zinc;

  const [refreshing, setRefreshing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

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

  // Keyboard Shortcuts for Submissions (M to open Email Campaigns, R to refresh)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If user is focused on an input/textarea/select, do NOT trigger page actions
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // 'm' or 'M': Open Email Campaigns page
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        navigate("/islamworld/campaigns");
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
  }, [navigate]);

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

  const del = (id) => setConfirmDelete(id);

  const handleConfirmDelete = async () => {
    const id = confirmDelete;
    setConfirmDelete(null);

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
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedId(s.id);
        toast.success("Contact details copied to clipboard");
        setTimeout(() => setCopiedId(null), 2000);
      })
      .catch(() => {
        toast.error("Failed to copy contact details to clipboard");
      });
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

  return (
    <div className="space-y-6">
      {/* ── Page Header Actions ── */}
      <AdminPageHeader
        actions={
          <button
            type="button"
            onClick={() => load(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:text-[#174EA6] dark:hover:text-[#AECBFA] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* ── Filter & Search Toolbar ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 font-gsc">
        {/* Status Filter Tabs - Theme Aware Segmented Control */}
        <div className="flex items-center p-1 rounded-xl bg-[#E1E8F5] dark:bg-[#0B1C2F] max-w-full overflow-x-auto no-scrollbar flex-nowrap shrink-0">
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
            {
              id: "not_qualified",
              label: "Not Qualified",
              count: list.filter((s) => s.status === "not_qualified").length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                filterStatus === tab.id
                  ? "bg-white dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#C2E7FF] font-medium"
                  : "text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium ${
                  tab.urgent
                    ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                    : "bg-[#F0F4F9] dark:bg-[#081726] text-[#3C4043] dark:text-[#B9CBE0]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Right side: Custom Dropdown Service Filter + Standard Admin Search */}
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

          {/* Standard Admin Search Input */}
          <div className="w-full sm:w-64">
            <AdminInput
              icon={Search}
              data-shortcut="search"
              placeholder="Search inquiries... (/)"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim()) {
                  setSearchParams({ q: val }, { replace: true });
                } else {
                  setSearchParams({}, { replace: true });
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Submissions Ingestion Pipeline List ── */}
      <div className={`${th.cardBg} rounded-lg overflow-hidden`}>
        {/* Sub-header strip with metrics */}
        <div className={`px-4 sm:px-5 py-3 ${th.subStripBg} border-b border-[#F0F4F9] dark:border-[#0F2136] flex items-center justify-between text-xs`}>
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${th.textPrimary}`}>
              {filterStatus === "all"
                ? "All Inquiries"
                : `${(
                    SUBMISSION_STATUS_OPTIONS.find((o) => o.value === filterStatus)?.label ||
                    filterStatus
                  ).toUpperCase()} Inquiries`}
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
        <div className={`hidden md:grid md:grid-cols-12 gap-3 px-5 py-2.5 border-b border-[#F0F4F9] dark:border-[#0F2136] text-[12px] font-medium ${th.textMuted} ${th.subStripBg}`}>
          <div className="col-span-5">Client</div>
          <div className="col-span-3">Service & Date</div>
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
                          <div className={`w-9 h-9 rounded-full ${th.avatarBg} font-mono text-xs font-semibold flex items-center justify-center shrink-0 uppercase`}>
                            {String(s.name || "C").slice(0, 1)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className={`font-semibold ${th.textPrimary} truncate`}>
                              {s.name || "Valued Client"}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                              {isSubscribed && (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800"
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  Subscribed
                                </span>
                              )}
                              {s.trafficSource?.source && (
                                <span
                                  className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800"
                                >
                                  <Globe className="w-2.5 h-2.5" />
                                  {s.trafficSource.source}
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
                              className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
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
                        <div className={`w-9 h-9 rounded-full ${th.avatarBg} font-mono text-xs font-semibold flex items-center justify-center shrink-0 uppercase`}>
                          {String(s.name || "C").slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <div className={`font-semibold ${th.textPrimary} truncate flex items-center gap-1.5 flex-wrap`}>
                            <span>{s.name || "Valued Client"}</span>
                            {isSubscribed && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800"
                                title="Client consented to future updates & emails"
                              >
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                Subscribed
                              </span>
                            )}
                            {s.trafficSource?.source && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800"
                                title={`Lead Source: ${s.trafficSource.source}${s.trafficSource.medium && s.trafficSource.medium !== 'none' ? ` (${s.trafficSource.medium})` : ''}${s.trafficSource.campaign ? ` | Campaign: ${s.trafficSource.campaign}` : ''}`}
                              >
                                <Globe className="w-2.5 h-2.5" />
                                {s.trafficSource.source}
                                {s.trafficSource.medium && s.trafficSource.medium !== 'none' ? ` · ${s.trafficSource.medium}` : ''}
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
                                  className={`p-3 ${th.cardBg} rounded-lg space-y-1`}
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
                          <div className={`p-3.5 ${th.cardBg} rounded-lg text-xs ${th.textPrimary} leading-relaxed whitespace-pre-wrap font-sans`}>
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
      <AdminConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("admin.confirmDeleteSubmission", "Delete this submission?")}
        description={t(
          "admin.confirmDeleteSubmissionDesc",
          "This action cannot be undone. The submission record will be permanently removed."
        )}
        confirmLabel={t("admin.delete", "Delete")}
        cancelLabel={t("admin.cancel", "Cancel")}
        variant="danger"
      />
    </div>
  );
}
