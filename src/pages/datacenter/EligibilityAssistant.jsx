import React, { useMemo, useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  Copy,
  ArrowLeft,
  ArrowRight,
  FileDown,
  RotateCcw,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { EQUIVALENCY_COUNTRIES } from "@/data/datacenter/equivalencyCountries";
import {
  DEGREE_PROGRAMS_CATALOG,
  REGIONAL_ADMISSION_CALENDARS_2026,
} from "@/data/datacenter/universitiesData";
import { evaluateApplicantEligibility, ELIGIBILITY_OUTCOMES } from "./eligibilityEngine";
import { exportConsultationPdf } from "./exportConsultationPdf";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { DEGREE_EN_MAP, getCountryNameEn } from "./dcI18n";
import { useOverlayHistory } from "@/lib/useOverlayHistory";

const DRAFT_STORAGE_KEY = "crossworld_dc_eligibility_v1";

const DEFAULT_FORM = {
  countryId: "egipto",
  age: "22",
  qualification: "bachillerato",
  targetPath: "grado",
  regionId: "madrid",
  languageLevel: "b1",
  modality: "presencial",
  needsStudentVisa: true,
  isRegulatedTarget: false,
  targetDegreeId: "",
};

const ASSESSMENT_PATH_CARDS = [
  {
    id: "grado",
    titleEn: "University Bachelor's (Grado)",
    titleAr: "بكالوريوس جامعي (Grado)",
    descEn: "Undergraduate admission, UNEDasiss, Bachillerato Homologación & visa rules",
    descAr: "دخول البكالوريوس، اعتماد UNEDasiss، معادلة الثانوية والتأشيرة",
  },
  {
    id: "master",
    titleEn: "University Master's (Máster Oficial)",
    titleAr: "ماجستير جامعي رسمي (Máster)",
    descEn: "Postgraduate access authorization, language requirements & regulated tracks",
    descAr: "القبول بالماجستير الرسمي، موافقة الوصول ومتطلبات اللغة",
  },
  {
    id: "fp_superior",
    titleEn: "Higher FP (Grado Superior)",
    titleAr: "تكوين مهني عالي (FP Superior)",
    descEn: "Bachillerato/Technician entry, attendance modality >=50% & RCD check",
    descAr: "شروط دخول التعليم المهني العالي، نسبة الحضور وسجل RCD",
  },
  {
    id: "homologacion",
    titleEn: "University Degree Homologación",
    titleAr: "معادلة شهادة جامعية (Homologación)",
    descEn: "RD 889/2022 & RD 1074/2026 (ONR-NARIC) professional recognition rules",
    descAr: "معادلة الشهادة الجامعية للعمل بالمهن المنظمة في إسبانيا",
  },
];

function loadSavedDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.form && typeof parsed.form === "object") {
      const sanitizedTarget = parsed.form.targetPath === "fp_medio" ? "fp_superior" : parsed.form.targetPath;
      return {
        form: { ...DEFAULT_FORM, ...parsed.form, ...(sanitizedTarget ? { targetPath: sanitizedTarget } : {}) },
        step: typeof parsed.step === "number" && parsed.step >= 1 && parsed.step <= 6 ? parsed.step : 1,
        evaluatedAt: parsed.evaluatedAt || null,
      };
    }
  } catch {
    // Ignore storage read issues cleanly
  }
  return null;
}

export default function EligibilityAssistant() {
  const { lang, isEn } = useDataCenterStore();
  const initialDraft = useMemo(() => loadSavedDraft(), []);
  const [step, setStep] = useState(() => initialDraft?.step || 1);
  const [form, setForm] = useState(() => initialDraft?.form || DEFAULT_FORM);
  const [evaluatedAt, setEvaluatedAt] = useState(() => initialDraft?.evaluatedAt || null);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ form, step, evaluatedAt })
      );
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [form, step, evaluatedAt]);

  const showDegreeOptions =
    form.targetPath === "grado" ||
    form.targetPath === "master" ||
    form.targetPath === "homologacion";
  const showConditionsStep = form.targetPath !== "homologacion";

  const steps = useMemo(
    () => [
      { id: 1, label: isEn ? "1. Assessment Type" : "١. نوع المسار", short: isEn ? "Type" : "المسار" },
      { id: 2, label: isEn ? "2. Applicant Profile" : "٢. ملف المتقدم", short: isEn ? "Profile" : "المتقدم" },
      { id: 3, label: isEn ? "3. Education" : "٣. التعليم", short: isEn ? "Education" : "التعليم" },
      ...(showConditionsStep
        ? [{ id: 4, label: isEn ? "4. Study Conditions" : "٤. شروط الدراسة", short: isEn ? "Conditions" : "الشروط" }]
        : []),
      { id: 5, label: isEn ? (showConditionsStep ? "5. Review" : "4. Review") : showConditionsStep ? "٥. المراجعة" : "٤. المراجعة", short: isEn ? "Review" : "مراجعة" },
      { id: 6, label: isEn ? (showConditionsStep ? "6. Result" : "5. Result") : showConditionsStep ? "٦. النتيجة" : "٥. النتيجة", short: isEn ? "Result" : "النتيجة" },
    ],
    [isEn, showConditionsStep]
  );

  const assessment = useMemo(
    () => evaluateApplicantEligibility({ ...form, lang }),
    [form, lang]
  );

  const ageNumeric = form.age === "" ? NaN : Number(form.age);
  const isAgeValid =
    form.age !== "" && Number.isFinite(ageNumeric) && ageNumeric >= 14 && ageNumeric <= 85;

  const outcomeTone = {
    [ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE]:
      "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]",
    [ELIGIBILITY_OUTCOMES.CONDITIONAL]:
      "bg-[#E8F0FE] dark:bg-[#0E4B82]/45 text-[#1967D2] dark:text-[#C2E7FF]",
    [ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT]:
      "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
  }[assessment.outcome];

  const getLabelMap = () => ({
    pathway:
      ASSESSMENT_PATH_CARDS.find((p) => p.id === form.targetPath)?.[isEn ? "titleEn" : "titleAr"] ||
      form.targetPath,
    qualification:
      {
        eso: isEn ? "Lower Secondary / 4º ESO" : "إعدادي / 4º ESO",
        bachillerato: isEn ? "High School / Bachillerato" : "ثانوية عامة / Bachillerato",
        fp_medio: isEn ? "Intermediate Vocational (FP Grado Medio)" : "تكوين مهني متوسط (Grado Medio)",
        bachelor: isEn ? "Bachelor's Degree (Grado)" : "بكالوريوس جامعي (Grado)",
        master: isEn ? "Master's Degree (Máster)" : "ماجستير جامعي (Máster)",
      }[form.qualification] || form.qualification,
    language:
      {
        none_a1: isEn ? "Beginner (A0–A1)" : "مبتدئ (A0–A1)",
        a2: isEn ? "Elementary (A2)" : "أساسي (A2)",
        b1: isEn ? "Intermediate (B1)" : "متوسط (B1)",
        b2: isEn ? "Upper Intermediate (B2)" : "فوق المتوسط (B2)",
        c1: isEn ? "Advanced (C1)" : "متقدم (C1)",
      }[form.languageLevel] || form.languageLevel,
    modality:
      {
        presencial: isEn ? "Full On-Campus (Presencial)" : "حضوري كامل (Presencial)",
        semipresencial_50: isEn ? "Hybrid >= 50% On-Campus" : "هجين >= 50% حضوري",
        online: isEn ? "100% Online / Distance" : "عن بُعد / أونلاين (Online 100%)",
      }[form.modality] || form.modality,
    region:
      REGIONAL_ADMISSION_CALENDARS_2026[form.regionId]?.[isEn ? "nameEs" : "nameAr"] ||
      form.regionId,
    degree: form.targetDegreeId
      ? DEGREE_PROGRAMS_CATALOG.find((d) => d.id === form.targetDegreeId)?.[
          isEn ? "titleEs" : "titleAr"
        ] || form.targetDegreeId
      : isEn
      ? "General assessment"
      : "تقييم عام بدون تخصص محدد",
  });

  const handleStepNavigation = (targetStepId) => {
    setValidationError("");
    if (step === 2 && targetStepId > 2 && !isAgeValid) {
      setValidationError(
        isEn
          ? "Please enter a valid applicant age between 14 and 85."
          : "يرجى إدخال عمر صحيح للمتقدم بين 14 و 85 سنة."
      );
      return;
    }
    if (targetStepId === 6) {
      setEvaluatedAt(new Date().toISOString().slice(0, 10));
    }
    setStep(targetStepId);
  };

  const handleNext = () => {
    setValidationError("");
    if (step === 2 && !isAgeValid) {
      setValidationError(
        isEn
          ? "Please enter a valid applicant age between 14 and 85."
          : "يرجى إدخال عمر صحيح للمتقدم بين 14 و 85 سنة."
      );
      return;
    }
    if (step === 3 && !showConditionsStep) {
      setStep(5);
      return;
    }
    if (step === 5) {
      setEvaluatedAt(new Date().toISOString().slice(0, 10));
      setStep(6);
      return;
    }
    setStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    setValidationError("");
    if (step === 5 && !showConditionsStep) {
      setStep(3);
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  };

  const handleResetDraft = () => {
    setForm(DEFAULT_FORM);
    setEvaluatedAt(null);
    setValidationError("");
    setStep(1);
    toast.success(isEn ? "Assessment reset to new case" : "تم بدء حالة تقييم جديدة");
  };

  const stepDepth = Math.max(0, steps.findIndex((s) => s.id === step));
  useOverlayHistory(stepDepth, handleBack);

  const buildSummarySections = () => {
    const labels = getLabelMap();
    return [
      {
        heading: isEn ? "Evaluated Profile" : "ملخص الحالة المُقيَّمة",
        lines: [
          `${isEn ? "Assessment Type:" : "نوع المسار:"} ${labels.pathway}`,
          `${isEn ? "Country:" : "الدولة:"} ${assessment.countrySummary}`,
          `${isEn ? "Age:" : "العمر:"} ${form.age}`,
          `${isEn ? "Current Qualification:" : "المؤهل الحالي:"} ${labels.qualification}`,
          `${isEn ? "Language Level:" : "المستوى اللغوي:"} ${labels.language}`,
          ...(showDegreeOptions
            ? [`${isEn ? "Target Degree:" : "التخصص المستهدف:"} ${labels.degree}`]
            : []),
          ...(showConditionsStep
            ? [
                `${isEn ? "Region:" : "الإقليم:"} ${labels.region}`,
                `${isEn ? "Modality:" : "النمط:"} ${labels.modality}`,
              ]
            : []),
        ],
      },
      {
        heading: isEn ? "Satisfied Criteria & Verified Facts" : "الشروط والحقائق المطبّقة",
        lines: [...assessment.reasons, ...assessment.verifiedFacts],
      },
      ...(assessment.obstacles.length
        ? [
            {
              heading: isEn ? "Unmet Conditions & Obstacles" : "التحديات ونقاط عدم الاستيفاء",
              lines: assessment.obstacles,
            },
          ]
        : []),
      {
        heading: isEn ? "Missing / Required Documents" : "الوثائق والتصديقات المطلوبة",
        lines: assessment.missingDocs,
      },
      {
        heading: isEn ? "Admission Timeline & Notice" : "موقف المواعيد والتنبيه",
        lines: [
          assessment.deadlineNote,
          `${isEn ? "Assessment Date:" : "تاريخ التقييم:"} ${evaluatedAt || new Date().toISOString().slice(0, 10)}`,
          assessment.preliminaryNotice,
        ],
      },
    ];
  };

  const copyAssessment = () => {
    const text = formatClipboardMessage({
      lang,
      title: isEn
        ? `Preliminary Eligibility Assessment — ${assessment.countrySummary}`
        : `تقييم الأهلية الأولي — ${assessment.countrySummary}`,
      subtitle: isEn
        ? `Outcome: ${assessment.outcomeLabel} | Age: ${form.age}`
        : `النتيجة الأولية: ${assessment.outcomeLabel} | العمر: ${form.age} سنة`,
      sections: buildSummarySections(),
    });
    navigator.clipboard?.writeText(text);
    toast.success(
      isEn ? "Eligibility assessment copied for client" : "تم نسخ ملخص تقييم الأهلية للعميل"
    );
  };

  const exportAssessmentPdf = () => {
    exportConsultationPdf({
      lang,
      title: isEn
        ? `Eligibility Assessment — ${assessment.countrySummary}`
        : `تقرير تقييم الأهلية الأولي — ${assessment.countrySummary}`,
      subtitle: isEn
        ? `${getLabelMap().pathway} · Outcome: ${assessment.outcomeLabel}`
        : `${getLabelMap().pathway} · ${assessment.outcomeLabel}`,
      fileNamePrefix: `eligibility_${form.targetPath}`,
      sections: buildSummarySections(),
    });
  };

  const currentIdx = steps.findIndex((s) => s.id === step);
  const labels = getLabelMap();
  const displayDate = evaluatedAt || new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 space-y-4">
        {/* Progress Header & Draft/Completed Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E8EAED] dark:border-[#213D5D]">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#202124] dark:text-[#E8F0F8]">
              {isEn ? "Eligibility Assessment" : "مساعد تقييم الأهلية"}
            </h2>
            <span
              role="status"
              aria-live="polite"
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                step === 6 && evaluatedAt
                  ? "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]"
                  : "bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7]"
              }`}
            >
              {step === 6 && evaluatedAt
                ? isEn
                  ? "Completed"
                  : "تقييم مكتمل"
                : isEn
                ? `Draft · Step ${currentIdx + 1}/${steps.length}`
                : `مسودة · خطوة ${currentIdx + 1}/${steps.length}`}
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetDraft}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-white cursor-pointer self-start sm:self-center"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? "New Assessment" : "حالة جديدة"}</span>
          </button>
        </div>

        {/* Clickable Stage Stepper */}
        <nav
          aria-label={isEn ? "Eligibility assessment steps" : "خطوات تقييم الأهلية"}
          className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pe-2 flex-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {steps.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => handleStepNavigation(s.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? "bg-[#1A73E8] text-white"
                    : completed
                    ? "bg-[#D3E3FD]/60 dark:bg-[#0E4B82]/60 text-[#202124] dark:text-[#C2E7FF]"
                    : "text-[#5F6368] dark:text-[#94ADC7] hover:bg-[#F1F3F4] dark:hover:bg-[#162C46]"
                }`}
              >
                <span className="sm:hidden">{s.short}</span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Stage 1: Select Assessment Type */}
        {step === 1 && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#202124] dark:text-[#E8F0F8]">
              {isEn ? "Select the pathway or recognition procedure to evaluate:" : "اختر المسار أو الإجراء المطلوب تقييمه:"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ASSESSMENT_PATH_CARDS.map((p) => {
                const selected = form.targetPath === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        targetPath: p.id,
                        targetDegreeId:
                          p.id === "fp_medio" || p.id === "fp_superior" ? "" : f.targetDegreeId,
                      }))
                    }
                    className={`p-3.5 rounded-xl border ${
                      isEn ? "text-left" : "text-right"
                    } space-y-1 transition-colors cursor-pointer min-h-[76px] ${
                      selected
                        ? "bg-[#D3E3FD]/55 dark:bg-[#0E4B82]/65 border-[#1A73E8] dark:border-[#8AB4F8]"
                        : "bg-[#F8F9FA] dark:bg-[#081726] border-[#E8EAED] dark:border-[#213D5D] hover:bg-[#E1E8F5]/50 dark:hover:bg-[#162C46]"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#202124] dark:text-[#E8F0F8]">
                      {isEn ? p.titleEn : p.titleAr}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                      {isEn ? p.descEn : p.descAr}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stage 2: Applicant Profile */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <AdminSelect
                inModal
                label={isEn ? "Country of Qualification" : "دولة صدور الشهادة"}
                value={form.countryId}
                onChange={(e) => setForm((f) => ({ ...f, countryId: e.target.value }))}
                options={EQUIVALENCY_COUNTRIES.map((c) => ({
                  value: c.id,
                  label: isEn ? `${getCountryNameEn(c)} (${c.nameEs})` : `${c.nameAr} (${c.nameEs})`,
                }))}
              />

              <div className="w-full space-y-1.5 font-gsc">
                <label
                  htmlFor="eligibility-applicant-age"
                  className="block text-xs font-semibold text-[#111827] dark:text-[#E8F0F8]"
                >
                  {isEn ? "Applicant Age (Years)" : "عمر المتقدم (بالسنوات)"}
                </label>
                <div
                  className={`flex items-center h-11 sm:h-10 rounded-xl bg-white dark:bg-[#162C46] border shadow-xs focus-within:ring-2 transition-all ${
                    validationError
                      ? "border-[#C5221F] focus-within:ring-[#C5221F]/30"
                      : "border-[#DADCE0] dark:border-[#213D5D] focus-within:ring-[#1A73E8]/30 dark:focus-within:ring-[#8AB4F8]/40"
                  }`}
                >
                  <input
                    id="eligibility-applicant-age"
                    type="number"
                    inputMode="numeric"
                    min={14}
                    max={85}
                    step={1}
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={validationError ? "eligibility-age-error" : undefined}
                    placeholder={isEn ? "e.g. 22" : "مثال: 22"}
                    value={form.age}
                    onChange={(e) => {
                      setValidationError("");
                      setForm((f) => ({ ...f, age: e.target.value }));
                    }}
                    className="w-full h-full px-3.5 text-[13px] bg-transparent border-0 text-[#202124] dark:text-[#E8F0F8] placeholder:text-[#5F6368] dark:placeholder:text-[#94ADC7] focus:outline-none"
                  />
                </div>
                {validationError && (
                  <p id="eligibility-age-error" role="alert" className="text-[11px] font-medium text-[#C5221F] dark:text-[#F28B82]">
                    {validationError}
                  </p>
                )}
              </div>
            </div>

            {showConditionsStep && (
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs text-[#202124] dark:text-[#E8F0F8] py-1">
                <input
                  type="checkbox"
                  checked={form.needsStudentVisa}
                  onChange={(e) => setForm((f) => ({ ...f, needsStudentVisa: e.target.checked }))}
                  className="w-4 h-4 rounded border-[#DADCE0]"
                />
                <span>{isEn ? "Applicant requires a Student Visa / Residence (RD 1155/2024)" : "المتقدم يحتاج تأشيرة أو إقامة دراسة (RD 1155/2024)"}</span>
              </label>
            )}
          </div>
        )}

        {/* Stage 3: Qualification & Background */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <AdminSelect
                inModal
                label={isEn ? "Highest Completed Qualification" : "أعلى مؤهل حالي مكتمل"}
                value={form.qualification}
                onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
                options={[
                  { value: "eso", label: isEn ? "Lower Secondary / 4º ESO" : "إعدادي / 4º ESO" },
                  { value: "bachillerato", label: isEn ? "High School / Bachillerato" : "ثانوية عامة / Bachillerato" },
                  { value: "fp_medio", label: isEn ? "Intermediate Vocational (FP Grado Medio)" : "تكوين مهني متوسط (Grado Medio)" },
                  { value: "bachelor", label: isEn ? "Bachelor's Degree (Grado)" : "بكالوريوس جامعي (Grado)" },
                  { value: "master", label: isEn ? "Master's Degree (Máster)" : "ماجستير جامعي (Máster)" },
                ]}
              />

              <AdminSelect
                inModal
                label={isEn ? "Language Proficiency (Spanish / Programme)" : "مستوى اللغة (الإسبانية / لغة البرنامج)"}
                value={form.languageLevel}
                onChange={(e) => setForm((f) => ({ ...f, languageLevel: e.target.value }))}
                options={[
                  { value: "none_a1", label: isEn ? "Beginner (A0–A1)" : "مبتدئ (A0–A1)" },
                  { value: "a2", label: isEn ? "Elementary (A2)" : "أساسي (A2)" },
                  { value: "b1", label: isEn ? "Intermediate (B1)" : "متوسط (B1)" },
                  { value: "b2", label: isEn ? "Upper Intermediate (B2)" : "فوق المتوسط (B2)" },
                  { value: "c1", label: isEn ? "Advanced (C1)" : "متقدم (C1)" },
                ]}
              />

              {showDegreeOptions && (
                <AdminSelect
                  inModal
                  label={isEn ? "Target Degree Field (Optional)" : "التخصص المستهدف (اختياري)"}
                  value={form.targetDegreeId}
                  onChange={(e) => {
                    const deg = DEGREE_PROGRAMS_CATALOG.find((d) => d.id === e.target.value);
                    setForm((f) => ({
                      ...f,
                      targetDegreeId: e.target.value,
                      isRegulatedTarget: Boolean(deg?.isRegulated),
                    }));
                  }}
                  options={[
                    {
                      value: "",
                      label: isEn ? "General assessment (no specific degree)" : "تقييم عام بدون تخصص محدد",
                    },
                    ...DEGREE_PROGRAMS_CATALOG.map((d) => ({
                      value: d.id,
                      label: isEn
                        ? `${DEGREE_EN_MAP[d.id]?.titleEn || d.titleEs}${d.isRegulated ? " (Regulated)" : ""}`
                        : `${d.titleAr}${d.isRegulated ? " (منظم)" : ""}`,
                    })),
                  ]}
                />
              )}
            </div>

            {showDegreeOptions && (
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs text-[#202124] dark:text-[#E8F0F8] py-1">
                <input
                  type="checkbox"
                  checked={form.isRegulatedTarget}
                  onChange={(e) => setForm((f) => ({ ...f, isRegulatedTarget: e.target.checked }))}
                  className="w-4 h-4 rounded border-[#DADCE0]"
                />
                <span>{isEn ? "Statutorily Regulated Profession in Spain" : "مهنة منظمة قانوناً في إسبانيا"}</span>
              </label>
            )}
          </div>
        )}

        {/* Stage 4: Study Conditions (Conditional — only for academic/FP enrolment pathways) */}
        {step === 4 && showConditionsStep && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <AdminSelect
              inModal
              label={isEn ? "Preferred Spanish Region" : "الإقليم المفضل في إسبانيا"}
              value={form.regionId}
              onChange={(e) => setForm((f) => ({ ...f, regionId: e.target.value }))}
              options={Object.values(REGIONAL_ADMISSION_CALENDARS_2026).map((cal) => ({
                value: cal.id,
                label: isEn ? cal.nameEs : `${cal.nameAr} (${cal.nameEs})`,
              }))}
            />

            <AdminSelect
              inModal
              label={isEn ? "Target Attendance Modality" : "نمط الحضور المستهدف"}
              value={form.modality}
              onChange={(e) => setForm((f) => ({ ...f, modality: e.target.value }))}
              options={[
                { value: "presencial", label: isEn ? "Full On-Campus (Presencial)" : "حضوري كامل (Presencial)" },
                { value: "semipresencial_50", label: isEn ? "Hybrid >= 50% On-Campus" : "هجين >= 50% حضوري" },
                { value: "online", label: isEn ? "100% Online / Distance" : "عن بُعد / أونلاين (Online 100%)" },
              ]}
            />
          </div>
        )}

        {/* Stage 5: Review Entered Answers Before Calculating */}
        {step === 5 && (
          <div className="space-y-3 text-xs">
            <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
              {isEn ? "Review Applicant Details Before Evaluation" : "مراجعة البيانات المدخلة قبل إصدار التقييم"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  editStep: 1,
                  title: isEn ? "Assessment Type" : "نوع المسار",
                  items: [labels.pathway],
                },
                {
                  editStep: 2,
                  title: isEn ? "Applicant Profile" : "ملف المتقدم",
                  items: [
                    `${isEn ? "Country:" : "الدولة:"} ${assessment.countrySummary}`,
                    `${isEn ? "Age:" : "العمر:"} ${form.age}`,
                    ...(showConditionsStep
                      ? [
                          form.needsStudentVisa
                            ? isEn
                              ? "Student Visa required"
                              : "يحتاج تأشيرة دراسة"
                            : isEn
                            ? "Already legal resident / no visa needed"
                            : "لا يحتاج تأشيرة دراسة",
                        ]
                      : []),
                  ],
                },
                {
                  editStep: 3,
                  title: isEn ? "Education & Language" : "التعليم واللغة",
                  items: [
                    `${isEn ? "Qualification:" : "المؤهل:"} ${labels.qualification}`,
                    `${isEn ? "Language:" : "اللغة:"} ${labels.language}`,
                    ...(showDegreeOptions
                      ? [
                          `${isEn ? "Degree:" : "التخصص:"} ${labels.degree}`,
                          ...(form.isRegulatedTarget
                            ? [isEn ? "Regulated Profession: Yes" : "مهنة منظمة: نعم"]
                            : []),
                        ]
                      : []),
                  ],
                },
                ...(showConditionsStep
                  ? [
                      {
                        editStep: 4,
                        title: isEn ? "Study Conditions" : "شروط الدراسة",
                        items: [
                          `${isEn ? "Region:" : "الإقليم:"} ${labels.region}`,
                          `${isEn ? "Modality:" : "النمط:"} ${labels.modality}`,
                        ],
                      },
                    ]
                  : []),
              ].map((block) => (
                <div
                  key={block.title}
                  className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#081726] flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">{block.title}</div>
                    {block.items.map((line) => (
                      <div key={line} className="text-[#5F6368] dark:text-[#94ADC7]">
                        {line}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(block.editStep)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>{isEn ? "Edit" : "تعديل"}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Controls Bar for Steps 1..5 */}
        {step < 6 && (
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E8EAED] dark:border-[#213D5D]">
            <div>
              {step > 1 && (
                <AdminButton
                  variant="secondary"
                  size="md"
                  icon={isEn ? ArrowLeft : ArrowRight}
                  onClick={handleBack}
                >
                  {isEn ? "Back" : "السابق"}
                </AdminButton>
              )}
            </div>
            <AdminButton variant="primary" size="md" onClick={handleNext}>
              {step === 5
                ? isEn
                  ? "Evaluate Eligibility"
                  : "إصدار التقييم"
                : isEn
                ? "Continue"
                : "التالي"}
            </AdminButton>
          </div>
        )}

        {/* Completed Assessment Top Summary Strip (Step 6) */}
        {step === 6 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368] dark:text-[#94ADC7]">
            <div>
              {labels.pathway} · {assessment.countrySummary}
              {form.age ? ` · ${isEn ? `Age ${form.age}` : `${form.age} سنة`}` : ""}
              {` · ${displayDate}`}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AdminButton variant="secondary" size="sm" icon={Pencil} onClick={() => setStep(5)}>
                {isEn ? "Edit Answers" : "تعديل البيانات"}
              </AdminButton>
              <AdminButton variant="primary" size="sm" icon={Copy} onClick={copyAssessment}>
                {isEn ? "Copy Summary" : "نسخ التقييم"}
              </AdminButton>
              <AdminButton variant="secondary" size="sm" icon={FileDown} onClick={exportAssessmentPdf}>
                PDF
              </AdminButton>
            </div>
          </div>
        )}
      </AdminCard>

      {/* Step 6: Structured Assessment Result (Non-scrollable on desktop, single-column on mobile) */}
      {step === 6 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <AdminCard className="lg:col-span-7 p-4 sm:p-5 space-y-4">
            {/* Primary Outcome + Evaluated Factors */}
            <div className={`p-3.5 rounded-xl flex items-start gap-2.5 ${outcomeTone}`}>
              {assessment.outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : assessment.outcome === ELIGIBILITY_OUTCOMES.CONDITIONAL ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <HelpCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="text-sm font-bold">{assessment.outcomeLabel}</div>
                {assessment.reasons.length > 0 && (
                  <div className="text-xs text-[#3C4043] dark:text-[#E8F0F8]">
                    {assessment.reasons.join(" · ")}
                  </div>
                )}
              </div>
            </div>

            {/* Conditions Satisfied */}
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                {isEn ? "Conditions Evaluated & Verified Rules" : "الشروط المستوفاة والحقائق المطبَّقة"}
              </div>
              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#081726] divide-y divide-[#E8EAED] dark:divide-[#213D5D]">
                {assessment.verifiedFacts.map((fact) => (
                  <div key={fact} className="px-3 py-2 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#137333] dark:text-[#81C995] shrink-0 mt-0.5" />
                    <span>{fact}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Unmet Conditions, Obstacles & Manual Review Risks */}
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-[#C5221F] dark:text-[#F28B82]">
                {isEn
                  ? "Unmet Conditions, Obstacles & Manual Review Factors"
                  : "الشروط غير المستوفاة والتحديات التي تتطلب معالجة"}
              </div>
              {assessment.obstacles.length > 0 ? (
                <div className="rounded-xl bg-[#FCE8E6]/60 dark:bg-[#3C1E1E] divide-y divide-[#C5221F]/15 dark:divide-[#F28B82]/15 text-[#C5221F] dark:text-[#F28B82]">
                  {assessment.obstacles.map((obs) => (
                    <div key={obs} className="px-3 py-2">
                      • {obs}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-2.5 rounded-xl bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]">
                  {isEn
                    ? "No blocking statutory or consular obstacles identified from entered answers."
                    : "لم تُرصد عوائق قانونية أو قنصلية حادة بناءً على البيانات المدخلة."}
                </div>
              )}
            </div>
          </AdminCard>

          <AdminCard className="lg:col-span-5 p-4 sm:p-5 space-y-4 text-xs">
            {/* Required Documents & Missing Information */}
            <div className="space-y-1.5">
              <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                {isEn ? "Required Documentation & Missing Steps" : "الأوراق والخطوات المطلوبة"}
              </div>
              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#081726] divide-y divide-[#E8EAED] dark:divide-[#213D5D]">
                {assessment.missingDocs.map((doc) => (
                  <div key={doc} className="px-3 py-2">
                    • {doc}
                  </div>
                ))}
              </div>
            </div>

            {/* Regional Timeline */}
            <div className="p-3 rounded-xl bg-[#E8F0FE] dark:bg-[#0E4B82]/45 text-[#1967D2] dark:text-[#C2E7FF] space-y-1">
              <div className="font-bold">
                {isEn ? "Regional Admission Timeline" : "موقف المواعيد الإقليمية"}
              </div>
              <div className="text-[#3C4043] dark:text-[#E8F0F8]">{assessment.deadlineNote}</div>
            </div>

            {/* Sources */}
            {assessment.sources.length > 0 && (
              <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#081726] space-y-1.5 text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                  {isEn ? "Reference Sources" : "المصادر المرجعية"}
                </div>
                {assessment.sources.map((s) => (
                  <div key={s} className="flex items-start gap-1 break-all">
                    <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                    <bdi dir="ltr">{s}</bdi>
                  </div>
                ))}
              </div>
            )}

            {/* Non-Guarantee Preliminary Notice */}
            <div className="p-3 rounded-xl border border-[#DADCE0] dark:border-[#213D5D] text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
              {assessment.preliminaryNotice}
            </div>
          </AdminCard>
        </div>
      )}
    </div>
  );
}
