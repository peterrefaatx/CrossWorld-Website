import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { findRecordById } from "./searchIndex";
import { REGIONAL_ADMISSION_CALENDARS_2026 } from "@/data/datacenter/universitiesData";
import { FP_REGIONAL_CALENDARS_2026, FP_PRIVATE_CENTERS } from "@/data/datacenter/fpData";
import { GENERAL_EQUIVALENCY_RULES } from "@/data/datacenter/equivalencyCountries";
import { VERIFICATION_LABELS_AR, VERIFICATION_LABELS_EN } from "@/data/datacenter/schema";
import {
  getCountryNameEn,
  getRecordDisplayTitle,
  getRecordLocationLabel,
  DEGREE_EN_MAP,
  FP_CYCLE_EN_MAP,
} from "./dcI18n";
import { trEn } from "./dcDataTranslations";
import { exportConsultationPdf } from "./exportConsultationPdf";

const KEY_SAVED = "cw_dc_saved_v1";
const KEY_RECENT = "cw_dc_recent_v1";
const KEY_QUERIES = "cw_dc_queries_v1";
const KEY_CONSULTATION = "cw_dc_consultation_v1";
const KEY_COLLECTIONS = "cw_dc_collections_v1";
const KEY_NOTES = "cw_dc_notes_v1";
const KEY_COMPARE = "cw_dc_compare_v1";
const KEY_REPORT_META = "cw_dc_report_meta_v1";
const KEY_LANG = "cw_dc_lang_v1";
const KEY_PENDING_SYNC = "cw_dc_pending_sync_v1";

function getBackendBaseUrl() {
  if (typeof window !== "undefined") {
    const h = window.location.hostname;
    if (h === "localhost" || h === "127.0.0.1") {
      return (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
    }
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
      return envUrl.replace(/\/$/, "");
    }
    return "https://crossworld-backend.onrender.com/api";
  }
  return (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
}

export function getActiveAuthToken() {
  try {
    return (
      localStorage.getItem("auth_token") ||
      localStorage.getItem("cw_team_jwt") ||
      null
    );
  } catch {
    return null;
  }
}

const DEFAULT_COLLECTIONS = [
  {
    id: "col_fp_madrid",
    name: "برامج التكوين المهني الحضورية — مدريد",
    description: "بوابة مدريد الحكومية والشبكات الخاصة الحضورية القابلة للتأشيرة (مع فحص RCD الإلزامي).",
    tags: ["FP", "Madrid", "RD 1155/2024"],
    recordIds: ["fp_pub_pub_fp_madrid", "fp_cyc_daw", "fp_camp_camp_ilerna_madrid", "fp_camp_camp_campus_fp"],
    internalNotes: "تأكد دوماً من بند الحضور >= 50% والرمز الفردي للمركز في RCD قبل تقديم القنصلية.",
    createdAt: "2026-11-30",
    updatedAt: "2026-11-30",
  },
  {
    id: "col_eg_equiv",
    name: "معادلات الثانوية والشهادات — مصر",
    description: "المسار الدبلوماسي + جداول LOE + مواعيد انتقال RD 889/2022 إلى RD 1074/2026.",
    tags: ["مصر", "تصديق دبلوماسي", "معادلات"],
    recordIds: ["country_egipto", "proc_bachillerato_loe", "proc_legalization_apostille"],
    internalNotes: "مصر خارج لاهاي — يلزم وزارة التعليم/التعليم العالي + الخارجية المصرية + السفارة الإسبانية.",
    createdAt: "2026-11-30",
    updatedAt: "2026-11-30",
  },
  {
    id: "col_med_health",
    name: "المهن الصحية المنظمة (طب / تمريض / أسنان)",
    description: "تخصصات تتطلب Homologación رسمية وفق RD 889/2022 / RD 1074/2026 ومعايير ANECA.",
    tags: ["منظم", "صحة", "Homologación"],
    recordIds: ["deg_medicina", "deg_enfermeria", "deg_odontologia"],
    internalNotes: "تتطلب B2/C1 إسباني ومعدل تنافسي عالٍ بالقبول الحكومي.",
    createdAt: "2026-11-30",
    updatedAt: "2026-11-30",
  },
];

function safeReadJsonWithStatus(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return { value: fallback, ok: true, empty: true, corrupted: false };
    }
    return { value: JSON.parse(raw), ok: true, empty: false, corrupted: false };
  } catch (err) {
    const corrupted = err instanceof SyntaxError;
    return {
      value: fallback,
      ok: false,
      empty: false,
      corrupted,
      reason: corrupted ? "corrupted_json" : "storage_unavailable",
    };
  }
}

function safeWriteJson(key, value) {
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch (err) {
    return { ok: false, reason: "serialization_error", message: err?.message };
  }
  try {
    localStorage.setItem(key, serialized);
    return { ok: true };
  } catch (err) {
    const isQuota =
      err?.name === "QuotaExceededError" ||
      err?.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
      err?.code === 22 ||
      err?.code === 1014;
    return {
      ok: false,
      reason: isQuota ? "quota_exceeded" : "storage_disabled",
      message: err?.message,
    };
  }
}

function mergeCollections(localCols = [], remoteCols = []) {
  const map = new Map();
  for (const col of Array.isArray(remoteCols) ? remoteCols : []) {
    if (col?.id) map.set(col.id, col);
  }
  for (const col of Array.isArray(localCols) ? localCols : []) {
    if (!col?.id) continue;
    const existing = map.get(col.id);
    if (!existing) {
      map.set(col.id, col);
    } else {
      const localDate = String(col.updatedAt || "");
      const remoteDate = String(existing.updatedAt || "");
      map.set(col.id, localDate >= remoteDate ? col : existing);
    }
  }
  return Array.from(map.values()).slice(0, 100);
}

function mergeSavedIds(localIds = [], remoteIds = []) {
  const seen = new Set();
  const merged = [];
  for (const id of [...(Array.isArray(localIds) ? localIds : []), ...(Array.isArray(remoteIds) ? remoteIds : [])]) {
    if (id && !seen.has(id)) {
      seen.add(id);
      merged.push(id);
    }
  }
  return merged.slice(0, 200);
}

function computeWorkspaceDigest({ savedIds, collections, recordNotes }) {
  try {
    return JSON.stringify({ savedIds, collections, recordNotes });
  } catch {
    return "";
  }
}

const RLM = "\u200F";
const LRM = "\u200E";

const stripEmojis = (val) =>
  String(val ?? "")
    .replace(/[\p{Extended_Pictographic}]/gu, "")
    .trim();

function frameBidiLine(line, isEn = false) {
  const clean = stripEmojis(line);
  if (!clean) return "";
  if (isEn) return `${LRM}${clean}`;
  // Protect embedded Latin/numbers segments (including Spanish accents and internal parenthetical terms) so punctuation does not flip
  const protectedText = clean.replace(
    /([A-Za-z\u00C0-\u024F0-9]+(?:[A-Za-z\u00C0-\u024F0-9\s/.:+_-]*[A-Za-z\u00C0-\u024F0-9]|\s*\([A-Za-z\u00C0-\u024F0-9\s/.:+_-]+\))*)/g,
    (m) => `${LRM}${m}${RLM}`
  );
  return `${RLM}${protectedText}${RLM}`;
}

/**
 * Formats client-facing checklist lines with strict RTL (\u200F) framing in Arabic
 * (protecting embedded Latin segments with \u200E...\u200F) and pure LTR (\u200E) in English.
 */
export function buildClientDocsMessage({ subject = "", docs = [], note = "", lang = "ar" }) {
  const isEn = lang === "en";
  const lines = [];
  if (subject) {
    lines.push(
      frameBidiLine(
        isEn ? `Required Documents — ${stripEmojis(subject)}` : `الأوراق المطلوبة — ${stripEmojis(subject)}`,
        isEn
      )
    );
  }

  docs
    .map(stripEmojis)
    .filter(Boolean)
    .forEach((doc, idx) => {
      lines.push(frameBidiLine(`${idx + 1}. ${doc}`, isEn));
    });

  if (note) {
    lines.push("");
    lines.push(frameBidiLine(note, isEn));
  }

  return lines.join("\n");
}

function formatBoldNumberedEntry(idx, primaryName, esName, isEn = false) {
  const primary = stripEmojis(primaryName);
  const es = stripEmojis(esName);
  return isEn
    ? `${LRM}${idx + 1}. *${primary}* (${es})`
    : `${RLM}${idx + 1}. *${primary}* (${LRM}${es}${RLM})${RLM}`;
}

/**
 * Formats a numbered list of bold directory groups (e.g. FP Families or University Branches)
 * plus an optional closing guidance note, framed strictly in RTL for Arabic and LTR for English.
 */
export function buildDirectoryGroupsMessage({ items = [], footer = "", lang = "ar" }) {
  const isEn = lang === "en";
  const lines = items.map((item, idx) =>
    formatBoldNumberedEntry(idx, isEn ? item.nameEn || item.nameEs : item.nameAr, item.nameEs, isEn)
  );
  if (footer) {
    lines.push(`\n${frameBidiLine(footer, isEn)}`);
  }
  return lines.join("\n");
}

/**
 * Formats a single group's bold title + blank line + numbered bold items
 * framed strictly in RTL for Arabic and LTR for English.
 */
export function buildGroupItemsMessage({ groupName = "", groupNameEs = "", items = [], lang = "ar" }) {
  const isEn = lang === "en";
  const titleClean = stripEmojis(groupName);
  const titleEsClean = stripEmojis(groupNameEs);
  const header = isEn
    ? `${LRM}*${titleClean}* (${titleEsClean})`
    : `${RLM}*${titleClean}* (${LRM}${titleEsClean}${RLM})${RLM}`;

  const itemLines = items.map((item, idx) =>
    formatBoldNumberedEntry(idx, isEn ? item.nameEn || item.nameEs : item.nameAr, item.nameEs, isEn)
  );

  return [header, "", ...itemLines].join("\n");
}

/**
 * Formats legalization track and numbered steps
 * with strict RTL (\u200F) framing in Arabic and pure LTR (\u200E) in English.
 */
export function buildCountryLegalizationMessage({
  subject = "",
  legalizationLabel = "",
  legalizationSteps = [],
  lang = "ar",
}) {
  const isEn = lang === "en";
  const lines = [];
  if (subject) {
    lines.push(
      frameBidiLine(
        isEn
          ? `Required Legalization Track — ${stripEmojis(subject)}`
          : `مسار التصديق المطلوب — ${stripEmojis(subject)}`,
        isEn
      )
    );
  }
  const cleanLabel = stripEmojis(legalizationLabel);
  if (cleanLabel) {
    lines.push(frameBidiLine(isEn ? `Track: ${cleanLabel}` : `المسار: ${cleanLabel}`, isEn));
  }
  legalizationSteps
    .map((s) => stripEmojis(s).replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean)
    .forEach((step, idx) => {
      lines.push(frameBidiLine(`${idx + 1}. ${step}`, isEn));
    });

  return lines.join("\n");
}

export function getCountryClientDocs(isEn = false) {
  if (isEn) {
    return [
      "Passport (certified copy)",
      "Original High School Diploma",
      "Transcripts for the last 3 school years (showing subjects, grades & years)",
      "Equivalency fee payment receipt (Modelo 790 - Código 079)",
      "Authorization / Power of Attorney if submitted through our office",
    ];
  }
  return [
    "جواز السفر ( صورة طبق الأصل )",
    "شهادة الثانوية العامة الأصلية",
    "كشوف درجات آخر 3 سنوات دراسية (توضح المواد والدرجات والسنوات)",
    "إيصال سداد رسم المعادلة (Modelo 790 - Código 079)",
    "تفويض/توكيل إذا تم التقديم عبر المكتب",
  ];
}

export async function copyTextToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

/**
 * Formats sections into a clean, zero-emoji, right-aligned (RLM) message for WhatsApp / clipboard.
 */
export function formatRtlClipboardMessage({ title, subtitle, sections = [] }) {
  const rtlLine = (text) => {
    const clean = String(text ?? "")
      .replace(/[\p{Extended_Pictographic}]/gu, "")
      .trim();
    if (!clean) return "";
    return `${RLM}${clean}`;
  };

  const blocks = [];
  if (title) blocks.push(rtlLine(`*${title}*`));
  if (subtitle) blocks.push(rtlLine(subtitle));

  for (const sec of sections) {
    const validLines = (sec.lines || []).map((l) => String(l ?? "").trim()).filter(Boolean);
    if (!validLines.length) continue;
    const heading = rtlLine(`*${sec.heading}:*`);
    const body = validLines.map((l) => rtlLine(`• ${l}`)).join("\n");
    blocks.push(`${heading}\n${body}`);
  }

  return blocks.join("\n\n");
}

/**
 * Build a clean emoji-free Arabic + Spanish structured payload for copying or PDF export
 * from any universal search record. Pass includeSources: false for client copy messages.
 */
export function formatClipboardMessage({ title, subtitle, sections = [], lang = "ar" }) {
  const isEn = lang === "en";
  const prefix = isEn ? "" : RLM;
  const formatLine = (text) => {
    const clean = String(text ?? "")
      .replace(/[\p{Extended_Pictographic}]/gu, "")
      .trim();
    if (!clean) return "";
    return `${prefix}${clean}`;
  };

  const blocks = [];
  if (title) blocks.push(formatLine(`*${title}*`));
  if (subtitle) blocks.push(formatLine(subtitle));

  for (const sec of sections) {
    const validLines = (sec.lines || []).map((l) => String(l ?? "").trim()).filter(Boolean);
    if (!validLines.length) continue;
    const heading = formatLine(`*${sec.heading}:*`);
    const body = validLines.map((l) => formatLine(`• ${l}`)).join("\n");
    blocks.push(`${heading}\n${body}`);
  }

  return blocks.join("\n\n");
}

export function buildRecordBrief(record, { includeSources = true, includeInstitutions = includeSources, lang = "ar" } = {}) {
  if (!record) return { title: "", subtitle: "", sections: [], officialUrl: "" };
  const m = record.meta || {};

  if (lang === "en") {
    const enTitle = getRecordDisplayTitle(record, "en");
    const enLoc = getRecordLocationLabel(record, "en");
    if (record.type === "country" && m.country) {
      const c = m.country;
      return {
        title: `${getCountryNameEn(c)} (${c.nameEs})`,
        subtitle: `Region: ${enLoc}`,
        officialUrl: record.officialUrl,
        sections: [
          {
            heading: "Legalization Pathway",
            lines: [
              trEn(c.legalizationLabel, true),
              ...c.legalizationSteps.map((s) => trEn(s, true)),
              "Always legalize the ORIGINAL document in the country of issuance before translation.",
            ],
          },
          {
            heading: "Sworn Translation",
            lines: [
              c.translationRequired
                ? trEn(c.translationNote, true)
                : "Not required (Spanish official documents).",
            ],
          },
          {
            heading: "Core Equivalency Documents",
            lines: [
              "Valid passport or national ID (color scan for digital Certificate submission; Copia compulsada for paper/consular filing)",
              "Original diploma legalized via the country's required route",
              "Original transcripts covering the final 3 secondary years (showing subjects, grades & academic years), legalized",
              "Fee receipt Modelo 790 - Código 079 (mandatory for Bachillerato; 4º ESO is exempt) & Volante for conditional private FP enrolment",
            ],
          },
          ...(c.secondaryTable?.length
            ? [
                {
                  heading: "Spanish System Equivalencies (LOE)",
                  lines: c.secondaryTable.map((r) => `${trEn(r.foreign, true)} -> ${r.spanish}`),
                },
              ]
            : []),
          ...(includeSources ? [{ heading: "Official Sources", lines: (record.sources || []).map((s) => `${s.title}: ${s.url}`) }] : []),
        ],
      };
    }

    if (record.type === "degree" && m.degree) {
      const d = m.degree;
      return {
        title: `${DEGREE_EN_MAP[d.id]?.titleEn || d.titleEs} (${d.titleEs})`,
        subtitle: `Level: ${d.level} | Branch: ${d.branch}`,
        officialUrl: d.sourceUrl,
        sections: [
          {
            heading: "Professional Regulation & Language",
            lines: [
              DEGREE_EN_MAP[d.id]?.regulatedEn || (d.isRegulated ? `Regulated: ${trEn(d.regulatedProfession, true)}` : "Non-regulated degree"),
              `Language: ${trEn(d.languageReq, true)}`,
            ],
          },
          ...(includeInstitutions
            ? [
                {
                  heading: "Available Universities",
                  lines: [
                    `Public (${m.pubUnis?.length || 0}): ${(m.pubUnis || []).slice(0, 12).map((u) => u.acronym).join(", ")}`,
                    `Private (${m.privUnis?.length || 0}): ${(m.privUnis || []).slice(0, 12).map((u) => u.acronym).join(", ")}`,
                  ],
                },
              ]
            : []),
          ...(includeSources ? [{ heading: "Official Source", lines: [d.sourceUrl] }] : []),
        ],
      };
    }

    if (record.type === "fp_program" && m.cycle) {
      const c = m.cycle;
      return {
        title: `${FP_CYCLE_EN_MAP[c.id] || c.titleEs}`,
        subtitle: `Spanish Title: ${c.titleEs} | Family: ${c.familiaEs}`,
        officialUrl: c.sourceUrl,
        sections: [
          {
            heading: "Regulation, Language & Student Visa Eligibility",
            lines: [
              c.isRegulated ? "Regulated Vocational Qualification" : "Non-regulated Vocational Qualification",
              `Language: ${trEn(c.languageReq, true)}`,
              "Student Visa (RD 1155/2024): Requires an RCD-registered campus with >=50% on-site attendance (100% online tracks are ineligible).",
            ],
          },
          ...(includeSources ? [{ heading: "Official Source", lines: [c.sourceUrl] }] : []),
        ],
      };
    }

    if (record.type === "fp_campus" && m.campus) {
      const c = m.campus;
      return {
        title: c.campusNameEs,
        subtitle: `Provider: ${c.providerNameEs} | ${c.city} (${c.regionEs})`,
        officialUrl: record.officialUrl,
        sections: [
          {
            heading: "Campus & RCD Centre Verification",
            lines: [
              `Official Centre: ${c.officialCentreName}`,
              `RCD Centre Code: ${c.rcdCode || "Not verified locally — check directly in MEFPD RCD registry"}`,
              `Modality: ${c.modality}`,
              `RD 1155/2024 Visa Note: ${c.visaEligibility === "ineligible" ? "Ineligible (100% Online)" : "Conditional on verified RCD campus code and >=50% on-site contract"}`,
            ],
          },
          ...(includeSources ? [{ heading: "Sources", lines: (c.sources || []).map((s) => `${s.title}: ${s.url}`) }] : []),
        ],
      };
    }

    return {
      title: enTitle,
      subtitle: enLoc,
      officialUrl: record.officialUrl,
      sections: [
        {
          heading: "Overview",
          lines: [
            `Verification Status: ${VERIFICATION_LABELS_EN[record.verificationStatus] || record.verificationStatus} (Verified ${record.lastVerifiedAt || "2026-11-30"})`,
            record.titleEs || "",
          ].filter(Boolean),
        },
        ...(record.claims?.length
          ? [
              {
                heading: "Verified Claims",
                lines: record.claims.map((cl) => `${trEn(cl.labelAr, true) || cl.key}: ${trEn(cl.value, true)} [${VERIFICATION_LABELS_EN[cl.status] || cl.status}]`),
              },
            ]
          : []),
        ...(includeSources && record.officialUrl ? [{ heading: "Official Source", lines: [record.officialUrl] }] : []),
      ],
    };
  }

  if (record.type === "country" && m.country) {
    const c = m.country;
    return {
      title: `${c.nameAr} (${c.nameEs})`,
      subtitle: `الإقليم: ${c.regionGroup}`,
      officialUrl: record.officialUrl,
      sections: [
        {
          heading: "مسار التصديق المطلوب",
          lines: [
            c.legalizationLabel,
            ...c.legalizationSteps,
            "التصديق دائماً في بلد الإصدار وعلى الوثيقة الأصلية.",
          ],
        },
        {
          heading: "الترجمة الرسمية",
          lines: [
            c.translationRequired
              ? c.translationNote
              : "غير مطلوبة (الشهادة بالإسبانية أو لغة مقبولة).",
          ],
        },
        {
          heading: "الأوراق الأساسية للمعادلة",
          lines: [
            "جواز السفر ساري المفعول (Scan ملون للتقديم الإلكتروني بشهادة رقمية؛ أو صورة طبق الأصل Copia compulsada للتقديم الورقي)",
            "الشهادة الأصلية مصدقة حسب مسار الدولة",
            "كشوف الدرجات الأصلية لآخر 3 سنوات مصدقة بنفس المسار",
            "إيصال سداد رسم Modelo 790 - Código 079 (إلزامي للثانوية Bachillerato) + إيصال التقديم Volante للتسجيل المشروط بالمعاهد الخاصة",
            c.translationRequired
              ? "ترجمة رسمية محلفة إلى اللغة الإسبانية"
              : "لا تلزم ترجمة إضافية للشهادة",
          ],
        },
        ...(c.secondaryTable?.length
          ? [
              {
                heading: "المكافئ بالنظام الإسباني (LOE)",
                lines: c.secondaryTable.map((r) => `${r.foreign} — يعادل: ${r.spanish}`),
              },
            ]
          : []),
        ...(c.specialNotes?.length ? [{ heading: "تنبيهات خاصة بالدولة", lines: c.specialNotes }] : []),
        ...(includeSources
          ? [
              {
                heading: "المصدر الرسمي",
                lines: c.sources?.map((s) => `${s.title}: ${s.url}`) || [record.officialUrl],
              },
            ]
          : []),
      ],
    };
  }

  if (record.type === "degree" && m.degree) {
    const d = m.degree;
    return {
      title: `${d.titleAr} (${d.titleEs})`,
      subtitle: `المستوى: ${d.level} | التخصص: ${d.branch}`,
      officialUrl: d.sourceUrl,
      sections: [
        {
          heading: "التصنيف المهني واللغة",
          lines: [
            d.isRegulated ? `تخصص منظم: ${d.regulatedProfession}` : "تخصص غير منظم حكومياً",
            d.anecaNote,
            `اللغة المطلوبة: ${d.languageReq}`,
          ],
        },
        { heading: "مسارات التقديم", lines: d.tracks },
        { heading: "الأوراق المطلوبة", lines: d.requiredDocs },
        ...(includeInstitutions
          ? [
              {
                heading: "الجامعات المتاحة",
                lines: [
                  `الحكومية (${m.pubUnis?.length || 0}): ${(m.pubUnis || []).slice(0, 12).map((u) => u.acronym).join("، ")}`,
                  `الخاصة (${m.privUnis?.length || 0}): ${(m.privUnis || []).slice(0, 12).map((u) => u.acronym).join("، ")}`,
                ],
              },
            ]
          : []),
        ...(includeSources ? [{ heading: "المصدر الرسمي", lines: [d.sourceUrl] }] : []),
      ],
    };
  }

  if ((record.type === "public_university" || record.type === "private_university") && m.university) {
    const u = m.university;
    const cal = m.calendar || (u.regionId ? REGIONAL_ADMISSION_CALENDARS_2026[u.regionId] : null);
    return {
      title: `${u.nameAr} (${u.acronym})`,
      subtitle: `الاسم الإسباني: ${u.nameEs} | المدينة: ${u.city} (${u.regionEs})`,
      officialUrl: u.url,
      sections: [
        {
          heading: "المعلومات الأساسية واللغة",
          lines: [
            m.isPublic ? "جامعة حكومية إسبانية معتمدة" : `جامعة خاصة (${u.modality})`,
            `سياسة اللغة: ${u.languagePolicy}`,
            ...(u.admissionReq ? [`متطلبات القبول: ${u.admissionReq}`] : []),
            ...(u.tuitionRange
              ? [`الرسوم التقديرية: ${u.tuitionRange}${u.tuitionVerifiedNote ? ` (${u.tuitionVerifiedNote})` : ""}`]
              : []),
          ],
        },
        ...(cal
          ? [
              {
                heading: `تقويم القبول (${cal.portalName})`,
                lines: [
                  cal.nextCycleNote,
                  `دورة 2026-2027 (مرجع تاريخي): العادية ${cal.ordinaria} | الاستثنائية ${cal.extraordinaria}`,
                  `الرسوم الحكومية التقديرية: ${cal.gradoTuitionNote}`,
                ],
              },
            ]
          : [
              {
                heading: "مواعيد القبول",
                lines: [u.admissionCycle || "حسب إعلان بوابة القبول الخاصة بالجامعة"],
              },
            ]),
        ...(includeSources
          ? [{ heading: "الروابط الرسمية", lines: [u.url, "https://www.educacion.gob.es/ruct/home"] }]
          : []),
      ],
    };
  }

  if (record.type === "fp_program" && m.cycle) {
    const c = m.cycle;
    const providers = c.privateProviderIds
      .map((id) => FP_PRIVATE_CENTERS.find((p) => p.id === id)?.nameEs)
      .filter(Boolean);
    return {
      title: `${c.titleAr} (${c.titleEs})`,
      subtitle: `الدرجة: ${c.level} | المجال: ${c.familiaEs}`,
      officialUrl: c.sourceUrl,
      sections: [
        {
          heading: "التصنيف واللغة والإقامة",
          lines: [
            c.isRegulated ? "تخصص مهني منظم" : "تخصص مهني غير منظم",
            c.regulatedNote,
            `اللغة: ${c.languageReq}`,
            `الإقامة و Arraigo (RD 1155/2024): ${c.arraigoCompatible}`,
          ],
        },
        { heading: "شروط ومسارات القبول", lines: c.tracks },
        { heading: "الأوراق المطلوبة", lines: c.requiredDocs },
        {
          heading: "أماكن التوفر",
          lines: [
            `الأقاليم الحكومية (${c.publicRegions.length}): ${c.publicRegions
              .map((r) => FP_REGIONAL_CALENDARS_2026[r]?.regionAr || r)
              .join("، ")}`,
            `الشبكات الخاصة (${providers.length}): ${providers.join("، ")}`,
          ],
        },
        ...(includeSources ? [{ heading: "المصدر الرسمي", lines: [c.sourceUrl] }] : []),
      ],
    };
  }

  if (record.type === "public_fp_portal" && m.portal) {
    const p = m.portal;
    const cal = m.calendar || FP_REGIONAL_CALENDARS_2026[p.regionId];
    return {
      title: p.nameAr,
      subtitle: `الإقليم: ${p.nameEs} | المدن: ${p.cities}`,
      officialUrl: p.url,
      sections: [
        {
          heading: "تفاصيل القبول الحكومي",
          lines: [
            `نظام القبول: ${p.admissionModel}`,
            `اللغة: ${p.languageReq}`,
            `الرسوم: ${p.tuition}`,
          ],
        },
        ...(cal
          ? [
              {
                heading: "المواعيد الإقليمية",
                lines: [
                  cal.nextCycleNote,
                  `دورة 2026-2027 (مرجع تاريخي): Básico ${cal.basico} | Medio ${cal.medio} | Superior ${cal.superior}`,
                ],
              },
            ]
          : []),
        ...(includeSources ? [{ heading: "الروابط الرسمية", lines: [p.url] }] : []),
      ],
    };
  }

  if (record.type === "private_fp" && m.provider) {
    const p = m.provider;
    return {
      title: p.nameAr,
      subtitle: `المؤسسة: ${p.nameEs} | النمط: ${p.modality}`,
      officialUrl: p.url,
      sections: [
        {
          heading: "الاعتماد وشروط التأشيرة (RD 1155/2024)",
          lines: [
            p.officialStatus,
            `الأهلية للإقامة والتأشيرة: ${p.visaCompatible}`,
            `دورة القبول: ${p.admissionCycle}`,
            `اللغة: ${p.languageReq}`,
            `الرسوم التقديرية: ${p.tuitionRange}`,
            `المدن: ${p.cities}`,
          ],
        },
        ...(includeSources
          ? [{ heading: "المصادر الرسمية", lines: [p.url, "https://www.educacion.gob.es/centros/"] }]
          : []),
      ],
    };
  }

  if (record.type === "fp_campus" && m.campus) {
    const c = m.campus;
    return {
      title: c.campusNameAr,
      subtitle: `${c.campusNameEs} | المزود: ${c.providerNameEs} | النمط: ${c.modality}`,
      officialUrl: record.officialUrl,
      sections: [
        {
          heading: "التحقق على مستوى الفرع والمركز (RCD)",
          lines: [
            `المركز الرسمي: ${c.officialCentreName}`,
            `الرمز في RCD: ${c.rcdCode || "غير مثبت محلياً — يتطلب الفحص المباشر في RCD عند التعاقد"}`,
            `المدينة والإقليم: ${c.city} — ${c.regionEs}`,
            `نسبة الحضور: ${c.attendanceRatio}`,
            `الأهلية لإقامة الدراسة (RD 1155/2024): ${c.visaNote}`,
          ],
        },
        ...(includeSources
          ? [{ heading: "المصادر الرسمية", lines: (c.sources || []).map((s) => `${s.title}: ${s.url}`) }]
          : []),
      ],
    };
  }

  if (record.type === "procedure") {
    if (m.kind === "rd1074") {
      const d = m.data;
      return {
        title: d.title,
        subtitle: `المرجع: ${d.boeId} | يدخل حيز التنفيذ: ${d.inForceFrom}`,
        officialUrl: d.sourceUrl,
        sections: [
          { heading: "النقاط الجوهرية والنظام الانتقالي", lines: [d.onrNaric, d.transitionalNote, ...d.keyChanges] },
          { heading: "الأوراق المطلوبة", lines: d.requiredDocuments },
          ...(includeSources ? [{ heading: "المصدر الرسمي BOE", lines: [d.sourceUrl] }] : []),
        ],
      };
    }
    if (m.kind === "rd889" || m.kind === "convalidacion") {
      const d = GENERAL_EQUIVALENCY_RULES.universityRD889_2022;
      return {
        title: record.titleAr,
        subtitle: `الإطار القانوني: ${record.titleEs}`,
        officialUrl: d.sourceUrl,
        sections: [
          {
            heading: "الحالة القانونية والإجراءات",
            lines: [d.note, ...d.procedures.map((p) => `${p.type}: ${p.when} — ${p.result}`)],
          },
          { heading: "الأوراق المطلوبة", lines: d.requiredDocuments },
          ...(includeSources ? [{ heading: "المصدر الرسمي BOE", lines: [d.sourceUrl] }] : []),
        ],
      };
    }
    if (m.kind === "fp_system") {
      const f = m.data;
      return {
        title: record.titleAr,
        subtitle: `المرجع: ${f.lawRef}`,
        officialUrl: record.officialUrl,
        sections: [
          { heading: "درجات التكوين المهني A–E", lines: f.grades.map((g) => `${g.grade} (${g.titleEs}): ${g.titleAr} — ${g.scaleNote}`) },
          { heading: f.immigrationNoteRD1155_2024.title, lines: f.immigrationNoteRD1155_2024.rules },
        ],
      };
    }
    return {
      title: record.titleAr,
      subtitle: record.titleEs,
      officialUrl: record.officialUrl,
      sections: [
        { heading: "القواعد المعتمدة", lines: GENERAL_EQUIVALENCY_RULES.pdfGeneralNotes },
        { heading: "أنواع الوثائق والمسارات", lines: GENERAL_EQUIVALENCY_RULES.legalizationDocumentTypes.map((d) => `${d.docType}: ${d.rule}`) },
        ...(includeSources && record.officialUrl ? [{ heading: "المصادر الرسمية", lines: [record.officialUrl] }] : []),
      ],
    };
  }

  if (record.type === "admission_calendar" && m.calendar) {
    const cal = m.calendar;
    const isUniv = m.kind === "university";
    return {
      title: record.titleAr,
      subtitle: `الإقليم: ${isUniv ? cal.nameEs : cal.regionEs}`,
      officialUrl: cal.portalUrl,
      sections: [
        {
          heading: "حالة القبول لدورة 2027–2028",
          lines: [cal.nextCycleNote],
        },
        {
          heading: "مرجع الدورة السابقة (2026–2027)",
          lines: isUniv
            ? [
                `العادية: ${cal.ordinaria}`,
                `الاستثنائية: ${cal.extraordinaria}`,
                `الرسوم التقديرية: ${cal.gradoTuitionNote}`,
              ]
            : [
                `Grado Medio: ${cal.medio}`,
                `Grado Superior: ${cal.superior}`,
                `التعليم عن بُعد (A Distancia): ${cal.distancia}`,
                cal.publicFeeNote,
              ],
        },
        ...(includeSources && cal.portalUrl ? [{ heading: "البوابة الرسمية", lines: [cal.portalUrl] }] : []),
      ],
    };
  }

  return {
    title: record.titleAr,
    subtitle: `${record.titleEs ? `التسمية: ${record.titleEs}` : ""}${record.location ? ` | ${record.location}` : ""}`.trim(),
    officialUrl: record.officialUrl,
    sections: [
      { heading: "الملخص", lines: [record.description] },
      ...(includeSources && record.officialUrl ? [{ heading: "المصدر الرسمي", lines: [record.officialUrl] }] : []),
    ],
  };
}

export function formatRecordSummaryText(record, lang = "ar") {
  const brief = buildRecordBrief(record, { includeSources: false, includeInstitutions: false, lang });
  return formatClipboardMessage({ ...brief, lang });
}

const REPORT_COPY = {
  ar: {
    clientTitle: "تقرير استشارة الدراسة والمعادلات في إسبانيا",
    internalTitle: "التقرير البحثي الداخلي للفريق — CrossWorld Data Center",
    profileHeading: "ملف المتقدم وهدف البحث",
    applicantLabel: "بيانات المتقدم",
    countryLabel: "دولة المؤهل",
    qualificationLabel: "المؤهل الحالي",
    objectiveLabel: "الهدف البحثي",
    internalHeading: "ملاحظات البحث الداخلية وتقييم المخاطر (سري للفريق)",
    riskHeading: "تحقق المصادر والنقاط قيد المراجعة",
    sourcesHeading: "المصادر الرسمية المعتمدة",
    disclaimerHeading: "إخلاء مسؤولية وإرشاد رسمي",
    disclaimerLines: [
      "يمثل هذا التقرير خلاصة معلومات بحثية مستندة إلى مصادر رسمية وقت إعداده، ولا يُعد قبولاً جامعياً مضموناً أو استشارة قانونية ملزمة.",
      "المواعيد غير المنشورة للعام الدراسي القادم تخضع للإعلانات الرسمية في الجرائد الإقليمية ووزارات التعليم الإسبانية.",
    ],
    verificationPrefix: "حالة التحقق",
    lastVerifiedPrefix: "آخر تحقق",
    unverifiedWarning: "تنبيه دقة: توجد بنود جزئية أو تقديرية أو بانتظار النشر الرسمي في هذا السجل.",
  },
  en: {
    clientTitle: "Spain Education & Recognition Advisory Report",
    internalTitle: "Internal Research Intelligence Brief — CrossWorld Team",
    profileHeading: "Applicant Profile & Research Scope",
    applicantLabel: "Applicant",
    countryLabel: "Country of Qualification",
    qualificationLabel: "Current Qualification",
    objectiveLabel: "Research Objective",
    internalHeading: "Confidential Team Notes & Risk Observations (Internal Only)",
    riskHeading: "Verification Status & Evidence Gaps",
    sourcesHeading: "Official Sources & References",
    disclaimerHeading: "Advisory Notice & Legal Disclaimer",
    disclaimerLines: [
      "This briefing summarizes verified institutional and regulatory facts as of the preparation date and does not guarantee admission, equivalency, or visa approval.",
      "Next-cycle deadlines marked Awaiting Official Publication remain subject to official regional and ministerial decrees.",
    ],
    verificationPrefix: "Verification",
    lastVerifiedPrefix: "Last Verified",
    unverifiedWarning: "Verification notice: This record contains partially verified, estimated, or awaiting-publication claims.",
  },
  es: {
    clientTitle: "Informe de Asesoría Académica y Homologación en España",
    internalTitle: "Informe Interno de Investigación — Equipo CrossWorld",
    profileHeading: "Perfil del Solicitante y Objetivo",
    applicantLabel: "Solicitante",
    countryLabel: "País de Expedición",
    qualificationLabel: "Titulación Actual",
    objectiveLabel: "Objetivo de Búsqueda",
    internalHeading: "Notas Internas y Evaluación de Riesgos (Uso Exclusivo del Equipo)",
    riskHeading: "Estado de Verificación y Brechas de Evidencia",
    sourcesHeading: "Fuentes Oficiales",
    disclaimerHeading: "Aviso Legal y Descargo de Responsabilidad",
    disclaimerLines: [
      "Este informe recoge información de fuentes oficiales vigentes en la fecha de emisión y no garantiza admisión académica, homologación ni visado.",
      "Los plazos marcados como Pendientes de Publicación Oficial están sujetos a resolución oficial de cada comunidad autónoma o ministerio.",
    ],
    verificationPrefix: "Verificación",
    lastVerifiedPrefix: "Última revisión",
    unverifiedWarning: "Aviso de verificación: este registro incluye datos estimados, parciales o pendientes de publicación.",
  },
};

/**
 * Builds structured multilingual Consultation Report payload (Client-Facing vs Internal).
 * Strictly strips confidential internal notes & risk commentary when mode === 'client'.
 */
export function buildConsultationReportPayload({
  records = [],
  mode = "client",
  language = "ar",
  applicantProfile = {},
  objective = "",
  recordNotes = {},
}) {
  const isInternal = mode === "internal";
  const lang = REPORT_COPY[language] ? language : "ar";
  const copy = REPORT_COPY[lang];
  const today = new Date().toISOString().split("T")[0];
  const sections = [];

  const profileLines = [];
  if (applicantProfile.name) profileLines.push(`${copy.applicantLabel}: ${applicantProfile.name}`);
  if (applicantProfile.country) profileLines.push(`${copy.countryLabel}: ${applicantProfile.country}`);
  if (applicantProfile.qualification) profileLines.push(`${copy.qualificationLabel}: ${applicantProfile.qualification}`);
  if (objective) profileLines.push(`${copy.objectiveLabel}: ${objective}`);
  if (profileLines.length > 0) {
    sections.push({ heading: copy.profileHeading, lines: profileLines });
  }

  const allSources = new Map();
  const internalRiskLines = [];

  records.forEach((r, idx) => {
    const brief = buildRecordBrief(r, { includeSources: true, includeInstitutions: true });
    const statusLabel =
      lang === "ar"
        ? VERIFICATION_LABELS_AR[r.verificationStatus] || r.verificationStatus
        : VERIFICATION_LABELS_EN[r.verificationStatus] || r.verificationStatus;

    sections.push({
      heading: `${idx + 1}. ${brief.title}`,
      lines: [
        brief.subtitle,
        `${copy.verificationPrefix}: ${statusLabel} (${copy.lastVerifiedPrefix}: ${r.lastVerifiedAt || today})`,
      ].filter(Boolean),
    });

    brief.sections.forEach((sec) => {
      // Skip duplicate source sections at the item level when consolidating
      if (!sec.heading.includes("المصدر") && !sec.heading.includes("المصادر") && !sec.heading.includes("الروابط")) {
        sections.push(sec);
      }
    });

    (r.sources || []).forEach((s) => {
      if (s?.url) allSources.set(s.url, `${s.title} (${s.publisher || ""}) — ${s.url}`);
    });
    if (r.officialUrl && !allSources.has(r.officialUrl)) {
      allSources.set(r.officialUrl, r.officialUrl);
    }

    if (isInternal) {
      const customNote = recordNotes[r.id];
      if (customNote) internalRiskLines.push(`[${r.titleAr}] ملاحظة الفريق: ${customNote}`);
      if (r.internalNotes) internalRiskLines.push(`[${r.titleAr}] تنبيه قاعدة البيانات: ${r.internalNotes}`);
      const weakClaims = (r.claims || []).filter((c) => c.status !== "verified");
      weakClaims.forEach((c) => {
        internalRiskLines.push(`[${r.titleAr}] ${c.labelAr} (${c.status}): ${c.value}`);
      });
    }
  });

  if (isInternal && internalRiskLines.length > 0) {
    sections.push({
      heading: copy.internalHeading,
      lines: internalRiskLines,
      isInternalBlock: true,
    });
  }

  if (allSources.size > 0) {
    sections.push({
      heading: copy.sourcesHeading,
      lines: Array.from(allSources.values()),
    });
  }

  sections.push({
    heading: copy.disclaimerHeading,
    lines: copy.disclaimerLines,
  });

  return {
    mode: isInternal ? "internal" : "client",
    language: lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    preparedAt: today,
    title: isInternal ? copy.internalTitle : copy.clientTitle,
    subtitle: `${records.length} ${lang === "ar" ? "سجلات مرجعية" : lang === "es" ? "registros" : "records"} · ${today}`,
    sections,
  };
}

// ─── Context Store ─────────────────────────────────────────────────────────────

const DataCenterStoreContext = createContext(null);

export function DataCenterStoreProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY_LANG);
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  // Load initial storage safely while detecting corruption without silently wiping keys
  const initialReads = useRef(null);
  if (!initialReads.current) {
    initialReads.current = {
      saved: safeReadJsonWithStatus(KEY_SAVED, []),
      recent: safeReadJsonWithStatus(KEY_RECENT, []),
      queries: safeReadJsonWithStatus(KEY_QUERIES, []),
      consultation: safeReadJsonWithStatus(KEY_CONSULTATION, []),
      collections: safeReadJsonWithStatus(KEY_COLLECTIONS, DEFAULT_COLLECTIONS),
      notes: safeReadJsonWithStatus(KEY_NOTES, {}),
      compare: safeReadJsonWithStatus(KEY_COMPARE, ["pub_uni_ucm", "pub_uni_ugr"]),
      reportMeta: safeReadJsonWithStatus(KEY_REPORT_META, {
        name: "",
        country: "",
        qualification: "",
        objective: "",
      }),
      pendingSync: safeReadJsonWithStatus(KEY_PENDING_SYNC, false),
    };
  }

  const hasInitialCorruption = Object.values(initialReads.current).some((r) => r.corrupted);
  const [savedIds, setSavedIds] = useState(() => initialReads.current.saved.value);
  const [recentIds, setRecentIds] = useState(() => initialReads.current.recent.value);
  const [recentQueries, setRecentQueries] = useState(() => initialReads.current.queries.value);
  const [consultationIds, setConsultationIds] = useState(() => initialReads.current.consultation.value);
  const [collections, setCollections] = useState(() => initialReads.current.collections.value);
  const [recordNotes, setRecordNotes] = useState(() => initialReads.current.notes.value);
  const [compareIds, setCompareIds] = useState(() => initialReads.current.compare.value);
  const [reportMeta, setReportMeta] = useState(() => initialReads.current.reportMeta.value);
  const [syncState, setSyncState] = useState(() => ({
    hasJwt: Boolean(getActiveAuthToken()),
    status: getActiveAuthToken()
      ? typeof navigator !== "undefined" && !navigator.onLine
        ? "offline"
        : "syncing"
      : "local_only",
    lastSyncedAt: null,
    httpStatus: null,
    pendingChanges: Boolean(initialReads.current.pendingSync.value),
    storageOk: !hasInitialCorruption,
    storageError: hasInitialCorruption ? "corrupted_json" : null,
  }));

  const hydratedRef = useRef(!getActiveAuthToken());
  const isApplyingRemoteRef = useRef(false);
  const remoteAppliedHashRef = useRef("");
  const dirtyBeforeHydrationRef = useRef(Boolean(initialReads.current.pendingSync.value));
  const pendingSyncRef = useRef(Boolean(initialReads.current.pendingSync.value));
  const hasMountedRef = useRef(false);
  const lastSyncedHashRef = useRef("");
  const serverVersionRef = useRef(null);
  const retryCountRef = useRef(0);
  const syncTimerRef = useRef(null);
  const retryTimerRef = useRef(null);
  const putAbortRef = useRef(null);
  const storageToastShownRef = useRef(false);

  const latestWorkspaceRef = useRef({ savedIds, collections, recordNotes });
  latestWorkspaceRef.current = { savedIds, collections, recordNotes };

  const persistLocal = useCallback((key, value, skipIfCorrupted = false) => {
    const res = safeWriteJson(key, value);
    if (!res.ok) {
      setSyncState((prev) => ({
        ...prev,
        storageOk: false,
        storageError: res.reason,
      }));
      if (!storageToastShownRef.current && !skipIfCorrupted) {
        storageToastShownRef.current = true;
        toast.error(
          lang === "en"
            ? "Browser local storage is full or disabled. Changes remain in memory only."
            : "تعذر الحفظ في ذاكرة المتصفح (مساحة ممتلئة أو وضع التصفح الخاص) — التعديلات محفوظة مؤقتاً فقط."
        );
      }
    }
    return res;
  }, [lang]);

  const markPendingSync = useCallback((pending) => {
    pendingSyncRef.current = pending;
    safeWriteJson(KEY_PENDING_SYNC, pending);
    setSyncState((prev) =>
      prev.pendingChanges === pending ? prev : { ...prev, pendingChanges: pending }
    );
  }, []);

  // Persist local state changes safely (skip initial mount write so corrupted raw values are never blindly clobbered)
  const mountedEffectsRef = useRef(false);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    if (!initialReads.current.saved.corrupted || savedIds.length > 0) {
      persistLocal(KEY_SAVED, savedIds);
    }
  }, [savedIds, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_LANG, lang);
  }, [lang, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_RECENT, recentIds);
  }, [recentIds, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_QUERIES, recentQueries);
  }, [recentQueries, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_CONSULTATION, consultationIds);
  }, [consultationIds, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_COLLECTIONS, collections);
  }, [collections, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_NOTES, recordNotes);
  }, [recordNotes, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_COMPARE, compareIds);
  }, [compareIds, persistLocal]);
  useEffect(() => {
    if (!mountedEffectsRef.current) return;
    persistLocal(KEY_REPORT_META, reportMeta);
  }, [reportMeta, persistLocal]);
  useEffect(() => {
    mountedEffectsRef.current = true;
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === "ar" ? "en" : "ar"));
  }, []);

  const performServerPullRef = useRef(null);

  const flushPutWorkspace = useCallback(async (force = false) => {
    const token = getActiveAuthToken();
    if (!token) {
      hydratedRef.current = true;
      setSyncState((s) => ({ ...s, hasJwt: false, status: "local_only" }));
      return;
    }
    if (!hydratedRef.current && !force) return;

    const payload = latestWorkspaceRef.current;
    const digest = computeWorkspaceDigest(payload);
    if (!force && digest && digest === lastSyncedHashRef.current && !pendingSyncRef.current) {
      setSyncState((s) => ({
        ...s,
        hasJwt: true,
        status: "synced",
        pendingChanges: false,
      }));
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      markPendingSync(true);
      setSyncState((s) => ({
        ...s,
        hasJwt: true,
        status: "offline",
        pendingChanges: true,
      }));
      return;
    }

    if (putAbortRef.current) {
      putAbortRef.current.abort();
    }
    const controller = new AbortController();
    putAbortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      setSyncState((s) => ({ ...s, hasJwt: true, status: "syncing" }));
      const res = await fetch(`${getBackendBaseUrl()}/v1/datacenter/workspace`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...payload,
          ...(serverVersionRef.current !== null ? { expectedVersion: serverVersionRef.current } : {}),
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const resData = await res.json().catch(() => ({}));
        if (typeof resData.version === "number") {
          serverVersionRef.current = resData.version;
        }
        lastSyncedHashRef.current = digest;
        retryCountRef.current = 0;
        clearTimeout(retryTimerRef.current);
        markPendingSync(false);
        setSyncState((s) => ({
          ...s,
          hasJwt: true,
          status: "synced",
          httpStatus: res.status,
          pendingChanges: false,
          lastSyncedAt: resData.updatedAt || new Date().toISOString(),
        }));
        return;
      }

      if (res.status === 401 || res.status === 403) {
        markPendingSync(true);
        setSyncState((s) => ({
          ...s,
          hasJwt: true,
          status: "auth_expired",
          httpStatus: res.status,
          pendingChanges: true,
        }));
        return;
      }

      if (res.status === 404) {
        setSyncState((s) => ({
          ...s,
          hasJwt: true,
          status: "local_only",
          httpStatus: 404,
          pendingChanges: false,
        }));
        return;
      }

      if (res.status === 409) {
        markPendingSync(true);
        setSyncState((s) => ({
          ...s,
          hasJwt: true,
          status: "conflict",
          httpStatus: 409,
          pendingChanges: true,
        }));
        // Re-pull remote state to merge cleanly
        if (performServerPullRef.current) {
          performServerPullRef.current();
        }
        return;
      }

      // 429 or 5xx: preserve pending flag & schedule bounded exponential backoff
      markPendingSync(true);
      const nextStatus = res.status === 429 ? "rate_limited" : "error";
      setSyncState((s) => ({
        ...s,
        hasJwt: true,
        status: nextStatus,
        httpStatus: res.status,
        pendingChanges: true,
      }));
      if (retryCountRef.current < 4) {
        const delayMs = Math.min(30000, 1500 * 2 ** retryCountRef.current);
        retryCountRef.current += 1;
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
          flushPutWorkspace(true);
        }, delayMs);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      // Ignore intentional aborts caused by a newer local write replacing this request
      if (err?.name === "AbortError" && putAbortRef.current !== controller) {
        return;
      }
      markPendingSync(true);
      const isOff = typeof navigator !== "undefined" && !navigator.onLine;
      setSyncState((s) => ({
        ...s,
        hasJwt: true,
        status: isOff ? "offline" : "error",
        httpStatus: null,
        pendingChanges: true,
      }));
      if (!isOff && retryCountRef.current < 4) {
        const delayMs = Math.min(30000, 2000 * 2 ** retryCountRef.current);
        retryCountRef.current += 1;
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
          flushPutWorkspace(true);
        }, delayMs);
      }
    }
  }, [markPendingSync]);

  // Initial & recoverable server workspace GET hydration (prevents race condition before enabling PUT writes)
  useEffect(() => {
    let active = true;
    let pullRetries = 0;
    let pullRetryTimer = null;

    const pullWorkspace = async () => {
      const token = getActiveAuthToken();
      if (!token) {
        hydratedRef.current = true;
        if (active) setSyncState((s) => ({ ...s, hasJwt: false, status: "local_only" }));
        return;
      }

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        if (active) {
          setSyncState((s) => ({
            ...s,
            hasJwt: true,
            status: "offline",
            pendingChanges: pendingSyncRef.current || dirtyBeforeHydrationRef.current,
          }));
        }
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        if (active) setSyncState((s) => ({ ...s, hasJwt: true, status: "syncing" }));
        const res = await fetch(`${getBackendBaseUrl()}/v1/datacenter/workspace`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!active) return;

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            hydratedRef.current = false;
            setSyncState((s) => ({
              ...s,
              hasJwt: true,
              status: "auth_expired",
              httpStatus: res.status,
            }));
            return;
          }
          if (res.status === 404) {
            hydratedRef.current = true;
            setSyncState((s) => ({
              ...s,
              hasJwt: true,
              status: "local_only",
              httpStatus: 404,
            }));
            return;
          }
          setSyncState((s) => ({
            ...s,
            hasJwt: true,
            status: res.status === 429 ? "rate_limited" : "error",
            httpStatus: res.status,
          }));
          if (pullRetries < 4) {
            const delay = Math.min(30000, 1500 * 2 ** pullRetries);
            pullRetries += 1;
            pullRetryTimer = setTimeout(pullWorkspace, delay);
          }
          return;
        }

        const data = await res.json();
        if (!active || !data || typeof data !== "object") return;
        if (typeof data.version === "number") {
          serverVersionRef.current = data.version;
        }

        const hasSavedProp = Object.prototype.hasOwnProperty.call(data, "savedIds") && Array.isArray(data.savedIds);
        const hasColsProp = Object.prototype.hasOwnProperty.call(data, "collections") && Array.isArray(data.collections);
        const hasNotesProp =
          Object.prototype.hasOwnProperty.call(data, "recordNotes") &&
          data.recordNotes !== null &&
          typeof data.recordNotes === "object" &&
          !Array.isArray(data.recordNotes);

        const local = latestWorkspaceRef.current;
        const serverIsVirginEmpty =
          !data.updatedAt &&
          (!hasSavedProp || data.savedIds.length === 0) &&
          (!hasColsProp || data.collections.length === 0) &&
          (!hasNotesProp || Object.keys(data.recordNotes).length === 0);

        const hadLocalPending = pendingSyncRef.current || dirtyBeforeHydrationRef.current;
        const hadExistingLocalData =
          local.savedIds.length > 0 ||
          Object.keys(local.recordNotes || {}).length > 0;

        if (serverIsVirginEmpty && (hadLocalPending || hadExistingLocalData)) {
          // Server has never been initialized; bootstrap it cleanly with existing local data
          hydratedRef.current = true;
          dirtyBeforeHydrationRef.current = false;
          flushPutWorkspace(true);
          return;
        }

        isApplyingRemoteRef.current = true;
        let nextSaved = hasSavedProp ? data.savedIds : local.savedIds;
        let nextCollections = hasColsProp ? data.collections : local.collections;
        let nextNotes = hasNotesProp ? data.recordNotes : local.recordNotes;

        if (hadLocalPending) {
          // Deterministic conflict-safe merge preserving offline/concurrent edits on both sides
          nextSaved = mergeSavedIds(local.savedIds, hasSavedProp ? data.savedIds : []);
          nextCollections = mergeCollections(
            local.collections,
            hasColsProp ? data.collections : []
          );
          nextNotes = {
            ...(hasNotesProp ? data.recordNotes : {}),
            ...(local.recordNotes || {}),
          };
        }

        const mergedDigest = computeWorkspaceDigest({
          savedIds: nextSaved,
          collections: nextCollections,
          recordNotes: nextNotes,
        });
        remoteAppliedHashRef.current = mergedDigest;
        latestWorkspaceRef.current = {
          savedIds: nextSaved,
          collections: nextCollections,
          recordNotes: nextNotes,
        };
        setSavedIds(nextSaved);
        setCollections(nextCollections);
        setRecordNotes(nextNotes);
        hydratedRef.current = true;
        dirtyBeforeHydrationRef.current = false;

        if (hadLocalPending) {
          flushPutWorkspace(true);
        } else {
          lastSyncedHashRef.current = mergedDigest;
          markPendingSync(false);
          setSyncState((s) => ({
            ...s,
            hasJwt: true,
            status: "synced",
            httpStatus: 200,
            pendingChanges: false,
            lastSyncedAt: data.updatedAt || new Date().toISOString(),
          }));
        }
        queueMicrotask(() => {
          isApplyingRemoteRef.current = false;
        });
      } catch {
        clearTimeout(timeoutId);
        if (!active) return;
        const isOff = typeof navigator !== "undefined" && !navigator.onLine;
        setSyncState((s) => ({
          ...s,
          hasJwt: true,
          status: isOff ? "offline" : "error",
          pendingChanges: pendingSyncRef.current || dirtyBeforeHydrationRef.current,
        }));
        if (!isOff && pullRetries < 4) {
          const delay = Math.min(30000, 2000 * 2 ** pullRetries);
          pullRetries += 1;
          pullRetryTimer = setTimeout(pullWorkspace, delay);
        }
      }
    };

    performServerPullRef.current = pullWorkspace;
    pullWorkspace();

    const handleOnline = () => {
      retryCountRef.current = 0;
      if (!hydratedRef.current) {
        pullWorkspace();
      } else if (pendingSyncRef.current) {
        flushPutWorkspace(true);
      }
    };

    const handleOffline = () => {
      setSyncState((s) => ({ ...s, status: "offline" }));
    };

    const handleAuthCleared = () => {
      serverVersionRef.current = null;
      lastSyncedHashRef.current = "";
      hydratedRef.current = false;
      pendingSyncRef.current = false;
      dirtyBeforeHydrationRef.current = false;
      clearTimeout(syncTimerRef.current);
      clearTimeout(retryTimerRef.current);
      try {
        [
          KEY_SAVED,
          KEY_RECENT,
          KEY_QUERIES,
          KEY_CONSULTATION,
          KEY_COLLECTIONS,
          KEY_NOTES,
          KEY_COMPARE,
          KEY_REPORT_META,
          KEY_PENDING_SYNC,
          "crossworld_dc_eligibility_v1",
        ].forEach((k) => localStorage.removeItem(k));
      } catch {}
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("cw:auth-cleared", handleAuthCleared);

    return () => {
      active = false;
      clearTimeout(pullRetryTimer);
      clearTimeout(retryTimerRef.current);
      if (putAbortRef.current) putAbortRef.current.abort();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("cw:auth-cleared", handleAuthCleared);
    };
  }, [flushPutWorkspace, markPendingSync]);

  // Debounced server PUT ONLY after initial hydration succeeds (never overwrites server with pre-hydration state)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (isApplyingRemoteRef.current) return;

    const token = getActiveAuthToken();
    if (!token) return;

    if (!hydratedRef.current) {
      dirtyBeforeHydrationRef.current = true;
      markPendingSync(true);
      return;
    }

    const currentDigest = computeWorkspaceDigest({ savedIds, collections, recordNotes });
    if (currentDigest === lastSyncedHashRef.current) return;
    if (remoteAppliedHashRef.current && currentDigest === remoteAppliedHashRef.current) {
      remoteAppliedHashRef.current = "";
      return;
    }
    remoteAppliedHashRef.current = "";

    markPendingSync(true);
    clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      flushPutWorkspace(false);
    }, 900);

    return () => clearTimeout(syncTimerRef.current);
  }, [savedIds, collections, recordNotes, flushPutWorkspace, markPendingSync]);

  // Multi-tab synchronization via storage events without overwriting newer remote tab edits
  useEffect(() => {
    const onStorage = (e) => {
      if (!e.key || e.newValue === null) return;
      try {
        if (e.key === KEY_LANG) {
          setLang(e.newValue === "en" ? "en" : "ar");
          return;
        }
        const parsed = JSON.parse(e.newValue);
        if (
          e.key === KEY_SAVED ||
          e.key === KEY_COLLECTIONS ||
          e.key === KEY_NOTES
        ) {
          isApplyingRemoteRef.current = true;
          const nextState = { ...latestWorkspaceRef.current };
          if (e.key === KEY_SAVED && Array.isArray(parsed)) {
            nextState.savedIds = parsed;
            setSavedIds(parsed);
          }
          if (e.key === KEY_COLLECTIONS && Array.isArray(parsed)) {
            nextState.collections = parsed;
            setCollections(parsed);
          }
          if (e.key === KEY_NOTES && parsed && typeof parsed === "object") {
            nextState.recordNotes = parsed;
            setRecordNotes(parsed);
          }
          remoteAppliedHashRef.current = computeWorkspaceDigest(nextState);
          latestWorkspaceRef.current = nextState;
          queueMicrotask(() => {
            isApplyingRemoteRef.current = false;
          });
          return;
        }
        if (e.key === KEY_CONSULTATION && Array.isArray(parsed)) setConsultationIds(parsed);
        if (e.key === KEY_RECENT && Array.isArray(parsed)) setRecentIds(parsed);
        if (e.key === KEY_QUERIES && Array.isArray(parsed)) setRecentQueries(parsed);
        if (e.key === KEY_COMPARE && Array.isArray(parsed)) setCompareIds(parsed);
        if (e.key === KEY_REPORT_META && parsed && typeof parsed === "object") setReportMeta(parsed);
      } catch {
        // Ignore invalid cross-tab JSON
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleSave = useCallback((id) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [id, ...prev.slice(0, 49)];
      toast.success(exists ? "تمت إزالة السجل من المحفوظات" : "تم حفظ السجل في المحفوظات");
      return next;
    });
  }, []);

  const isSaved = useCallback((id) => savedIds.includes(id), [savedIds]);

  const trackView = useCallback((id) => {
    if (!id) return;
    setRecentIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
  }, []);

  const trackQuery = useCallback((q) => {
    const clean = (q || "").trim();
    if (clean.length < 2) return;
    setRecentQueries((prev) => [clean, ...prev.filter((x) => x !== clean)].slice(0, 8));
  }, []);

  const saveRecordNote = useCallback((id, noteText) => {
    setRecordNotes((prev) => {
      const next = { ...prev };
      const trimmed = String(noteText ?? "").trim();
      if (!trimmed) delete next[id];
      else next[id] = trimmed;
      return next;
    });
    toast.success("تم حفظ الملاحظة البحثية الداخلية");
  }, []);

  const getRecordNote = useCallback((id) => recordNotes[id] || "", [recordNotes]);

  const toggleCompare = useCallback((id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        toast.info("تمت إزالة السجل من جدول المقارنة");
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 4) {
        toast.warning("الحد الأقصى للمقارنة المتزامنة 4 سجلات");
        return [...prev.slice(1), id];
      }
      toast.success("تمت إضافة السجل لجدول المقارنة");
      return [...prev, id];
    });
  }, []);

  const isInComparison = useCallback((id) => compareIds.includes(id), [compareIds]);

  const createCollection = useCallback(({ name, description = "", tags = [], recordIds = [], internalNotes = "" }) => {
    const cleanName = String(name || "").trim();
    if (!cleanName) return null;
    const today = new Date().toISOString().split("T")[0];
    const col = {
      id: `col_${Date.now()}`,
      name: cleanName,
      description,
      tags,
      recordIds,
      internalNotes,
      createdAt: today,
      updatedAt: today,
    };
    setCollections((prev) => [col, ...prev]);
    toast.success(`تم إنشاء المجموعة: ${cleanName}`);
    return col;
  }, []);

  const updateCollection = useCallback((colId, patch) => {
    const today = new Date().toISOString().split("T")[0];
    setCollections((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, ...patch, updatedAt: today } : c))
    );
    toast.success("تم تحديث المجموعة");
  }, []);

  const deleteCollection = useCallback((colId) => {
    setCollections((prev) => prev.filter((c) => c.id !== colId));
    toast.success("تم حذف المجموعة");
  }, []);

  const toggleRecordInCollection = useCallback((colId, recordId) => {
    const today = new Date().toISOString().split("T")[0];
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== colId) return c;
        const exists = (c.recordIds || []).includes(recordId);
        const nextIds = exists ? c.recordIds.filter((x) => x !== recordId) : [recordId, ...(c.recordIds || [])];
        toast.success(exists ? "أُزيل السجل من المجموعة" : `أُضيف السجل إلى ${c.name}`);
        return { ...c, recordIds: nextIds, updatedAt: today };
      })
    );
  }, []);

  const addToConsultation = useCallback((id) => {
    setConsultationIds((prev) => {
      if (prev.includes(id)) {
        toast.info("السجل مضاف بالفعل إلى الاستشارة");
        return prev;
      }
      toast.success("تمت إضافة السجل إلى ملف الاستشارة");
      return [...prev, id];
    });
  }, []);

  const removeFromConsultation = useCallback((id) => {
    setConsultationIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const clearConsultation = useCallback(() => {
    setConsultationIds([]);
    toast.success("تم تفريغ الاستشارة الحالية");
  }, []);

  const isInConsultation = useCallback((id) => consultationIds.includes(id), [consultationIds]);

  const savedRecords = savedIds.map(findRecordById).filter(Boolean);
  const recentRecords = recentIds.map(findRecordById).filter(Boolean);
  const consultationRecords = consultationIds.map(findRecordById).filter(Boolean);
  const compareRecords = compareIds.map(findRecordById).filter(Boolean);

  const copyConsultationSummary = useCallback(() => {
    if (!consultationRecords.length) {
      toast.error(lang === "en" ? "Consultation list is empty" : "ملف الاستشارة فارغ");
      return;
    }
    if (lang === "en") {
      const header = "*Spain Study & Equivalency Consultation Summary*";
      const body = consultationRecords
        .map((r, i) => `*[${i + 1}]* ${formatRecordSummaryText(r, "en")}`)
        .join("\n\n────────────────────\n\n");
      navigator.clipboard?.writeText(`${header}\n\n${body}`);
      toast.success(`Copied ${consultationRecords.length} record summaries in English`);
      return;
    }
    const header = `${RLM}*ملخص استشارة الدراسة ومعادلة الشهادات في إسبانيا*`;
    const body = consultationRecords
      .map((r, i) => `${RLM}*[${i + 1}]* ${formatRecordSummaryText(r, "ar").replace(/^\u200F/, "")}`)
      .join(`\n\n${RLM}────────────────────\n\n`);
    navigator.clipboard?.writeText(`${header}\n\n${body}`);
    toast.success(`تم نسخ ملخص الاستشارة (${consultationRecords.length} عناصر) للعميل`);
  }, [consultationRecords, lang]);

  const exportConsultationBundlePdf = useCallback(
    async ({ mode = "client", language = lang, applicantProfile = reportMeta, objective = reportMeta?.objective || "" } = {}) => {
      if (!consultationRecords.length) {
        toast.error("ملف الاستشارة فارغ");
        return;
      }
      const payload = buildConsultationReportPayload({
        records: consultationRecords,
        mode,
        language,
        applicantProfile,
        objective,
        recordNotes,
      });
      await exportConsultationPdf({
        title: payload.title,
        subtitle: payload.subtitle,
        sections: payload.sections,
        dir: payload.dir,
        language: payload.language,
        mode: payload.mode,
        fileNamePrefix: `consultation-${payload.mode}-${payload.language}`,
      });
    },
    [consultationRecords, reportMeta, recordNotes, lang]
  );

  return React.createElement(
    DataCenterStoreContext.Provider,
    {
      value: {
        lang,
        isEn: lang === "en",
        setLang,
        toggleLang,
        savedIds,
        savedRecords,
        recentIds,
        recentRecords,
        recentQueries,
        consultationIds,
        consultationRecords,
        collections,
        recordNotes,
        compareIds,
        compareRecords,
        reportMeta,
        syncState,
        setReportMeta,
        toggleSave,
        isSaved,
        trackView,
        trackQuery,
        saveRecordNote,
        getRecordNote,
        toggleCompare,
        isInComparison,
        createCollection,
        updateCollection,
        deleteCollection,
        toggleRecordInCollection,
        addToConsultation,
        removeFromConsultation,
        clearConsultation,
        isInConsultation,
        copyConsultationSummary,
        exportConsultationBundlePdf,
      },
    },
    children
  );
}

export function useDataCenterStore() {
  const ctx = useContext(DataCenterStoreContext);
  if (!ctx) throw new Error("useDataCenterStore must be used inside DataCenterStoreProvider");
  return ctx;
}
