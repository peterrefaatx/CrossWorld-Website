import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { findRecordById } from "./searchIndex";
import { REGIONAL_ADMISSION_CALENDARS_2026 } from "@/data/datacenter/universitiesData";
import { FP_REGIONAL_CALENDARS_2026, FP_PRIVATE_CENTERS } from "@/data/datacenter/fpData";
import { GENERAL_EQUIVALENCY_RULES } from "@/data/datacenter/equivalencyCountries";
import { exportConsultationPdf } from "./exportConsultationPdf";

const KEY_SAVED = "cw_dc_saved_v1";
const KEY_RECENT = "cw_dc_recent_v1";
const KEY_QUERIES = "cw_dc_queries_v1";
const KEY_CONSULTATION = "cw_dc_consultation_v1";

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const RLM = "\u200F";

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
export function buildRecordBrief(record, { includeSources = true, includeInstitutions = includeSources } = {}) {
  if (!record) return { title: "", subtitle: "", sections: [], officialUrl: "" };
  const m = record.meta || {};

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
            "جواز السفر أو بطاقة الهوية سارية المفعول",
            "الشهادة الأصلية مصدقة حسب مسار الدولة",
            "كشوف الدرجات الأصلية لآخر 3 سنوات مصدقة بنفس المسار",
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

export function formatRecordSummaryText(record) {
  const brief = buildRecordBrief(record, { includeSources: false, includeInstitutions: false });
  return formatRtlClipboardMessage(brief);
}

// ─── Context Store ─────────────────────────────────────────────────────────────

const DataCenterStoreContext = createContext(null);

export function DataCenterStoreProvider({ children }) {
  const [savedIds, setSavedIds] = useState(() => safeReadJson(KEY_SAVED, []));
  const [recentIds, setRecentIds] = useState(() => safeReadJson(KEY_RECENT, []));
  const [recentQueries, setRecentQueries] = useState(() => safeReadJson(KEY_QUERIES, []));
  const [consultationIds, setConsultationIds] = useState(() => safeReadJson(KEY_CONSULTATION, []));

  useEffect(() => safeWriteJson(KEY_SAVED, savedIds), [savedIds]);
  useEffect(() => safeWriteJson(KEY_RECENT, recentIds), [recentIds]);
  useEffect(() => safeWriteJson(KEY_QUERIES, recentQueries), [recentQueries]);
  useEffect(() => safeWriteJson(KEY_CONSULTATION, consultationIds), [consultationIds]);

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

  const copyConsultationSummary = useCallback(() => {
    if (!consultationRecords.length) {
      toast.error("ملف الاستشارة فارغ");
      return;
    }
    const header = `${RLM}*ملخص استشارة الدراسة ومعادلة الشهادات في إسبانيا*`;
    const body = consultationRecords
      .map((r, i) => `${RLM}*[${i + 1}]* ${formatRecordSummaryText(r).replace(/^\u200F/, "")}`)
      .join(`\n\n${RLM}────────────────────\n\n`);
    navigator.clipboard?.writeText(`${header}\n\n${body}`);
    toast.success(`تم نسخ ملخص الاستشارة (${consultationRecords.length} عناصر) للعميل`);
  }, [consultationRecords]);

  const exportConsultationBundlePdf = useCallback(async () => {
    if (!consultationRecords.length) {
      toast.error("ملف الاستشارة فارغ");
      return;
    }
    const sections = consultationRecords.flatMap((r, i) => {
      const brief = buildRecordBrief(r);
      return [
        { heading: `${i + 1}. ${brief.title}`, lines: [brief.subtitle].filter(Boolean) },
        ...brief.sections,
      ];
    });
    await exportConsultationPdf({
      title: "ملخص استشارة الدراسة والمعادلات في إسبانيا",
      subtitle: `عدد العناصر المشمولة: ${consultationRecords.length} | CrossWorld Spain Data Center`,
      sections,
    });
  }, [consultationRecords]);

  return React.createElement(
    DataCenterStoreContext.Provider,
    {
      value: {
        savedIds,
        savedRecords,
        recentIds,
        recentRecords,
        recentQueries,
        consultationIds,
        consultationRecords,
        toggleSave,
        isSaved,
        trackView,
        trackQuery,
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
