/**
 * CrossWorld Data Center — Reliability Schema & Verification Helpers
 * Enforces explicit verification metadata, source traceability, and temporal status.
 */

export const VERIFICATION_STATUS = {
  VERIFIED: "verified",
  PARTIALLY_VERIFIED: "partially_verified",
  UNVERIFIED: "unverified",
  OUTDATED: "outdated",
  AWAITING_PUBLICATION: "awaiting_publication",
};

export const VERIFICATION_LABELS_AR = {
  verified: "موثق رسمياً",
  partially_verified: "موثق جزئياً",
  unverified: "غير موثق",
  outdated: "مرجع تاريخي / منتهٍ",
  awaiting_publication: "بانتظار النشر الرسمي",
};

export const ADMISSION_STATUS_LABELS_AR = {
  open: "مفتوح حالياً",
  upcoming: "قريباً",
  closed: "مغلق (دورة منتهية)",
  awaiting_publication: "بانتظار النشر الرسمي",
  historical_reference: "مرجع تاريخي",
};

/**
 * Strip any accidental emoji / pictographic symbols cleanly.
 */
export function stripEmojis(text) {
  if (!text || typeof text !== "string") return "";
  return text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s{2,}/g, " ").trim();
}

/**
 * Attach consistent default verification metadata when missing.
 */
export function makeSource({
  title,
  url,
  publisher,
  sourceType = "government",
  publishedAt,
  accessedAt = "2026-11-30",
}) {
  return {
    title,
    url,
    publisher,
    sourceType,
    ...(publishedAt ? { publishedAt } : {}),
    accessedAt,
  };
}
