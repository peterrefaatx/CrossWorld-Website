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

/**
 * Build a clean emoji-free Arabic + Spanish structured payload for copying or PDF export
 * from any universal search record.
 */
export function buildRecordBrief(record) {
  if (!record) return { title: "", subtitle: "", sections: [], officialUrl: "" };
  const m = record.meta || {};

  if (record.type === "country" && m.country) {
    const c = m.country;
    return {
      title: `${c.nameAr} (${c.nameEs})`,
      subtitle: `${c.regionGroup} | ${c.decreeRef}`,
      officialUrl: record.officialUrl,
      sections: [
        {
          heading: "مسار التصديق المطلوب",
          lines: [c.legalizationLabel, ...c.legalizationSteps, "التصديق دائماً في بلد الإصدار وعلى الوثيقة الأصلية."],
        },
        {
          heading: "الترجمة الرسمية",
          lines: [c.translationRequired ? c.translationNote : "غير مطلوبة (الشهادة بالإسبانية أو لغة مقبولة)"],
        },
        ...(c.secondaryTable?.length
          ? [{ heading: "المكافئ بالنظام الإسباني (LOE)", lines: c.secondaryTable.map((r) => `${r.foreign} -> ${r.spanish}`) }]
          : []),
        ...(c.specialNotes?.length ? [{ heading: "ملاحظات خاصة", lines: c.specialNotes }] : []),
        { heading: "المصدر الرسمي", lines: c.sources?.map((s) => `${s.title}: ${s.url}`) || [record.officialUrl] },
      ],
    };
  }

  if (record.type === "degree" && m.degree) {
    const d = m.degree;
    return {
      title: `${d.titleAr} (${d.titleEs})`,
      subtitle: `${d.level} | ${d.branch}`,
      officialUrl: d.sourceUrl,
      sections: [
        {
          heading: "التصنيف المهني واللغة",
          lines: [
            d.isRegulated ? `تخصص منظم: ${d.regulatedProfession}` : "تخصص غير منظم حكومياً",
            d.anecaNote,
            `اللغة: ${d.languageReq}`,
          ],
        },
        { heading: "مسارات التقديم", lines: d.tracks },
        { heading: "الأوراق المطلوبة", lines: d.requiredDocs },
        {
          heading: "الجامعات المتاحة",
          lines: [
            `الحكومية (${m.pubUnis?.length || 0}): ${(m.pubUnis || []).slice(0, 12).map((u) => u.acronym).join("، ")}`,
            `الخاصة (${m.privUnis?.length || 0}): ${(m.privUnis || []).slice(0, 12).map((u) => u.acronym).join("، ")}`,
          ],
        },
        { heading: "المصدر الرسمي", lines: [d.sourceUrl] },
      ],
    };
  }

  if ((record.type === "public_university" || record.type === "private_university") && m.university) {
    const u = m.university;
    const cal = m.calendar || (u.regionId ? REGIONAL_ADMISSION_CALENDARS_2026[u.regionId] : null);
    return {
      title: `${u.nameAr} (${u.acronym})`,
      subtitle: `${u.nameEs} | ${u.city} (${u.regionEs})`,
      officialUrl: u.url,
      sections: [
        {
          heading: "المعلومات الأساسية واللغة",
          lines: [
            m.isPublic ? "جامعة حكومية إسبانية مسجلة في RUCT" : `جامعة خاصة (${u.modality})`,
            `سياسة اللغة: ${u.languagePolicy}`,
            ...(u.admissionReq ? [`متطلبات القبول: ${u.admissionReq}`] : []),
            ...(u.tuitionRange ? [`الرسوم التقديرية: ${u.tuitionRange} (${u.tuitionVerifiedNote || ""})`] : []),
          ],
        },
        ...(cal
          ? [
              {
                heading: `تقويم القبول (${cal.portalName})`,
                lines: [
                  cal.nextCycleNote,
                  `دورة 2026-2027 (مرجع تاريخي): العادية ${cal.ordinaria} | الاستثنائية ${cal.extraordinaria}`,
                  `الرسوم الحكومية 2026: ${cal.gradoTuitionNote}`,
                ],
              },
            ]
          : [
              {
                heading: "مواعيد القبول",
                lines: [u.admissionCycle || "التحقق من بوابة الجامعة"],
              },
            ]),
        { heading: "الروابط الرسمية", lines: [u.url, "https://www.educacion.gob.es/ruct/home"] },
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
      subtitle: `${c.level} | ${c.familiaEs}`,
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
            `الأقاليم الحكومية (${c.publicRegions.length}): ${c.publicRegions.join("، ")}`,
            `شبكات التكوين الخاص (${providers.length}): ${providers.join("، ")}`,
          ],
        },
        { heading: "المصدر الرسمي", lines: [c.sourceUrl] },
      ],
    };
  }

  if (record.type === "public_fp_portal" && m.portal) {
    const p = m.portal;
    const cal = m.calendar || FP_REGIONAL_CALENDARS_2026[p.regionId];
    return {
      title: p.nameAr,
      subtitle: `${p.nameEs} | المدن: ${p.cities}`,
      officialUrl: p.url,
      sections: [
        {
          heading: "تفاصيل القبول الحكومي (بوابة إقليمية)",
          lines: [
            `نموذج القبول: ${p.admissionModel}`,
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
        { heading: "الروابط الرسمية", lines: [p.url] },
      ],
    };
  }

  if (record.type === "private_fp" && m.provider) {
    const p = m.provider;
    return {
      title: p.nameAr,
      subtitle: `${p.nameEs} | ${p.modality}`,
      officialUrl: p.url,
      sections: [
        {
          heading: "الاعتماد وشروط التأشيرة (RD 1155/2024)",
          lines: [
            p.officialStatus,
            `الأهلية للإقامة/التأشيرة: ${p.visaCompatible}`,
            `دورة القبول: ${p.admissionCycle}`,
            `اللغة: ${p.languageReq}`,
            `الرسوم التقديرية: ${p.tuitionRange}`,
            `المدن: ${p.cities}`,
          ],
        },
        { heading: "المصادر الرسمية", lines: [p.url, "https://www.educacion.gob.es/centros/"] },
      ],
    };
  }

  if (record.type === "procedure") {
    if (m.kind === "rd1074") {
      const d = m.data;
      return {
        title: d.title,
        subtitle: `BOE: ${d.boeId} | منشور ${d.boePublished} | يدخل حيز التنفيذ: ${d.inForceFrom}`,
        officialUrl: d.sourceUrl,
        sections: [
          { heading: "النقاط الجوهرية والنظام الانتقالي", lines: [d.onrNaric, d.transitionalNote, ...d.keyChanges] },
          { heading: "الأوراق المطلوبة", lines: d.requiredDocuments },
          { heading: "المصدر الرسمي BOE", lines: [d.sourceUrl] },
        ],
      };
    }
    if (m.kind === "rd889" || m.kind === "convalidacion") {
      const d = GENERAL_EQUIVALENCY_RULES.universityRD889_2022;
      return {
        title: record.titleAr,
        subtitle: `${record.titleEs} | ${d.boeId}`,
        officialUrl: d.sourceUrl,
        sections: [
          { heading: "الحالة القانونية والإجراءات", lines: [d.note, ...d.procedures.map((p) => `${p.type}: ${p.when} -> ${p.result}`)] },
          { heading: "الأوراق المطلوبة", lines: d.requiredDocuments },
          { heading: "المصدر الرسمي BOE", lines: [d.sourceUrl] },
        ],
      };
    }
    if (m.kind === "fp_system") {
      const f = m.data;
      return {
        title: record.titleAr,
        subtitle: f.lawRef,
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
        { heading: "المصادر الرسمية", lines: [record.officialUrl] },
      ],
    };
  }

  return {
    title: record.titleAr,
    subtitle: `${record.titleEs || ""} ${record.location ? `| ${record.location}` : ""}`,
    officialUrl: record.officialUrl,
    sections: [
      { heading: "الملخص", lines: [record.description] },
      ...(record.officialUrl ? [{ heading: "المصدر الرسمي", lines: [record.officialUrl] }] : []),
    ],
  };
}

export function formatRecordSummaryText(record) {
  const brief = buildRecordBrief(record);
  const parts = [
    `*${brief.title}*`,
    brief.subtitle,
    ...brief.sections.map((s) => `*${s.heading}:*\n${s.lines.map((l) => `- ${l}`).join("\n")}`),
  ].filter(Boolean);
  return parts.join("\n\n");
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
    const header = "ملخص استشارة الدراسة ومعادلة الشهادات في إسبانيا — CrossWorld Spain";
    const body = consultationRecords.map((r, i) => `${i + 1}) ${formatRecordSummaryText(r)}`).join("\n\n---\n\n");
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
