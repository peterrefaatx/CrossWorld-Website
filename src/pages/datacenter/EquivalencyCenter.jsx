import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Stamp,
  Languages,
  AlertTriangle,
  CheckCircle2,
  Copy,
  BookOpen,
  ExternalLink,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  User,
  Lock,
  Globe,
  FileDown,
  Bookmark,
  BookmarkCheck,
  PlusCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton } from "@/components/admin";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";
import {
  EQUIVALENCY_COUNTRIES,
  EQUIVALENCY_METADATA,
  GENERAL_EQUIVALENCY_RULES,
  USA_SUBJECT_EQUIVALENCIES,
} from "@/data/datacenter/equivalencyCountries";
import { normalizeText, findRecordById } from "./searchIndex";
import { exportConsultationPdf } from "./exportConsultationPdf";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { VerificationBadge } from "./RecordDetailPanel";
import { REGION_GROUP_EN_MAP, getCountryNameEn } from "./dcI18n";
import { trEn } from "./dcDataTranslations";

const QUICK_COUNTRIES = [
  "egipto",
  "arabia_saudita",
  "emiratos",
  "marruecos",
  "argelia",
  "bangladesh",
  "jordania",
  "estados_unidos",
];

const COUNTRY_SEARCH_ALIASES = {
  estados_unidos: ["usa", "u.s.a", "us", "america", "united states", "امريكا", "الولايات المتحدة"],
  reino_unido: ["uk", "britain", "great britain", "england", "بريطانيا", "انجلترا"],
  emiratos: ["uae", "dubai", "abu dhabi", "الامارات", "دبي"],
  arabia_saudita: ["ksa", "saudi", "السعودية"],
  holanda: ["netherlands", "holland", "هولندا"],
  egipto: ["egypt", "مصر"],
  marruecos: ["morocco", "المغرب"],
  argelia: ["algeria", "الجزائر"],
  jordania: ["jordan", "الاردن"],
  corea_sur: ["south korea", "korea", "كوريا"],
  turquia: ["turkey", "turkiye", "تركيا"],
};

function CollapsibleDetailSection({
  title,
  defaultOpen = true,
  isMobileView = false,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (!isMobileView) {
    return (
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">{title}</div>
        {children}
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-white dark:bg-[#282A2C] overflow-hidden border border-[#E8EAED] dark:border-[#3C4043]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-xs font-bold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>
      {open && <div className="px-3.5 pb-3.5 pt-0.5 space-y-2.5">{children}</div>}
    </div>
  );
}

export default function EquivalencyCenter() {
  const [searchParams] = useSearchParams();
  const {
    lang,
    isEn,
    isSaved,
    toggleSave,
    addToConsultation,
    isInConsultation,
  } = useDataCenterStore();
  const [mode, setMode] = useState("secondary");
  const [countryQuery, setCountryQuery] = useState("");
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [selectedCountryId, setSelectedCountryId] = useState(
    () => searchParams.get("country") || "egipto"
  );
  const [usTableOpen, setUsTableOpen] = useState(false);
  const [equivTableOpen, setEquivTableOpen] = useState(true);
  const [mobileCountryOpen, setMobileCountryOpen] = useState(false);
  const detailColRef = useRef(null);
  useBodyScrollLock(mobileCountryOpen && mode === "secondary", 1023);

  useEffect(() => {
    const c = searchParams.get("country");
    if (c && EQUIVALENCY_COUNTRIES.some((item) => item.id === c)) {
      setSelectedCountryId(c);
    }
  }, [searchParams]);

  useEffect(() => {
    setUsTableOpen(false);
    setEquivTableOpen(true);
  }, [selectedCountryId]);

  const filteredCountries = useMemo(() => {
    const q = normalizeText(countryQuery);
    if (!q) {
      if (showAllCountries) return EQUIVALENCY_COUNTRIES;
      const prioritySet = new Set([selectedCountryId, ...QUICK_COUNTRIES]);
      return EQUIVALENCY_COUNTRIES.filter((c) => prioritySet.has(c.id));
    }
    return EQUIVALENCY_COUNTRIES.filter((c) => {
      const nameEn = getCountryNameEn(c);
      const regEn = REGION_GROUP_EN_MAP[c.regionGroup] || "";
      const aliases = COUNTRY_SEARCH_ALIASES[c.id] || [];
      return (
        normalizeText(c.nameAr).includes(q) ||
        normalizeText(c.nameEs).includes(q) ||
        normalizeText(nameEn).includes(q) ||
        normalizeText(c.regionGroup).includes(q) ||
        normalizeText(regEn).includes(q) ||
        aliases.some((a) => normalizeText(a).includes(q))
      );
    });
  }, [countryQuery, showAllCountries, selectedCountryId]);

  const selectedCountry = useMemo(
    () =>
      EQUIVALENCY_COUNTRIES.find((c) => c.id === selectedCountryId) ||
      EQUIVALENCY_COUNTRIES[0],
    [selectedCountryId]
  );

  const selectedRecordId = `country_${selectedCountry.id}`;
  const inConsultation = isInConsultation(selectedRecordId);
  const saved = isSaved(selectedRecordId);

  const handleSelectCountry = (id) => {
    setSelectedCountryId(id);
    if (window.innerWidth < 1024) {
      setMobileCountryOpen(true);
    } else if (detailColRef.current && detailColRef.current.getBoundingClientRect().top < 72) {
      detailColRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const copyCountryChecklist = () => {
    const c = selectedCountry;
    const countryName = isEn ? getCountryNameEn(c) : c.nameAr;
    const regName = isEn ? REGION_GROUP_EN_MAP[c.regionGroup] || c.regionGroup : c.regionGroup;
    const text = formatClipboardMessage({
      lang,
      title: isEn
        ? `Equivalency & Legalization Requirements — ${countryName} (${c.nameEs})`
        : `متطلبات المعادلة والتصديق — ${c.nameAr} (${c.nameEs})`,
      subtitle: isEn ? `Region: ${regName}` : `الإقليم: ${c.regionGroup}`,
      sections: [
        {
          heading: isEn ? "Required Legalization Track" : "مسار التصديق المطلوب",
          lines: [
            isEn ? trEn(c.legalizationLabel, true) : c.legalizationLabel,
            ...c.legalizationSteps.map((s) => trEn(s, isEn)),
            isEn
              ? "Legalization is completed in the issuing country on the original document."
              : "التصديق دائماً في بلد الإصدار وعلى الوثيقة الأصلية.",
          ],
        },
        {
          heading: isEn ? "Official Translation" : "الترجمة الرسمية",
          lines: [
            c.translationRequired
              ? trEn(c.translationNote, isEn)
              : isEn
              ? "Not required (Document issued in Spanish or accepted language)."
              : "غير مطلوبة (الشهادة بالإسبانية أو لغة مقبولة).",
          ],
        },
        {
          heading: isEn ? "Reference Documentation" : "الوثائق المرجعية",
          lines: isEn
            ? [
                "Valid Passport or National ID (general requirement)",
                "Legalized original diploma & transcripts via the country route above",
                c.translationRequired
                  ? "Sworn translation into Spanish (Traductor Jurado)"
                  : "No additional Spanish translation needed for the diploma",
              ]
            : [
                "جواز السفر أو بطاقة الهوية سارية المفعول (متطلب عام)",
                "الشهادة الأصلية وكشوف الدرجات مصدقة حسب مسار الدولة أعلاه",
                c.translationRequired ? "ترجمة رسمية محلفة إلى اللغة الإسبانية" : "لا تلزم ترجمة إضافية للشهادة",
              ],
        },
        ...(c.secondaryTable?.length
          ? [
              {
                heading: isEn ? "Spanish System Equivalents (LOE)" : "المكافئ بالنظام الإسباني (LOE)",
                lines: c.secondaryTable.map((row) =>
                  isEn
                    ? `${trEn(row.foreign, true)} — Equivalent: ${row.spanish}`
                    : `${row.foreign} — يعادل: ${row.spanish}`
                ),
              },
            ]
          : []),
        ...(c.specialNotes?.length
          ? [
              {
                heading: isEn ? "Country-Specific Notes" : "ملاحظات خاصة بالدولة",
                lines: c.specialNotes.map((n) => trEn(n, isEn)),
              },
            ]
          : []),
      ],
    });

    navigator.clipboard?.writeText(text);
    toast.success(
      isEn
        ? `${countryName} requirements copied for client`
        : `تم نسخ متطلبات ${c.nameAr} جاهزة للعميل`
    );
  };

  const handleExportCountryPdf = () => {
    const countryName = isEn ? getCountryNameEn(selectedCountry) : selectedCountry.nameAr;
    exportConsultationPdf({
      lang,
      title: isEn
        ? `Equivalency Requirements — ${countryName} (${selectedCountry.nameEs})`
        : `متطلبات المعادلة والتصديق — ${selectedCountry.nameAr} (${selectedCountry.nameEs})`,
      subtitle: trEn(selectedCountry.legalizationLabel, isEn),
      fileNamePrefix: `equivalency_${selectedCountry.id}`,
      sections: [
        {
          heading: isEn ? "Legalization Route & Procedure" : "مسار التصديق والإجراء",
          lines: [
            ...selectedCountry.legalizationSteps.map((s) => trEn(s, isEn)),
            selectedCountry.translationRequired
              ? trEn(selectedCountry.translationNote, isEn)
              : isEn
              ? "Official Spanish translation not required"
              : "لا تلزم ترجمة رسمية للإسبانية",
          ],
        },
        ...(selectedCountry.secondaryTable?.length
          ? [
              {
                heading: isEn ? "Spanish System Equivalency Table (LOE)" : "جدول مكافئات النظام الإسباني",
                lines: selectedCountry.secondaryTable.map((row) =>
                  isEn
                    ? `${trEn(row.foreign, true)} -> ${row.spanish}`
                    : `${row.foreign} -> ${row.spanish}`
                ),
              },
            ]
          : []),
      ],
    });
  };

  const renderCountryDetailContent = (isMobileView = false) => {
    const rec = findRecordById(selectedRecordId);
    const sources = Array.isArray(selectedCountry.sources) ? selectedCountry.sources : [];
    return (
      <div className="space-y-3.5 text-xs">
        {/* 1. Recognition Overview & Legal Distinctions */}
        <CollapsibleDetailSection
          title={isEn ? "1. Recognition Overview" : "١. نظرة عامة على الاعتراف والمعادلة"}
          defaultOpen={true}
          isMobileView={isMobileView}
        >
          <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 space-y-1.5">
            <div className="font-bold text-[#1967D2] dark:text-[#C2E7FF]">
              {isEn ? "Recognition Route Distinction" : "التمييز بين مسارات المعادلة والتصديق"}
            </div>
            <p className="text-[#3C4043] dark:text-[#E8EAED]">
              {selectedCountry.inPdf
                ? isEn
                  ? `Listed in Spain's Official Non-University MOE Annex (Decree p. ${selectedCountry.pdfPage}). Secondary equivalency (Homologación de Bachillerato/ESO) follows fixed LOE mapping tables.`
                  : `مدرجة في جدول المعادلات غير الجامعية الرسمي لوزارة التعليم الإسبانية (ص ${selectedCountry.pdfPage}).`
                : isEn
                ? "Assessed under Spain's general Ministry criteria (outside automatic bilateral LOE tables)."
                : "تخضع للمعايير العامة لوزارة التعليم الإسبانية خارج جداول المعادلة الآلية."}
            </p>
            <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              {isEn
                ? "Informational reference only — final qualification equivalence is decided solely by the Spanish Ministry of Education or host university."
                : "مرجع استرشادي للمستشار — القرار النهائي بالمعادلة يصدر حصراً عن وزارة التعليم الإسبانية أو الجهة المختصة."}
            </p>
          </div>
        </CollapsibleDetailSection>

        {/* 2. Qualification Info & LOE Equivalents */}
        <CollapsibleDetailSection
          title={isEn ? "2. Qualification & Spanish Equivalents" : "٢. تفاصيل المؤهلات والمكافئ الإسباني"}
          defaultOpen={true}
          isMobileView={isMobileView}
        >
          {selectedCountry.secondaryTable?.length > 0 ? (
            <div className="space-y-2">
              {!isMobileView && (
                <button
                  type="button"
                  onClick={() => setEquivTableOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] font-semibold text-[#202124] dark:text-[#E8EAED] cursor-pointer"
                >
                  <span>
                    {isEn
                      ? `Spanish System Equivalency Table (LOE) — ${
                          selectedCountry.inPdf ? `Decree p. ${selectedCountry.pdfPage}` : "General Criteria"
                        }`
                      : `جدول مكافئات النظام الإسباني (LOE) — ${
                          selectedCountry.inPdf ? `مرسوم ص ${selectedCountry.pdfPage}` : "معايير عامة"
                        }`}
                  </span>
                  {equivTableOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              )}
              {(isMobileView || equivTableOpen) && (
                <div className="overflow-x-auto rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                  <table className={`w-full text-xs ${isEn ? "text-left" : "text-right"}`}>
                    <thead className="bg-[#E9EEF6] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                      <tr>
                        <th className="p-2.5">{isEn ? "Foreign Qualification" : "الشهادة الأجنبية"}</th>
                        <th className="p-2.5">{isEn ? "Spanish Equivalent" : "المكافئ الإسباني"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
                      {selectedCountry.secondaryTable.map((row, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5">
                            <bdi dir="auto">{trEn(row.foreign, isEn)}</bdi>
                          </td>
                          <td className="p-2.5 font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
                            <bdi dir="ltr">{row.spanish}</bdi>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6]">
              {isEn
                ? "Individual syllabus and academic cycle evaluation applies under Ministry general rules."
                : "تُقيَّم الشهادات والمستويات الدراسية فردياً وفق المعايير العامة لوزارة التعليم الإسبانية."}
            </div>
          )}

          {selectedCountry.specialNotes?.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82] space-y-1.5">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{isEn ? "Known Limitations & Country Notes" : "تنبيهات وحالات خاصة بالدولة"}</span>
              </div>
              <ul className="space-y-1">
                {selectedCountry.specialNotes.map((n) => (
                  <li key={n}>
                    • <bdi dir="auto">{trEn(n, isEn)}</bdi>
                  </li>
                ))}
              </ul>
              {selectedCountry.hasUsSubjectTable && (
                <button
                  type="button"
                  onClick={() => setUsTableOpen((v) => !v)}
                  className="underline font-semibold cursor-pointer pt-1"
                >
                  {usTableOpen
                    ? isEn
                      ? "Hide US Subject Equivalency Table"
                      : "إخفاء جدول المواد الأمريكية"
                    : isEn
                    ? "Show US Subject Equivalency Table (pp. 26–28)"
                    : "عرض جدول المواد الأمريكية (ص 26–28)"}
                </button>
              )}
              {usTableOpen && (
                <div className="pt-2 space-y-1 text-[#202124] dark:text-[#E8EAED]">
                  {USA_SUBJECT_EQUIVALENCIES.map((row) => (
                    <div
                      key={row.spanish}
                      className="p-2 rounded-lg bg-white dark:bg-[#282A2C] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
                    >
                      <strong className="text-[#1A73E8] dark:text-[#8AB4F8]">
                        <bdi dir="ltr">{row.spanish}</bdi>
                      </strong>
                      <span className="text-[#5F6368] dark:text-[#9AA0A6]">
                        <bdi dir="ltr">{row.usNames.join(", ")}</bdi>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CollapsibleDetailSection>

        {/* 3. Procedure & Competent Authority */}
        <CollapsibleDetailSection
          title={isEn ? "3. Legalization & Procedure" : "٣. مسار التصديق والجهة المختصة"}
          defaultOpen={!isMobileView}
          isMobileView={isMobileView}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              className={`p-3.5 rounded-xl space-y-2 ${
                selectedCountry.legalizationType === "diplomatic"
                  ? "bg-[#E8F0FE] dark:bg-[#004A77]/45 text-[#1967D2] dark:text-[#C2E7FF]"
                  : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                <Stamp className="w-4 h-4 shrink-0" />
                <span>{trEn(selectedCountry.legalizationLabel, isEn)}</span>
              </div>
              <ul className="space-y-1 text-[#3C4043] dark:text-[#E8EAED]">
                {selectedCountry.legalizationSteps.map((step) => (
                  <li key={step} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1967D2] dark:text-[#8AB4F8]" />
                    <bdi dir="auto">{trEn(step, isEn)}</bdi>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>
                  {isEn
                    ? `Spanish Translation: ${selectedCountry.translationRequired ? "Mandatory" : "Not Required"}`
                    : `الترجمة الرسمية: ${selectedCountry.translationRequired ? "إلزامية" : "غير مطلوبة"}`}
                </span>
              </div>
              <p className="text-[#5F6368] dark:text-[#9AA0A6]">
                <bdi dir="auto">{trEn(selectedCountry.translationNote, isEn)}</bdi>
              </p>
              <div className="pt-1 border-t border-[#E8EAED] dark:border-[#3C4043] text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-0.5">
                <div>
                  <strong>{isEn ? "Competent Authority (Non-Uni):" : "الجهة المختصة (غير جامعي):"}</strong>{" "}
                  MEFPD (Sede Electrónica)
                </div>
                {rec?.officialUrl && (
                  <a
                    href={rec.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{isEn ? "Open Official MOE Portal" : "فتح بوابة الوزارة الرسمية"}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </CollapsibleDetailSection>

        {/* 4. Required Documentation (Categorized cleanly) */}
        <CollapsibleDetailSection
          title={isEn ? "4. Documentation by Requirement Type" : "٤. تصنيف الوثائق المطلوبة"}
          defaultOpen={!isMobileView}
          isMobileView={isMobileView}
        >
          <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
            {[
              {
                Icon: User,
                badge: isEn ? "General" : "عام",
                text: isEn
                  ? "Valid Passport or National ID / TIE"
                  : "جواز السفر أو بطاقة الهوية / الإقامة سارية المفعول",
              },
              {
                Icon: Lock,
                badge: isEn ? "Country-Specific" : "حسب الدولة",
                text: isEn
                  ? `Original diploma & academic transcripts legalized via ${
                      selectedCountry.legalizationType === "eu_exempt"
                        ? "EU exemption / public verification"
                        : selectedCountry.legalizationType === "diplomatic"
                        ? "Diplomatic Legalization Chain"
                        : "Hague Apostille"
                    } in country of origin`
                  : `الشهادة الأصلية وكشوف الدرجات لآخر السنوات مصدقة (${
                      selectedCountry.legalizationType === "eu_exempt"
                        ? "معفاة EU"
                        : selectedCountry.legalizationType === "diplomatic"
                        ? "مسار دبلوماسي"
                        : "أبوستيل لاهاي"
                    }) في بلد الإصدار`,
              },
              {
                Icon: Globe,
                badge: isEn ? "Translation" : "ترجمة",
                text: isEn
                  ? selectedCountry.translationRequired
                    ? "Sworn Translation into Spanish (MAEC Traductor Jurado) completed after legalization"
                    : "Issued in an accepted / Spanish language — translation generally exempt"
                  : selectedCountry.translationRequired
                  ? `ترجمة رسمية محلفة للإسبانية (${selectedCountry.translationNote})`
                  : "الشهادة بلغة مقبولة/إسبانية — لا تلزم ترجمة",
              },
              {
                Icon: GraduationCap,
                badge: isEn ? "Track-Specific" : "حسب المسار",
                text: isEn
                  ? "Additional pathway requirements vary (e.g. UNEDasiss proof for public Bachillerato university entry; syllabus/Modelo 790 for university degree Homologación — see Spanish Legislation tab)."
                  : "تختلف المتطلبات الإضافية حسب المسار (مثل اعتماد UNEDasiss لدخول الجامعات الحكومية، أو الخطة الدراسية ونموذج 790 لمعادلة الشهادات الجامعية).",
              },
            ].map((row, idx) => (
              <div key={idx} className="flex items-start gap-2.5 p-2.5">
                <row.Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="inline-block text-[10px] font-semibold text-[#1967D2] dark:text-[#8AB4F8]">
                    {row.badge}
                  </span>
                  <div className="text-[#202124] dark:text-[#E8EAED]">{row.text}</div>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleDetailSection>

        {/* 5. Official Sources & Verification Metadata */}
        <CollapsibleDetailSection
          title={isEn ? "5. Official Sources & Verification" : "٥. المصادر الرسمية والتحقق"}
          defaultOpen={!isMobileView}
          isMobileView={isMobileView}
        >
          <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-[11px] text-[#5F6368] dark:text-[#9AA0A6] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#202124] dark:text-[#E8EAED]">
                  {isEn ? "Official Sources" : "المصادر الرسمية"}
                </span>
                <VerificationBadge status={selectedCountry.verificationStatus} lang={lang} />
              </div>
              <span className="tabular-nums">
                {isEn ? "Last verified:" : "آخر تحقق:"}{" "}
                <bdi dir="ltr">{selectedCountry.lastVerifiedAt || EQUIVALENCY_METADATA.lastVerifiedAt}</bdi>
              </span>
            </div>
            <div className="rounded-lg bg-white dark:bg-[#282A2C] divide-y divide-[#F1F3F4] dark:divide-[#3C4043]">
              {sources.map((src, idx) => (
                <div key={`${src.url}_${idx}`} className="px-3 py-2 flex flex-col gap-0.5">
                  <span className="font-semibold text-[#202124] dark:text-[#E8EAED] truncate">
                    {src.title || src.publisher}
                  </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[#1A73E8] dark:text-[#8AB4F8] hover:underline break-all"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <bdi dir="ltr">{src.url}</bdi>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleDetailSection>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Header & Clear Separation Between Country Research and General Legislation */}
      <AdminCard className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="hidden lg:block text-sm font-bold text-[#202124] dark:text-[#E8EAED]">
          {isEn ? "Equivalency" : "المعادلات والاعتراف"}
        </h2>

        <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setMode("secondary")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
              mode === "secondary"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#9AA0A6]"
            }`}
          >
            {isEn ? "By Country (96)" : "حسب الدولة (96)"}
          </button>
          <button
            type="button"
            onClick={() => setMode("university")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
              mode === "university"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#9AA0A6]"
            }`}
          >
            {isEn ? "Spanish Legislation (RD 889 / 1074)" : "التشريعات الإسبانية (RD 889 / 1074)"}
          </button>
        </div>
      </AdminCard>

      {mode === "secondary" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Country-First Picker (Non-scrollable on desktop & mobile) */}
          <AdminCard className="lg:col-span-4 p-4 space-y-3">
            <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn
                ? "Which country's qualification do you want to research?"
                : "ما الدولة التي صدرت منها الشهادة؟"}
            </div>

            <div className="relative">
              <Search
                className={`w-4 h-4 text-[#5F6368] dark:text-[#9AA0A6] absolute ${
                  isEn ? "left-3.5" : "right-3.5"
                } top-1/2 -translate-y-1/2 pointer-events-none`}
              />
              <input
                type="text"
                value={countryQuery}
                onChange={(e) => setCountryQuery(e.target.value)}
                placeholder={
                  isEn
                    ? "Search country (Egypt, USA, UK, Saudi Arabia...)"
                    : "ابحث باسم الدولة (مصر، السعودية، أمريكا، إسبانيا...)"
                }
                className={`w-full h-11 sm:h-10 ${
                  isEn ? "pl-10 pr-9" : "pr-10 pl-9"
                } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
              />
              {countryQuery && (
                <button
                  type="button"
                  onClick={() => setCountryQuery("")}
                  aria-label={isEn ? "Clear country search" : "مسح البحث"}
                  className={`absolute ${
                    isEn ? "right-3" : "left-3"
                  } top-1/2 -translate-y-1/2 after:content-[''] after:absolute after:-inset-2 p-1 text-[#5F6368] cursor-pointer touch-manipulation`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pe-2 flex-nowrap pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_COUNTRIES.map((id) => {
                const c = EQUIVALENCY_COUNTRIES.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectCountry(id)}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      selectedCountryId === id
                        ? "bg-[#1A73E8] text-white"
                        : "bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED]"
                    }`}
                  >
                    {isEn ? getCountryNameEn(c) : c.nameAr}
                  </button>
                );
              })}
            </div>

            {/* Compact Results List — No Internal Scrollbar */}
            <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043] overflow-hidden">
              {filteredCountries.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                  {isEn ? "No matching country found." : "لا توجد دولة مطابقة للبحث."}
                </div>
              ) : (
                filteredCountries.map((c) => {
                  const active = c.id === selectedCountry.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCountry(c.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 min-h-[48px] ${
                        isEn ? "text-left" : "text-right"
                      } text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-[#D3E3FD]/65 dark:bg-[#004A77]/70 font-semibold text-[#202124] dark:text-[#C2E7FF]"
                          : "hover:bg-[#E1E8F5]/50 dark:hover:bg-[#303134]"
                      }`}
                    >
                      <span className="truncate">
                        {isEn ? getCountryNameEn(c) : c.nameAr}{" "}
                        <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                          (<bdi dir="ltr">{c.nameEs}</bdi>)
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            c.legalizationType === "apostille"
                              ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                              : c.legalizationType === "diplomatic"
                              ? "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]"
                              : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
                          }`}
                        >
                          {c.legalizationType === "apostille"
                            ? isEn
                              ? "Apostille"
                              : "أبوستيل"
                            : c.legalizationType === "diplomatic"
                            ? isEn
                              ? "Diplomatic"
                              : "دبلوماسي"
                            : isEn
                            ? "EU Exempt"
                            : "معفى EU"}
                        </span>
                        <span className="lg:hidden text-[#5F6368] dark:text-[#9AA0A6]">
                          {isEn ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {!countryQuery && (
              <button
                type="button"
                onClick={() => setShowAllCountries((v) => !v)}
                className="w-full py-2 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer"
              >
                {showAllCountries
                  ? isEn
                    ? "Show priority countries only"
                    : "عرض الدول الرئيسية فقط"
                  : isEn
                  ? `Browse all ${EQUIVALENCY_COUNTRIES.length} countries`
                  : `عرض جميع الدول (${EQUIVALENCY_COUNTRIES.length})`}
              </button>
            )}
          </AdminCard>

          {/* Desktop Structured Country Details (Non-scrollable natural height) */}
          <div ref={detailColRef} className="hidden lg:block lg:col-span-8 scroll-mt-20">
            <AdminCard className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EAED] dark:border-[#3C4043] pb-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#202124] dark:text-[#E8EAED]">
                    {isEn ? getCountryNameEn(selectedCountry) : selectedCountry.nameAr} —{" "}
                    <bdi dir="ltr">{selectedCountry.nameEs}</bdi>
                  </h3>
                  <VerificationBadge status={selectedCountry.verificationStatus} lang={lang} />
                </div>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                  {isEn
                    ? REGION_GROUP_EN_MAP[selectedCountry.regionGroup] || selectedCountry.regionGroup
                    : selectedCountry.regionGroup}{" "}
                  ·{" "}
                  {selectedCountry.inPdf
                    ? isEn
                      ? `Official MOE Annex p. ${selectedCountry.pdfPage}`
                      : `مدرجة بجدول المرسوم الرسمي ص ${selectedCountry.pdfPage}`
                    : isEn
                    ? "General Ministry Criteria"
                    : "المعايير العامة للوزارة"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <AdminButton variant="primary" size="sm" icon={Copy} onClick={copyCountryChecklist}>
                  {isEn ? "Copy Checklist" : "نسخ المتطلبات"}
                </AdminButton>
                <AdminButton
                  variant={inConsultation ? "secondary" : "secondary"}
                  size="sm"
                  icon={inConsultation ? CheckCircle2 : PlusCircle}
                  onClick={() => addToConsultation(selectedRecordId)}
                >
                  {inConsultation
                    ? isEn
                      ? "In Consultation"
                      : "في الاستشارة"
                    : isEn
                    ? "Add to Consultation"
                    : "أضف للاستشارة"}
                </AdminButton>
                <AdminButton variant="ghost" size="sm" icon={FileDown} onClick={handleExportCountryPdf}>
                  PDF
                </AdminButton>
                <button
                  type="button"
                  onClick={() => toggleSave(selectedRecordId)}
                  aria-label={isEn ? "Save country record" : "حفظ الدولة"}
                  className={`p-2 rounded-full cursor-pointer transition-colors ${
                    saved
                      ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF]"
                      : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
                  }`}
                >
                  {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {renderCountryDetailContent(false)}
            </AdminCard>
          </div>
        </div>
      ) : (
        /* General Spanish Legislation — Strictly Separate From Country Details */
        <div className="space-y-4">
          <AdminCard className="p-4 sm:p-5 text-xs space-y-2.5">
            <div className="font-bold flex items-center gap-1.5 text-[#202124] dark:text-white">
              <BookOpen className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>
                {isEn
                  ? "General Non-University Equivalency & Legalization Rules"
                  : "القواعد العامة للمعادلة غير الجامعية والتصديق"}{" "}
                (<bdi dir="ltr">{EQUIVALENCY_METADATA.lastVerifiedAt}</bdi>)
              </span>
            </div>
            <ul className="space-y-1 text-[#5F6368] dark:text-[#9AA0A6]">
              {GENERAL_EQUIVALENCY_RULES.pdfGeneralNotes.map((rule) => (
                <li key={rule}>
                  • <bdi dir="auto">{trEn(rule, isEn)}</bdi>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-[#E8EAED] dark:border-[#3C4043] space-y-1 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
              {GENERAL_EQUIVALENCY_RULES.legalizationDocumentTypes.map((dt) => (
                <div key={dt.docType}>
                  <strong>
                    <bdi dir="auto">{trEn(dt.docType, isEn)}</bdi>:
                  </strong>{" "}
                  <bdi dir="auto">{trEn(dt.rule, isEn)}</bdi>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EAED] dark:border-[#3C4043] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#202124] dark:text-white flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span>
                      {isEn
                        ? "University Degree Equivalency & Homologación (Royal Decree 889/2022)"
                        : GENERAL_EQUIVALENCY_RULES.universityRD889_2022.title}
                    </span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                    {isEn ? "In Force Now (Until 16 Jan 2027)" : "ساري المفعول الآن (حتى 16 يناير 2027)"}
                  </span>
                </div>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                  <bdi dir="auto">{trEn(GENERAL_EQUIVALENCY_RULES.universityRD889_2022.note, isEn)}</bdi> ·{" "}
                  <bdi dir="auto">{trEn(GENERAL_EQUIVALENCY_RULES.universityRD889_2022.statutoryTimeline, isEn)}</bdi>
                </p>
              </div>
              <a
                href={GENERAL_EQUIVALENCY_RULES.universityRD889_2022.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
              >
                <span>{isEn ? "Official BOE Text" : "النص الرسمي في BOE"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {GENERAL_EQUIVALENCY_RULES.universityRD889_2022.procedures.map((proc) => (
                <div
                  key={proc.type}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2 text-xs"
                >
                  <div className="font-bold text-sm text-[#1A73E8] dark:text-[#8AB4F8]">
                    {trEn(proc.type, isEn)}
                  </div>
                  <div>
                    <strong>{isEn ? "When used:" : "متى نختاره؟"}</strong>{" "}
                    <bdi dir="auto">{trEn(proc.when, isEn)}</bdi>
                  </div>
                  <div className="text-[#5F6368] dark:text-[#9AA0A6]">
                    <strong>{isEn ? "Outcome:" : "النتيجة:"}</strong>{" "}
                    <bdi dir="auto">{trEn(proc.result, isEn)}</bdi>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2 text-xs">
              <div className="font-bold text-[#202124] dark:text-white">
                {isEn
                  ? "Required Documents for University Equivalency (Fully Online Submission):"
                  : "الأوراق المطلوبة لمعادلة الشهادات الجامعية (التقديم إلكتروني بالكامل):"}
              </div>
              <ul className="space-y-1.5">
                {GENERAL_EQUIVALENCY_RULES.universityRD889_2022.requiredDocuments.map((doc) => (
                  <li key={doc} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
                    <bdi dir="auto">{trEn(doc, isEn)}</bdi>
                  </li>
                ))}
              </ul>
            </div>
          </AdminCard>

          <AdminCard className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EAED] dark:border-[#3C4043] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                    {isEn
                      ? "New Decree RD 1074/2026 & Central ONR-NARIC Authority"
                      : GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.title}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]">
                    {isEn
                      ? `Published in BOE (${GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.boeId}) — Effective 17/01/2027`
                      : `منشور بالـ BOE (${GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.boeId}) — يبدأ النفاذ 17/01/2027`}
                  </span>
                </div>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                  <bdi dir="auto">{trEn(GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.onrNaric, isEn)}</bdi>
                </p>
              </div>
              <a
                href={GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
              >
                <span>{isEn ? "Official BOE-A-2026-25029" : "BOE-A-2026-25029 الرسمي"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-3.5 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/45 text-xs text-[#1967D2] dark:text-[#C2E7FF]">
              <strong>{isEn ? "Transitional Rule:" : "القاعدة الانتقالية:"}</strong>{" "}
              <span className="text-[#3C4043] dark:text-[#E8EAED]">
                <bdi dir="auto">{trEn(GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.transitionalNote, isEn)}</bdi>
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-[#3C4043] dark:text-[#BDC1C6]">
              {GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.keyChanges.map((chg) => (
                <li key={chg} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 mt-0.5" />
                  <bdi dir="auto">{trEn(chg, isEn)}</bdi>
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      )}

      {/* Mobile Dedicated Full-Screen Country View (Collapsible sections + preserved search context) */}
      {mobileCountryOpen && selectedCountry && mode === "secondary" && (
        <div
          dir={isEn ? "ltr" : "rtl"}
          className="lg:hidden fixed inset-0 h-[100dvh] z-[110] bg-[#F0F4F9] dark:bg-[#202124] flex flex-col overflow-hidden overscroll-contain"
        >
          <div
            className="px-4 pb-3 bg-[#F8F9FA] dark:bg-[#282A2C] border-b border-[#E8EAED] dark:border-[#3C4043] shrink-0 space-y-2"
            style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top, 0px))" }}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileCountryOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] cursor-pointer"
              >
                {isEn ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                <span>{isEn ? "Countries" : "الدول"}</span>
              </button>
              <VerificationBadge status={selectedCountry.verificationStatus} lang={lang} />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#202124] dark:text-[#E8EAED] leading-snug">
                {isEn ? getCountryNameEn(selectedCountry) : selectedCountry.nameAr} —{" "}
                <bdi dir="ltr">{selectedCountry.nameEs}</bdi>
              </h3>
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                {isEn
                  ? REGION_GROUP_EN_MAP[selectedCountry.regionGroup] || selectedCountry.regionGroup
                  : selectedCountry.regionGroup}{" "}
                ·{" "}
                {selectedCountry.inPdf
                  ? isEn
                    ? `MOE Annex p. ${selectedCountry.pdfPage}`
                    : `مرسوم ص ${selectedCountry.pdfPage}`
                  : isEn
                  ? "General Criteria"
                  : "معايير عامة"}
              </p>
            </div>
          </div>

          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-3.5 space-y-3"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {renderCountryDetailContent(true)}
          </div>

          <div
            className="shrink-0 px-3.5 pt-2.5 bg-white dark:bg-[#282A2C] border-t border-[#E8EAED] dark:border-[#3C4043] flex items-center gap-2"
            style={{ paddingBottom: "calc(0.65rem + env(safe-area-inset-bottom, 0px))" }}
          >
            <AdminButton variant="primary" size="sm" icon={Copy} onClick={copyCountryChecklist}>
              {isEn ? "Copy" : "نسخ"}
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              icon={inConsultation ? CheckCircle2 : PlusCircle}
              onClick={() => addToConsultation(selectedRecordId)}
            >
              {inConsultation ? (isEn ? "Added" : "مضاف") : isEn ? "Consult" : "استشارة"}
            </AdminButton>
            <AdminButton variant="ghost" size="sm" icon={FileDown} onClick={handleExportCountryPdf}>
              PDF
            </AdminButton>
            <button
              type="button"
              onClick={() => toggleSave(selectedRecordId)}
              aria-label={isEn ? "Save" : "حفظ"}
              className={`ms-auto p-2 rounded-full cursor-pointer ${
                saved
                  ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#1A73E8] dark:text-[#C2E7FF]"
                  : "bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
