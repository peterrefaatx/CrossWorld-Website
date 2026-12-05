import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  FileCheck2,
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
  User,
  Lock,
  FileText,
  Globe,
  FileDown,
  PlusCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton } from "@/components/admin";
import {
  EQUIVALENCY_COUNTRIES,
  EQUIVALENCY_METADATA,
  GENERAL_EQUIVALENCY_RULES,
  USA_SUBJECT_EQUIVALENCIES,
} from "@/data/datacenter/equivalencyCountries";
import { normalizeText, findRecordById } from "./searchIndex";
import { exportConsultationPdf } from "./exportConsultationPdf";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { RecordDetailPanel } from "./RecordDetailPanel";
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

export default function EquivalencyCenter() {
  const [searchParams] = useSearchParams();
  const { lang, isEn, addToConsultation, isInConsultation } = useDataCenterStore();
  const [mode, setMode] = useState("secondary");
  const [countryQuery, setCountryQuery] = useState("");
  const [selectedCountryId, setSelectedCountryId] = useState(
    () => searchParams.get("country") || "egipto"
  );
  const [usTableOpen, setUsTableOpen] = useState(false);
  const [equivTableOpen, setEquivTableOpen] = useState(false);
  const [mobileCountryOpen, setMobileCountryOpen] = useState(false);

  useEffect(() => {
    const c = searchParams.get("country");
    if (c && EQUIVALENCY_COUNTRIES.some((item) => item.id === c)) {
      setSelectedCountryId(c);
    }
  }, [searchParams]);

  useEffect(() => {
    setUsTableOpen(false);
    setEquivTableOpen(false);
  }, [selectedCountryId]);

  const filteredCountries = useMemo(() => {
    const q = normalizeText(countryQuery);
    if (!q) return EQUIVALENCY_COUNTRIES;
    return EQUIVALENCY_COUNTRIES.filter(
      (c) =>
        normalizeText(c.nameAr).includes(q) ||
        normalizeText(c.nameEs).includes(q) ||
        normalizeText(c.regionGroup).includes(q)
    );
  }, [countryQuery]);

  const selectedCountry = useMemo(
    () =>
      EQUIVALENCY_COUNTRIES.find((c) => c.id === selectedCountryId) ||
      EQUIVALENCY_COUNTRIES[0],
    [selectedCountryId]
  );

  const inConsultation = isInConsultation(`country_${selectedCountry.id}`);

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
              ? "Legalization is always completed in the issuing country on the original document."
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
          heading: isEn ? "Core Documents for Equivalency" : "الأوراق الأساسية للمعادلة",
          lines: isEn
            ? [
                "Valid Passport or National ID",
                "Original diploma legalized according to the country route",
                "Original academic transcripts for the last 3 years legalized via the same route",
                c.translationRequired
                  ? "Sworn translation into Spanish (Traductor Jurado)"
                  : "No additional translation needed for the diploma",
              ]
            : [
                "جواز السفر أو بطاقة الهوية سارية المفعول",
                "الشهادة الأصلية مصدقة حسب مسار الدولة",
                "كشوف الدرجات الأصلية لآخر 3 سنوات مصدقة بنفس المسار",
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

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                {isEn
                  ? "Global Degree Equivalency & Legalization Center"
                  : "مركز معادلة الشهادات والتصديقات لجميع الدول"}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF] tabular-nums">
                <bdi dir="ltr">{EQUIVALENCY_COUNTRIES.length}</bdi> {isEn ? "countries" : "دولة"} (
                <bdi dir="ltr">{EQUIVALENCY_METADATA.lastVerifiedAt}</bdi>)
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex rounded-full bg-[#F1F3F4] dark:bg-[#202124] p-1 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setMode("secondary")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
              mode === "secondary"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#9AA0A6]"
            }`}
          >
            {isEn ? "Secondary & Countries" : "ثانوي وإعدادي (الدول)"}
          </button>
          <button
            type="button"
            onClick={() => setMode("university")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer truncate ${
              mode === "university"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#9AA0A6]"
            }`}
          >
            {isEn ? "University (RD 889 / 1074)" : "الجامعي (RD 889 / 1074)"}
          </button>
        </div>
      </AdminCard>

      {mode === "secondary" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Country Picker */}
          <AdminCard className="lg:col-span-4 p-4 space-y-3">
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
                  isEn ? "Search country name in English, Spanish, or Arabic..." : "ابحث باسم الدولة بالعربي أو الإسباني..."
                }
                className={`w-full h-10 ${
                  isEn ? "pl-10 pr-3" : "pr-10 pl-3"
                } rounded-full bg-[#E9EEF6] dark:bg-[#303134] text-xs text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:bg-white dark:focus:bg-[#202124] focus:ring-2 focus:ring-[#1A73E8]/30`}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_COUNTRIES.map((id) => {
                const c = EQUIVALENCY_COUNTRIES.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedCountryId(id);
                      if (window.innerWidth < 1024) setMobileCountryOpen(true);
                    }}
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

            <div className="lg:max-h-[460px] lg:overflow-y-auto rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
              {filteredCountries.map((c) => {
                const active = c.id === selectedCountry.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCountryId(c.id);
                      if (window.innerWidth < 1024) setMobileCountryOpen(true);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 lg:py-2.5 ${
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
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        c.legalizationType === "apostille"
                          ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                          : c.legalizationType === "diplomatic"
                          ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
                          : "bg-[#E8F0FE] dark:bg-[#004A77] text-[#1967D2] dark:text-[#C2E7FF]"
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
                  </button>
                );
              })}
            </div>
          </AdminCard>

          {/* Country Detail (Desktop side-by-side) */}
          <AdminCard className="hidden lg:block lg:col-span-8 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EAED] dark:border-[#3C4043] pb-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#202124] dark:text-[#E8EAED]">
                    {isEn ? getCountryNameEn(selectedCountry) : selectedCountry.nameAr} —{" "}
                    <bdi dir="ltr">{selectedCountry.nameEs}</bdi>
                  </h3>
                  {selectedCountry.inPdf ? (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] font-semibold">
                      {isEn ? "Official Decree (p." : "مرسوم رسمي (ص"}{" "}
                      <bdi dir="ltr">{selectedCountry.pdfPage}</bdi>)
                    </span>
                  ) : (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                      {isEn ? "Outside Decree Annex (2026 General Rules)" : "خارج جدول PDF (معايير عامة 2026)"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                  {isEn ? "Legal Reference:" : "المرجع القانوني:"}{" "}
                  <bdi dir="ltr">{selectedCountry.decreeRef}</bdi>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <AdminButton variant="primary" size="sm" icon={Copy} onClick={copyCountryChecklist}>
                  {isEn ? "Copy for Client" : "نسخ للعميل"}
                </AdminButton>
                <AdminButton
                  variant={inConsultation ? "secondary" : "outline"}
                  size="sm"
                  icon={inConsultation ? CheckCircle2 : PlusCircle}
                  onClick={() => addToConsultation(`country_${selectedCountry.id}`)}
                >
                  {inConsultation
                    ? isEn
                      ? "In Consultation"
                      : "في الاستشارة"
                    : isEn
                    ? "Add to Consultation"
                    : "أضف للاستشارة"}
                </AdminButton>
                <AdminButton
                  variant="outline"
                  size="sm"
                  icon={FileDown}
                  onClick={() =>
                    exportConsultationPdf({
                      lang,
                      title: isEn
                        ? `Equivalency & Legalization — ${getCountryNameEn(selectedCountry)} (${selectedCountry.nameEs})`
                        : `متطلبات المعادلة والتصديق — ${selectedCountry.nameAr} (${selectedCountry.nameEs})`,
                      subtitle: `${
                        isEn
                          ? REGION_GROUP_EN_MAP[selectedCountry.regionGroup] || selectedCountry.regionGroup
                          : selectedCountry.regionGroup
                      } | ${selectedCountry.decreeRef}`,
                      sections: [
                        {
                          heading: isEn ? "Required Legalization Track" : "مسار التصديق المطلوب",
                          lines: [
                            trEn(selectedCountry.legalizationLabel, isEn),
                            ...selectedCountry.legalizationSteps.map((s) => trEn(s, isEn)),
                          ],
                        },
                        {
                          heading: isEn ? "Official Translation" : "الترجمة الرسمية",
                          lines: [
                            selectedCountry.translationRequired
                              ? trEn(selectedCountry.translationNote, isEn)
                              : isEn
                              ? "Not required (Issued in Spanish)"
                              : "غير مطلوبة (الشهادة بالإسبانية)",
                          ],
                        },
                        {
                          heading: isEn ? "Equivalency Table (LOE)" : "جدول المكافئات (LOE)",
                          lines: selectedCountry.secondaryTable.map(
                            (r) => `${trEn(r.foreign, isEn)} -> ${r.spanish}`
                          ),
                        },
                        ...(selectedCountry.specialNotes?.length
                          ? [
                              {
                                heading: isEn ? "Special Notes" : "ملاحظات خاصة",
                                lines: selectedCountry.specialNotes.map((n) => trEn(n, isEn)),
                              },
                            ]
                          : []),
                      ],
                    })
                  }
                >
                  PDF
                </AdminButton>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div
                className={`p-3.5 rounded-xl space-y-2 ${
                  selectedCountry.legalizationType === "diplomatic"
                    ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
                    : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <Stamp className="w-4 h-4 shrink-0" />
                  <span>{trEn(selectedCountry.legalizationLabel, isEn)}</span>
                </div>
                <ul className="space-y-1">
                  {selectedCountry.legalizationSteps.map((step) => (
                    <li key={step} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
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
                      ? `Official Spanish Translation: ${selectedCountry.translationRequired ? "Mandatory" : "Not Required"}`
                      : `الترجمة الرسمية للإسبانية: ${selectedCountry.translationRequired ? "إلزامية" : "غير مطلوبة"}`}
                  </span>
                </div>
                <p className="text-[#5F6368] dark:text-[#9AA0A6]">
                  <bdi dir="auto">{trEn(selectedCountry.translationNote, isEn)}</bdi>
                </p>
                {selectedCountry.translationRequired && (
                  <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                    {isEn ? "• Sworn translator in Spain recommended (" : "• يوصى بمترجم محلف في إسبانيا ("}
                    <bdi dir="ltr">MAEC Traductor Jurado</bdi>).
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-[#202124] dark:text-white">
                {isEn
                  ? "Required Documents (Secondary / Pre-University):"
                  : "الأوراق المطلوبة (ثانوي / ما قبل الجامعي):"}
              </div>
              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#202124] divide-y divide-[#E8EAED] dark:divide-[#3C4043]">
                {[
                  {
                    Icon: User,
                    text: isEn
                      ? "Valid Passport or National ID"
                      : "جواز السفر أو بطاقة الهوية سارية المفعول",
                  },
                  {
                    Icon: Lock,
                    text: isEn
                      ? `Legalized Original Diploma (${
                          selectedCountry.legalizationType === "eu_exempt"
                            ? "EU Exempt"
                            : selectedCountry.legalizationType === "diplomatic"
                            ? "Diplomatic Route"
                            : "Hague Apostille"
                        }) — completed in country of origin`
                      : `الشهادة الأصلية مصدقة (${
                          selectedCountry.legalizationType === "eu_exempt"
                            ? "معفاة EU"
                            : selectedCountry.legalizationType === "diplomatic"
                            ? "مسار دبلوماسي"
                            : "أبوستيل لاهاي"
                        }) — في بلد الإصدار وعلى الأصل`,
                  },
                  {
                    Icon: FileText,
                    text: isEn
                      ? "Original transcripts for the last 3 years legalized via the same route"
                      : "كشوف الدرجات الأصلية لآخر 3 سنوات مصدقة بنفس المسار",
                  },
                  {
                    Icon: Globe,
                    text: isEn
                      ? selectedCountry.translationRequired
                        ? "Official Sworn Translation into Spanish (Traductor Jurado)"
                        : "Issued in an accepted / Spanish language — translation usually not needed"
                      : selectedCountry.translationRequired
                      ? `ترجمة رسمية محلفة للإسبانية (${selectedCountry.translationNote})`
                      : "الشهادة بلغة مقبولة/إسبانية — لا تلزم ترجمة",
                  },
                  {
                    Icon: GraduationCap,
                    text: isEn
                      ? "Proof of university entry eligibility in home country (if required)"
                      : "إثبات تأهيل الشهادة لدخول الجامعات في بلدها (للتحقق الجامعي)",
                  },
                ].map((row, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5">
                    <row.Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <span className="text-[#202124] dark:text-[#E8EAED]">{row.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedCountry.secondaryTable?.length > 0 && (
              <div className="space-y-1.5 text-xs">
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
                {equivTableOpen && (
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
            )}

            {selectedCountry.specialNotes?.length > 0 && (
              <div className="p-3.5 rounded-xl bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] text-xs space-y-1.5">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{isEn ? "Country-Specific Notes:" : "تنبيهات خاصة بالدولة:"}</span>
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

            <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-[#202124] dark:text-white">
                <BookOpen className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <span>
                  {isEn ? "Mandatory Rules & Document Types" : "قواعد إلزامية ونوع الوثيقة"} (
                  <bdi dir="ltr">{EQUIVALENCY_METADATA.lastVerifiedAt}</bdi>):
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
                    <strong><bdi dir="auto">{trEn(dt.docType, isEn)}</bdi>:</strong>{" "}
                    <bdi dir="auto">{trEn(dt.rule, isEn)}</bdi>
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>
        </div>
      ) : (
        <div className="space-y-4">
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
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]">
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

            <div className="p-3.5 rounded-xl bg-[#FEF7E0] dark:bg-[#3F2E12] text-xs text-[#B06000] dark:text-[#FDD663]">
              <strong>{isEn ? "Transitional Rule:" : "القاعدة الانتقالية:"}</strong>{" "}
              <bdi dir="auto">{trEn(GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.transitionalNote, isEn)}</bdi>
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

      {/* Mobile Fullscreen Country Detail Overlay */}
      {mobileCountryOpen && selectedCountry && mode === "secondary" && (
        <div className="lg:hidden">
          <RecordDetailPanel
            record={findRecordById(`country_${selectedCountry.id}`)}
            isMobileOverlay
            backLabel={isEn ? "Back to Countries" : "رجوع للدول"}
            onClose={() => setMobileCountryOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
