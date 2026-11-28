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
  X,
  ChevronDown,
  ChevronUp,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminCard,
  AdminCardContent,
  AdminButton,
  AdminInput,
} from "@/components/admin";
import {
  EQUIVALENCY_COUNTRIES,
  GENERAL_EQUIVALENCY_RULES,
  USA_SUBJECT_EQUIVALENCIES,
} from "@/data/datacenter/equivalencyCountries";

const QUICK_COUNTRIES = [
  "egipto",
  "arabia_saudita",
  "emiratos",
  "marruecos",
  "jordania",
  "kuwait",
  "argelia",
  "siria",
  "estados_unidos",
  "reino_unido",
  "canada",
];

export default function EquivalencyCenter() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState("secondary"); // 'secondary' (PDF) | 'university' (RD 889/2022)
  const [countryQuery, setCountryQuery] = useState("");
  const [selectedCountryId, setSelectedCountryId] = useState(
    () => searchParams.get("country") || "egipto"
  );
  const [usTableOpen, setUsTableOpen] = useState(false);
  const [equivTableOpen, setEquivTableOpen] = useState(false);

  useEffect(() => {
    const c = searchParams.get("country");
    if (c && EQUIVALENCY_COUNTRIES.some((item) => item.id === c)) {
      setSelectedCountryId(c);
    }
  }, [searchParams]);

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return EQUIVALENCY_COUNTRIES;
    return EQUIVALENCY_COUNTRIES.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.nameEs.toLowerCase().includes(q) ||
        c.regionGroup.toLowerCase().includes(q)
    );
  }, [countryQuery]);

  const selectedCountry = useMemo(
    () =>
      EQUIVALENCY_COUNTRIES.find((c) => c.id === selectedCountryId) ||
      EQUIVALENCY_COUNTRIES[0],
    [selectedCountryId]
  );

  const copyCountryChecklist = () => {
    const c = selectedCountry;
    const lines = [
      `📄 *متطلبات معادلة الشهادة وتصديق الأوراق — ${c.nameAr} (${c.nameEs})*`,
      `📌 القاعدة العامة: يجب تقديم *الوثائق الأصلية* الرسمية الصادرة عن الجهات المختصة، ويتم التصديق دائماً في *بلد الإصدار وعلى الأصل*.`,
      `🔏 *مسار التصديق المطلوب:* ${c.legalizationLabel}\n${c.legalizationSteps.join("\n")}`,
      `🗣️ *الترجمة الرسمية:* ${c.translationRequired ? c.translationNote : "غير مطلوبة (الشهادة بالإسبانية)"}`,
      `🎓 *جدول المعادلة الإسباني:*\n${c.secondaryTable
        .map((row) => `• ${row.foreign} ⬅️ ${row.spanish}`)
        .join("\n")}`,
      c.specialNotes?.length
        ? `⚠️ *ملاحظات خاصة:*\n${c.specialNotes.map((n) => `• ${n}`).join("\n")}`
        : "",
    ].filter(Boolean);

    navigator.clipboard?.writeText(lines.join("\n\n"));
    toast.success(`تم نسخ متطلبات ${c.nameAr} جاهزة للعميل`);
  };

  return (
    <div className="space-y-4">
      {/* Header & Mode Switcher */}
      <AdminCard>
        <AdminCardContent className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
                  مركز معادلة الشهادات والتصديقات لجميع الدول
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8]">
                  <bdi dir="ltr">{EQUIVALENCY_COUNTRIES.length}</bdi> دولة (PDF الرسمي + تحديثات 2026)
                </span>
              </div>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                جداول المعادلة (ESO / Bachillerato) + التصديق الدبلوماسي vs أبوستيل لاهاي + الترجمة المحلفة + معادلة الجامعات (RD 889/2022).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#F1F3F4] dark:bg-[#202124] p-1 rounded-full self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setMode("secondary")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                mode === "secondary"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              ثانوي وإعدادي (جدول الدول)
            </button>
            <button
              type="button"
              onClick={() => setMode("university")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                mode === "university"
                  ? "bg-[#1A73E8] text-white"
                  : "text-[#5F6368] dark:text-[#9AA0A6]"
              }`}
            >
              الشهادات الجامعية (RD 889/2022)
            </button>
          </div>
        </AdminCardContent>
      </AdminCard>

      {mode === "secondary" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Country Picker Panel */}
          <div className="lg:col-span-4 space-y-3">
            <AdminCard>
              <AdminCardContent className="space-y-3">
                <AdminInput
                  icon={Search}
                  value={countryQuery}
                  onChange={(e) => setCountryQuery(e.target.value)}
                  placeholder="ابحث باسم الدولة بالعربي أو الإسباني..."
                />

                {/* Quick Top Client Countries */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_COUNTRIES.map((id) => {
                    const c = EQUIVALENCY_COUNTRIES.find((x) => x.id === id);
                    if (!c) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedCountryId(id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                          selectedCountryId === id
                            ? "bg-[#1A73E8] text-white"
                            : "bg-[#F1F3F4] dark:bg-[#303134] text-[#3C4043] dark:text-[#BDC1C6]"
                        }`}
                      >
                        {c.nameAr}
                      </button>
                    );
                  })}
                </div>

                {/* Scrollable Full Country List */}
                <div className="max-h-[420px] overflow-y-auto space-y-1 pl-1">
                  {filteredCountries.map((c) => {
                    const active = c.id === selectedCountry.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCountryId(c.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-right text-xs transition-colors cursor-pointer ${
                          active
                            ? "bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8] font-semibold"
                            : "hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
                        }`}
                      >
                        <span>
                          {c.nameAr}{" "}
                          <span className="text-[11px] opacity-75">
                            (<bdi dir="ltr">{c.nameEs}</bdi>)
                          </span>
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            c.legalizationType === "apostille"
                              ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                              : c.legalizationType === "diplomatic"
                              ? "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]"
                              : "bg-[#E8F0FE] dark:bg-[#1A73E8]/20 text-[#1967D2] dark:text-[#8AB4F8]"
                          }`}
                        >
                          {c.legalizationType === "apostille"
                            ? "أبوستيل"
                            : c.legalizationType === "diplomatic"
                            ? "دبلوماسي"
                            : "معفى EU"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </AdminCardContent>
            </AdminCard>
          </div>

          {/* Country Detail Sheet */}
          <div className="lg:col-span-8 space-y-4">
            <AdminCard>
              <AdminCardContent className="space-y-4">
                {/* Country Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DADCE0] dark:border-[#3C4043] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#202124] dark:text-[#E8EAED]">
                        {selectedCountry.nameAr} — <bdi dir="ltr">{selectedCountry.nameEs}</bdi>
                      </h3>
                      {selectedCountry.inPdf ? (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995] font-semibold">
                          مرسوم رسمي (ص <bdi dir="ltr">{selectedCountry.pdfPage}</bdi>)
                        </span>
                      ) : (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1F3F4] dark:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6]">
                          خارج جدول PDF (معايير عامة 2026)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                      المرجع القانوني: <bdi dir="ltr">{selectedCountry.decreeRef}</bdi>
                    </p>
                  </div>

                  <AdminButton
                    variant="primary"
                    size="sm"
                    icon={Copy}
                    onClick={copyCountryChecklist}
                  >
                    نسخ للعميل (WhatsApp)
                  </AdminButton>
                </div>

                {/* Legalization + Translation Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div
                    className={`p-3.5 rounded-xl space-y-2 ${
                      selectedCountry.legalizationType === "diplomatic"
                        ? "bg-[#FEF7E0] dark:bg-[#3F2E12]/50"
                        : "bg-[#E6F4EA] dark:bg-[#1E8E3E]/15"
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <Stamp className="w-4 h-4" />
                      <span>{selectedCountry.legalizationLabel}</span>
                    </div>
                    <ul className="space-y-1 text-xs">
                      {selectedCountry.legalizationSteps.map((step) => (
                        <li key={step} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="text-[11px] font-semibold pt-1 opacity-90">
                      ⚠️ التصديق دائماً في بلد الإصدار وعلى الوثيقة الأصلية.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2">
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <Languages className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
                      <span>
                        الترجمة الرسمية للإسبانية:{" "}
                        {selectedCountry.translationRequired ? "إلزامية" : "غير مطلوبة"}
                      </span>
                    </div>
                    <p className="text-xs text-[#3C4043] dark:text-[#BDC1C6]">
                      {selectedCountry.translationNote}
                    </p>
                    {selectedCountry.translationRequired && (
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] pt-1">
                        • يوصى بمترجم محلف في إسبانيا (<bdi dir="ltr">MAEC Traductor Jurado</bdi>).
                      </div>
                    )}
                  </div>
                </div>

                {/* Required Documents Checklist */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#202124] dark:text-[#E8EAED] flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-[#1A73E8]" />
                    <span>الأوراق المطلوبة للمعادلة (ثانوي / ما قبل الجامعي):</span>
                  </div>
                  <div className="rounded-xl border border-[#DADCE0] dark:border-[#3C4043] divide-y divide-[#DADCE0] dark:divide-[#3C4043] overflow-hidden">
                    {[
                      { icon: "🛂", label: "جواز السفر أو بطاقة الهوية سارية المفعول" },
                      {
                        icon: "🔏",
                        label: `الشهادة الأصلية مصدقة بـ ${selectedCountry.legalizationType === "apostille" ? "أبوستيل لاهاي" : selectedCountry.legalizationType === "eu_exempt" ? "معفاة (دولة EU)" : "تصديق دبلوماسي"} — ${selectedCountry.legalizationLabel}`,
                      },
                      { icon: "📋", label: "كشوف الدرجات الأصلية لآخر 3 سنوات (مصدقة بنفس مسار الشهادة)" },
                      {
                        icon: "🌐",
                        label: selectedCountry.translationRequired
                          ? `ترجمة رسمية محلفة للإسبانية — ${selectedCountry.translationNote}`
                          : "الوثائق بالإسبانية / لغة مقبولة — الترجمة غير مطلوبة عادةً",
                      },
                      { icon: "🎓", label: "إثبات أن الشهادة تؤهل لدخول التعليم العالي في بلدها (للمعادلة الجامعية)" },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 px-3.5 py-2.5 bg-white dark:bg-[#282A2C] text-xs"
                      >
                        <span className="text-base leading-none mt-0.5 shrink-0">{item.icon}</span>
                        <span className="text-[#3C4043] dark:text-[#BDC1C6]">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Equivalency Table — Collapsible */}
                {selectedCountry.secondaryTable?.length > 0 && (
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setEquivTableOpen((v) => !v)}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs font-semibold text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F1F3F4] dark:hover:bg-[#303134] transition-colors cursor-pointer"
                    >
                      <span>جدول معادلة الصفوف بالنظام الإسباني (LOE) — {selectedCountry.nameAr}</span>
                      {equivTableOpen ? (
                        <ChevronUp className="w-4 h-4 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                    {equivTableOpen && (
                      <div className="overflow-x-auto rounded-xl border border-[#DADCE0] dark:border-[#3C4043]">
                        <table className="w-full text-xs text-right">
                          <thead className="bg-[#F8F9FA] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6]">
                            <tr>
                              <th className="py-2.5 px-3 font-semibold">الشهادة / الصف في {selectedCountry.nameAr}</th>
                              <th className="py-2.5 px-3 font-semibold">المكافئ الرسمي في إسبانيا</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DADCE0] dark:divide-[#3C4043]">
                            {selectedCountry.secondaryTable.map((row, idx) => (
                              <tr key={idx} className="bg-white dark:bg-[#282A2C]">
                                <td className="py-2.5 px-3 font-medium"><bdi dir="auto">{row.foreign}</bdi></td>
                                <td className="py-2.5 px-3 font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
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

                {/* Special Country Notes */}
                {selectedCountry.specialNotes?.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#FCE8E6]/60 dark:bg-[#3C1E1E]/50 text-[#C5221F] dark:text-[#F28B82] text-xs space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>شروط وتنبيهات حرجة خاصة بهذه الدولة:</span>
                    </div>
                    <ul className="space-y-1">
                      {selectedCountry.specialNotes.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                    {selectedCountry.hasUsSubjectTable && (
                      <div className="pt-2">
                        <AdminButton
                          variant="outline"
                          size="xs"
                          onClick={() => setUsTableOpen(true)}
                        >
                          عرض جدول معادلة المواد الأمريكية (ص 26–28)
                        </AdminButton>
                      </div>
                    )}
                  </div>
                )}

                {/* General Mandatory Rules from PDF Page 1 */}
                <div className="p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] text-xs space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#1A73E8]" />
                    <span>قواعد إلزامية من الصفحة الأولى بالملف الرسمي:</span>
                  </div>
                  <ul className="space-y-1 text-[#3C4043] dark:text-[#BDC1C6]">
                    {GENERAL_EQUIVALENCY_RULES.pdfGeneralNotes.map((rule) => (
                      <li key={rule}>• {rule}</li>
                    ))}
                  </ul>
                </div>
              </AdminCardContent>
            </AdminCard>
          </div>
        </div>
      ) : (
        /* University-Level Homologación & Equivalencia (RD 889/2022) */
        <AdminCard>
          <AdminCardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DADCE0] dark:border-[#3C4043] pb-3">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#1A73E8]" />
                  <span>{GENERAL_EQUIVALENCY_RULES.universityRD889_2022.title}</span>
                </h3>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                  {GENERAL_EQUIVALENCY_RULES.universityRD889_2022.statutoryTimeline}
                </p>
              </div>
              <a
                href={GENERAL_EQUIVALENCY_RULES.universityRD889_2022.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]"
              >
                <span>النص الرسمي في BOE</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {GENERAL_EQUIVALENCY_RULES.universityRD889_2022.procedures.map((proc) => (
                <div
                  key={proc.type}
                  className="p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2 text-xs"
                >
                  <div className="font-bold text-sm text-[#1A73E8] dark:text-[#8AB4F8]">
                    {proc.type}
                  </div>
                  <div>
                    <strong>متى نختاره؟</strong> {proc.when}
                  </div>
                  <div className="text-[#5F6368] dark:text-[#9AA0A6]">
                    <strong>النتيجة:</strong> {proc.result}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-2 text-xs">
              <div className="font-bold">الأوراق المطلوبة لمعادلة الشهادات الجامعية (التقديم إلكتروني بالكامل):</div>
              <ul className="space-y-1.5">
                {GENERAL_EQUIVALENCY_RULES.universityRD889_2022.requiredDocuments.map((doc) => (
                  <li key={doc} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </AdminCardContent>
        </AdminCard>
      )}

      {/* USA Subject Equivalency Table Modal */}
      {usTableOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs"
          onClick={() => setUsTableOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#282A2C] border border-[#DADCE0] dark:border-[#3C4043] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DADCE0] dark:border-[#3C4043] pb-2">
              <h3 className="text-sm font-bold">
                جدول معادلة المواد الأمريكية (High School — ص 26–28 من الملف الرسمي)
              </h3>
              <button
                type="button"
                onClick={() => setUsTableOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F1F3F4] dark:hover:bg-[#303134]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {USA_SUBJECT_EQUIVALENCIES.map((row) => (
                <div
                  key={row.spanish}
                  className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <span className="font-bold text-[#1A73E8] dark:text-[#8AB4F8]">
                    <bdi dir="ltr">{row.spanish}</bdi>
                  </span>
                  <span className="text-[#3C4043] dark:text-[#BDC1C6]">
                    <bdi dir="ltr">{row.usNames.join(", ")}</bdi>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
