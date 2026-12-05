/**
 * CrossWorld Data Center — Standardized Reliability Schema & Verification Architecture
 * Enforces explicit verification statuses (7), claim-level verification,
 * official source hierarchy (9 tiers), temporal audit fields, and academic-cycle lifecycle.
 */

export const VERIFICATION_STATUS = {
  VERIFIED: "verified",
  PARTIALLY_VERIFIED: "partially_verified",
  UNVERIFIED: "unverified",
  OUTDATED: "outdated",
  AWAITING_PUBLICATION: "awaiting_publication",
  CONFLICTING: "conflicting",
  ARCHIVED: "archived",
};

export const VERIFICATION_LABELS_AR = {
  verified: "موثق رسمياً",
  partially_verified: "موثق جزئياً",
  unverified: "غير موثق",
  outdated: "مرجع قديم / منتهٍ",
  awaiting_publication: "بانتظار النشر الرسمي",
  conflicting: "تضارب معلومات",
  archived: "مؤرشف",
};

export const VERIFICATION_LABELS_EN = {
  verified: "Verified",
  partially_verified: "Partially Verified",
  unverified: "Unverified",
  outdated: "Outdated",
  awaiting_publication: "Awaiting Official Publication",
  conflicting: "Conflicting Information",
  archived: "Archived",
};

export const ADMISSION_STATUS = {
  AWAITING_PUBLICATION: "awaiting_publication",
  PUBLISHED: "published",
  OPEN: "open",
  CLOSING_SOON: "closing_soon",
  CLOSED: "closed",
  HISTORICAL: "historical_reference",
};

export const ADMISSION_STATUS_LABELS_AR = {
  awaiting_publication: "بانتظار النشر الرسمي",
  published: "منشور رسمياً",
  open: "مفتوح حالياً",
  closing_soon: "يغلق قريباً",
  closed: "مغلق (دورة منتهية)",
  historical_reference: "مرجع تاريخي",
  upcoming: "قادم / قيد الفتح",
};

export const ADMISSION_STATUS_LABELS_EN = {
  awaiting_publication: "Awaiting Official Publication",
  published: "Officially Published",
  open: "Currently Open",
  closing_soon: "Closing Soon",
  closed: "Closed (Past Cycle)",
  historical_reference: "Historical Reference",
  upcoming: "Upcoming / Pending Opening",
};

/**
 * Recommended Official Source Hierarchy (1 = highest authority, 9 = lowest)
 */
export const SOURCE_HIERARCHY = {
  boe: { tier: 1, labelAr: "الجريدة الرسمية للدولة (BOE)", labelEn: "Official State Gazette (BOE)", reliability: "authoritative_law", isOfficial: true },
  ministry: { tier: 2, labelAr: "وزارة إسبانية مختصة", labelEn: "Spanish Ministry", reliability: "authoritative_gov", isOfficial: true },
  regional_gov: { tier: 3, labelAr: "حكومة إقليمية / بوابة القبول", labelEn: "Regional Gov / Admissions Portal", reliability: "authoritative_regional", isOfficial: true },
  ruct: { tier: 4, labelAr: "السجل الوطني للجامعات (RUCT)", labelEn: "National University Registry (RUCT)", reliability: "official_registry", isOfficial: true },
  rcd: { tier: 5, labelAr: "السجل الوطني للمراكز التعليمية (RCD)", labelEn: "National Schools Registry (RCD)", reliability: "official_registry", isOfficial: true },
  todofp: { tier: 6, labelAr: "بوابة TodoFP الرسمية", labelEn: "Official TodoFP Portal", reliability: "official_portal", isOfficial: true },
  university: { tier: 7, labelAr: "الموقع الرسمي للجامعة", labelEn: "Official University Website", reliability: "official_institution", isOfficial: true },
  provider: { tier: 8, labelAr: "الموقع الرسمي لمزود التكوين", labelEn: "Official FP Provider Website", reliability: "institutional", isOfficial: true },
  secondary: { tier: 9, labelAr: "مصدر ثانوي / إرشادي", labelEn: "Secondary / Guidance Source", reliability: "secondary_guidance", isOfficial: false },
};

export function inferSourceCategory(url = "", sourceType = "") {
  const lower = String(url).toLowerCase();
  if (lower.includes("boe.es")) return "boe";
  if (lower.includes("/ruct")) return "ruct";
  if (lower.includes("/centros")) return "rcd";
  if (lower.includes("todofp.es")) return "todofp";
  if (lower.includes(".gob.es") || lower.includes("aneca.es") || lower.includes("hcch.net") || lower.includes("unedasiss")) {
    return "ministry";
  }
  if (
    lower.includes("juntadeandalucia") ||
    lower.includes("gencat.cat") ||
    lower.includes("comunidad.madrid") ||
    lower.includes("gva.es") ||
    lower.includes("jcyl.es") ||
    lower.includes("ciug.gal") ||
    lower.includes("xunta.gal") ||
    lower.includes("euskadi.eus") ||
    lower.includes("gobiernodecanarias") ||
    lower.includes("caib.es") ||
    lower.includes("larioja.org") ||
    lower.includes("educantabria") ||
    lower.includes("jccm.es")
  ) {
    return "regional_gov";
  }
  if (sourceType === "government") return "ministry";
  if (sourceType === "official_institution") return "university";
  if (sourceType === "secondary") return "secondary";
  return "provider";
}

/**
 * Strip any accidental emoji / pictographic symbols cleanly.
 */
export function stripEmojis(text) {
  if (!text || typeof text !== "string") return "";
  return text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s{2,}/g, " ").trim();
}

/**
 * Create a standardized structured source entry preserving reliability metadata.
 */
export function makeSource({
  title,
  url,
  publisher,
  sourceType = "government",
  sourceCategory,
  publishedAt,
  accessedAt = "2026-11-30",
  claimsSupported = [],
  notes = "",
}) {
  const category = sourceCategory || inferSourceCategory(url, sourceType);
  const hierarchy = SOURCE_HIERARCHY[category] || SOURCE_HIERARCHY.secondary;
  return {
    title,
    url,
    publisher,
    sourceType,
    sourceCategory: category,
    reliabilityTier: hierarchy.tier,
    reliabilityLabelAr: hierarchy.labelAr,
    isOfficial: hierarchy.isOfficial,
    claimsSupported,
    notes,
    ...(publishedAt ? { publishedAt } : {}),
    accessedAt,
  };
}

/**
 * Create a standardized Claim-Level Verification object.
 */
export function makeClaim({
  key,
  labelAr,
  value,
  status = VERIFICATION_STATUS.UNVERIFIED,
  lastVerifiedAt = "2026-11-30",
  reviewer = "CrossWorld Research Audit",
  sourceTitle = "",
  sourceUrl = "",
  notes = "",
}) {
  return {
    key,
    labelAr,
    value,
    status,
    lastVerifiedAt,
    reviewer,
    sourceTitle,
    sourceUrl,
    notes,
  };
}

/**
 * Computes default nextReviewAt ISO date (+180 days from lastVerifiedAt or +60 days for volatile items).
 */
export function computeNextReviewDate(lastVerifiedAt = "2026-11-30", days = 180) {
  const base = Date.parse(lastVerifiedAt);
  if (Number.isNaN(base)) return "2027-03-01";
  const next = new Date(base + days * 24 * 60 * 60 * 1000);
  return next.toISOString().split("T")[0];
}
