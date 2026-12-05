/**
 * CrossWorld Data Center — Dynamic Data Quality & Verification Intelligence Engine
 * Dynamically audits SEARCH_INDEX records with zero hardcoded demonstration numbers.
 */
import { VERIFICATION_STATUS, inferSourceCategory, SOURCE_HIERARCHY } from "@/data/datacenter/schema";

export const ISSUE_SEVERITY = {
  CRITICAL: "critical",
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

export const SEVERITY_LABELS_AR = {
  critical: "حرج (Critical)",
  high: "مرتفع (High)",
  medium: "متوسط (Medium)",
  low: "منخفض (Low)",
};

function isValidHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidIsoDate(val) {
  if (!val || typeof val !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  return !Number.isNaN(Date.parse(val));
}

export function computeDataQualityAudit(records = [], todayIso = new Date().toISOString().split("T")[0]) {
  const statusCounts = {
    total: records.length,
    verified: 0,
    partially_verified: 0,
    unverified: 0,
    outdated: 0,
    awaiting_publication: 0,
    conflicting: 0,
    archived: 0,
    needsReview: 0,
    missingSources: 0,
    brokenUrls: 0,
    duplicates: 0,
    incompleteRecords: 0,
  };

  const sourceTierCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const issues = [];
  const seenIds = new Map();
  const seenTitles = new Map();
  const idSet = new Set(records.map((r) => r.id));

  records.forEach((rec) => {
    const st = rec.verificationStatus || VERIFICATION_STATUS.UNVERIFIED;
    if (statusCounts[st] !== undefined) statusCounts[st] += 1;
    else statusCounts.unverified += 1;

    if (
      st !== VERIFICATION_STATUS.VERIFIED ||
      (rec.nextReviewAt && rec.nextReviewAt <= todayIso) ||
      (Array.isArray(rec.claims) && rec.claims.some((c) => c.status !== VERIFICATION_STATUS.VERIFIED))
    ) {
      statusCounts.needsReview += 1;
    }

    // Duplicate ID check
    if (seenIds.has(rec.id)) {
      statusCounts.duplicates += 1;
      issues.push({
        id: `dup_id_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.CRITICAL,
        kind: "duplicate_id",
        title: "معرّف سجل مكرر",
        detail: `المعرّف '${rec.id}' مكرر داخل فهرس البيانات.`,
      });
    }
    seenIds.set(rec.id, true);

    // Duplicate Spanish title within same type
    if (rec.titleEs) {
      const nameKey = `${rec.type}::${rec.titleEs.trim().toLowerCase()}`;
      if (seenTitles.has(nameKey)) {
        statusCounts.duplicates += 1;
        issues.push({
          id: `dup_name_${rec.id}`,
          recordId: rec.id,
          recordTitle: rec.titleAr,
          severity: ISSUE_SEVERITY.HIGH,
          kind: "duplicate_entity",
          title: "كيان مكرر الاسم",
          detail: `تطابق الاسم '${rec.titleEs}' مع السجل ${seenTitles.get(nameKey)}.`,
        });
      } else {
        seenTitles.set(nameKey, rec.id);
      }
    }

    // Official website & URLs audit
    if (!rec.officialUrl) {
      statusCounts.incompleteRecords += 1;
      issues.push({
        id: `no_url_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.HIGH,
        kind: "missing_website",
        title: "رابط رسمي مفقود",
        detail: "لا يملك هذا السجل رابطاً رسمياً أساسياً (officialUrl).",
      });
    } else if (!isValidHttpUrl(rec.officialUrl)) {
      statusCounts.brokenUrls += 1;
      issues.push({
        id: `bad_url_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.CRITICAL,
        kind: "invalid_url",
        title: "رابط غير صالح",
        detail: `الرابط '${rec.officialUrl}' لا يتبع صيغة HTTP/HTTPS صحيحة.`,
      });
    }

    // Sources array & source tier classification audit
    const srcs = Array.isArray(rec.sources) ? rec.sources : [];
    if (srcs.length === 0) {
      statusCounts.missingSources += 1;
      issues.push({
        id: `no_src_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.HIGH,
        kind: "missing_source",
        title: "مصادر التحقق مفقودة",
        detail: "السجل يفتقر لمصفوفة المصادر الموثقة (sources[]).",
      });
    } else {
      srcs.forEach((s, idx) => {
        const cat = s.sourceCategory || inferSourceCategory(s.url, s.sourceType);
        const tier = SOURCE_HIERARCHY[cat]?.tier || 9;
        sourceTierCounts[tier] = (sourceTierCounts[tier] || 0) + 1;

        if (!s.url || !isValidHttpUrl(s.url)) {
          statusCounts.brokenUrls += 1;
          issues.push({
            id: `bad_src_url_${rec.id}_${idx}`,
            recordId: rec.id,
            recordTitle: rec.titleAr,
            severity: ISSUE_SEVERITY.HIGH,
            kind: "invalid_source_url",
            title: "رابط مصدر غير صالح",
            detail: `المصدر '${s.title || idx}' يحتوي رابطاً غير صالح.`,
          });
        }
      });
    }

    // Dates audit
    if (!isValidIsoDate(rec.lastVerifiedAt)) {
      statusCounts.incompleteRecords += 1;
      issues.push({
        id: `bad_date_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.HIGH,
        kind: "missing_verified_date",
        title: "تاريخ تحقق مفقود أو غير قياسي",
        detail: `الحقل lastVerifiedAt غير مضبوط (${rec.lastVerifiedAt || "فارغ"}).`,
      });
    } else if (rec.nextReviewAt && isValidIsoDate(rec.nextReviewAt) && rec.nextReviewAt < todayIso) {
      issues.push({
        id: `review_due_${rec.id}`,
        recordId: rec.id,
        recordTitle: rec.titleAr,
        severity: ISSUE_SEVERITY.MEDIUM,
        kind: "review_overdue",
        title: "تجاوز موعد المراجعة الدورية",
        detail: `كان موعد المراجعة المجدول ${rec.nextReviewAt}.`,
      });
    }

    // Broken relatedIds audit
    if (Array.isArray(rec.relatedIds)) {
      rec.relatedIds.forEach((relId) => {
        if (!idSet.has(relId)) {
          statusCounts.incompleteRecords += 1;
          issues.push({
            id: `broken_rel_${rec.id}_${relId}`,
            recordId: rec.id,
            recordTitle: rec.titleAr,
            severity: ISSUE_SEVERITY.LOW,
            kind: "broken_relationship",
            title: "علاقة مرتبطة مكسورة",
            detail: `المعرّف المرتبط '${relId}' غير موجود في الفهرس.`,
          });
        }
      });
    }

    // Claim-level inspection for unverified / outdated / awaiting_publication / conflicting items
    if (Array.isArray(rec.claims)) {
      rec.claims.forEach((cl) => {
        if (cl.status === VERIFICATION_STATUS.UNVERIFIED || cl.status === VERIFICATION_STATUS.CONFLICTING) {
          issues.push({
            id: `claim_${rec.id}_${cl.key}`,
            recordId: rec.id,
            recordTitle: rec.titleAr,
            severity: cl.status === VERIFICATION_STATUS.CONFLICTING ? ISSUE_SEVERITY.CRITICAL : ISSUE_SEVERITY.HIGH,
            kind: "unverified_claim",
            title: `${cl.labelAr} (${cl.status === VERIFICATION_STATUS.CONFLICTING ? "تضارب" : "غير موثق"})`,
            detail: cl.value,
          });
        } else if (cl.status === VERIFICATION_STATUS.OUTDATED) {
          issues.push({
            id: `claim_out_${rec.id}_${cl.key}`,
            recordId: rec.id,
            recordTitle: rec.titleAr,
            severity: ISSUE_SEVERITY.MEDIUM,
            kind: "outdated_claim",
            title: `${cl.labelAr} — تقديري / منتهي الدورة`,
            detail: cl.value,
          });
        } else if (cl.status === VERIFICATION_STATUS.AWAITING_PUBLICATION) {
          issues.push({
            id: `claim_wait_${rec.id}_${cl.key}`,
            recordId: rec.id,
            recordTitle: rec.titleAr,
            severity: ISSUE_SEVERITY.LOW,
            kind: "awaiting_publication_claim",
            title: `${cl.labelAr} — بانتظار النشر الرسمي`,
            detail: cl.value,
          });
        }
      });
    }
  });

  const severityCounts = {
    critical: issues.filter((i) => i.severity === ISSUE_SEVERITY.CRITICAL).length,
    high: issues.filter((i) => i.severity === ISSUE_SEVERITY.HIGH).length,
    medium: issues.filter((i) => i.severity === ISSUE_SEVERITY.MEDIUM).length,
    low: issues.filter((i) => i.severity === ISSUE_SEVERITY.LOW).length,
  };

  return {
    generatedAt: todayIso,
    statusCounts,
    severityCounts,
    sourceTierCounts,
    issues,
  };
}
