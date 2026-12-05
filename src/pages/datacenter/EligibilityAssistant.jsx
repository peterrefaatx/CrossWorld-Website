import React, { useMemo, useState } from "react";
import { CheckCircle2, AlertTriangle, HelpCircle, ExternalLink, Copy } from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { EQUIVALENCY_COUNTRIES } from "@/data/datacenter/equivalencyCountries";
import { DEGREE_PROGRAMS_CATALOG, REGIONAL_ADMISSION_CALENDARS_2026 } from "@/data/datacenter/universitiesData";
import { evaluateApplicantEligibility, ELIGIBILITY_OUTCOMES } from "./eligibilityEngine";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { DEGREE_EN_MAP, getCountryNameEn } from "./dcI18n";

export default function EligibilityAssistant() {
  const { lang, isEn } = useDataCenterStore();
  const [form, setForm] = useState({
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
  });

  const assessment = useMemo(
    () => evaluateApplicantEligibility({ ...form, lang }),
    [form, lang]
  );

  const outcomeTone = {
    [ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE]:
      "bg-[#E6F4EA] dark:bg-[#1E8E3E]/20 text-[#137333] dark:text-[#81C995]",
    [ELIGIBILITY_OUTCOMES.CONDITIONAL]:
      "bg-[#FEF7E0] dark:bg-[#3F2E12] text-[#B06000] dark:text-[#FDD663]",
    [ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT]:
      "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
  }[assessment.outcome];

  const copyAssessment = () => {
    const text = formatClipboardMessage({
      lang,
      title: isEn
        ? `Preliminary Eligibility Assessment — ${assessment.countrySummary}`
        : `تقييم الأهلية الأولي — ${assessment.countrySummary}`,
      subtitle: isEn
        ? `Preliminary Outcome: ${assessment.outcomeLabel}${form.age ? ` | Age: ${form.age}` : ""}`
        : `النتيجة الأولية: ${assessment.outcomeLabel}${form.age ? ` | العمر: ${form.age} سنة` : ""}`,
      sections: [
        {
          heading: isEn ? "Verified Facts & Reasons" : "الأسباب والحقائق الموثقة",
          lines: [...assessment.reasons, ...assessment.verifiedFacts],
        },
        {
          heading: isEn ? "Required Documents & Legalization" : "الوثائق والتصديقات المطلوبة",
          lines: assessment.missingDocs,
        },
        ...(assessment.obstacles.length
          ? [
              {
                heading: isEn ? "Key Risks & Obstacles to Address" : "نقاط الانتباه والعقبات المحتملة",
                lines: assessment.obstacles,
              },
            ]
          : []),
        {
          heading: isEn ? "Admission Cycle & Notice" : "موقف المواعيد",
          lines: [assessment.deadlineNote, assessment.preliminaryNotice],
        },
      ],
    });
    navigator.clipboard?.writeText(text);
    toast.success(
      isEn ? "Eligibility assessment copied for client" : "تم نسخ ملخص تقييم الأهلية للعميل"
    );
  };

  return (
    <div className="space-y-4">
      <AdminCard className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn
                ? "Applicant Eligibility Assistant"
                : "مساعد تقييم أهلية المتقدم (Applicant Eligibility Assistant)"}
            </h2>
          </div>
          <AdminButton variant="outline" size="sm" icon={Copy} onClick={copyAssessment}>
            {isEn ? "Copy Assessment for Client" : "نسخ التقييم للعميل"}
          </AdminButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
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
              className="block text-xs font-semibold text-[#111827] dark:text-[#E8EAED]"
            >
              {isEn ? "Applicant Age (Years)" : "عمر المتقدم (بالسنوات)"}
            </label>
            <div className="flex items-center h-10 rounded-xl bg-white dark:bg-[#303134] border border-[#DADCE0] dark:border-[#3C4043] shadow-xs focus-within:ring-2 focus-within:ring-[#1A73E8]/30 dark:focus-within:ring-[#8AB4F8]/40 transition-all">
              <input
                id="eligibility-applicant-age"
                type="number"
                min={14}
                max={85}
                step={1}
                placeholder={isEn ? "e.g. 22" : "مثال: 22"}
                value={form.age}
                onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                className="w-full h-full px-3.5 text-[13px] bg-transparent border-0 text-[#202124] dark:text-[#E8EAED] placeholder:text-[#5F6368] dark:placeholder:text-[#9AA0A6] focus:outline-none"
              />
            </div>
          </div>

          <AdminSelect
            inModal
            label={isEn ? "Applicant Current Qualification" : "المؤهل الحالي للمتقدم"}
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
            label={isEn ? "Target Pathway in Spain" : "المسار المطلوب في إسبانيا"}
            value={form.targetPath}
            onChange={(e) => setForm((f) => ({ ...f, targetPath: e.target.value }))}
            options={[
              { value: "grado", label: isEn ? "University Bachelor's (Grado)" : "بكالوريوس جامعي (Grado)" },
              { value: "master", label: isEn ? "University Master's (Máster)" : "ماجستير جامعي (Máster)" },
              { value: "fp_medio", label: isEn ? "Intermediate FP (Grado Medio)" : "تكوين مهني متوسط (FP Medio)" },
              { value: "fp_superior", label: isEn ? "Higher FP (Grado Superior)" : "تكوين مهني عالي (FP Superior)" },
              { value: "homologacion", label: isEn ? "University Degree Homologación" : "معادلة شهادة جامعية (Homologación)" },
            ]}
          />

          <AdminSelect
            inModal
            label={isEn ? "Preferred Spanish Region" : "الإقليم المفضل"}
            value={form.regionId}
            onChange={(e) => setForm((f) => ({ ...f, regionId: e.target.value }))}
            options={Object.values(REGIONAL_ADMISSION_CALENDARS_2026).map((cal) => ({
              value: cal.id,
              label: isEn ? cal.nameEs : `${cal.nameAr} (${cal.nameEs})`,
            }))}
          />

          <AdminSelect
            inModal
            label={isEn ? "Language Level (Spanish / Programme)" : "مستوى اللغة (إسباني / لغة الدراسة)"}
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

          <AdminSelect
            inModal
            label={isEn ? "Target Degree (Optional)" : "تخصص مستهدف (اختياري)"}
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
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs pt-0.5">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#202124] dark:text-[#E8EAED]">
            <input
              type="checkbox"
              checked={form.needsStudentVisa}
              onChange={(e) => setForm((f) => ({ ...f, needsStudentVisa: e.target.checked }))}
              className="rounded border-[#DADCE0]"
            />
            <span>{isEn ? "Requires Student Visa / Residence" : "يحتاج تأشيرة / إقامة دراسة"}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#202124] dark:text-[#E8EAED]">
            <input
              type="checkbox"
              checked={form.isRegulatedTarget}
              onChange={(e) => setForm((f) => ({ ...f, isRegulatedTarget: e.target.checked }))}
              className="rounded border-[#DADCE0]"
            />
            <span>{isEn ? "Statutorily Regulated Profession" : "تخصص / مهنة منظمة قانوناً"}</span>
          </label>
        </div>
      </AdminCard>

      {/* Assessment Result */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <AdminCard className="lg:col-span-7 p-4 sm:p-5 space-y-4">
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
              <div className="text-xs">{assessment.reasons[0]}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn ? "Verified Rules Applied to Case" : "الحقائق الموثقة المطبَّقة على الحالة"}
            </div>
            {assessment.verifiedFacts.map((fact) => (
              <div key={fact} className="p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#202124]">
                • {fact}
              </div>
            ))}
          </div>

          {assessment.obstacles.length > 0 && (
            <div className="space-y-2 text-xs">
              <div className="font-bold text-[#C5221F] dark:text-[#F28B82]">
                {isEn ? "Obstacles & Risks Requiring Resolution" : "التحديات والمخاطر التي يلزم معالجتها"}
              </div>
              {assessment.obstacles.map((obs) => (
                <div key={obs} className="p-2.5 rounded-xl bg-[#FCE8E6]/60 dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]">
                  • {obs}
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard className="lg:col-span-5 p-4 sm:p-5 space-y-4 text-xs">
          <div className="space-y-2">
            <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn ? "Required Documents & Legalization" : "الأوراق والتصديقات المطلوبة"}
            </div>
            <div className="space-y-1.5">
              {assessment.missingDocs.map((doc) => (
                <div key={doc} className="p-2 rounded-lg bg-[#F8F9FA] dark:bg-[#202124]">
                  • {doc}
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#E8F0FE] dark:bg-[#004A77]/40 text-[#1967D2] dark:text-[#C2E7FF] space-y-1">
            <div className="font-bold">
              {isEn ? "Regional Admission Timeline" : "موقف المواعيد الإقليمية"}
            </div>
            <div>{assessment.deadlineNote}</div>
          </div>

          <div className="p-3 rounded-xl bg-[#F8F9FA] dark:bg-[#202124] space-y-1.5 text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
            <div className="font-bold text-[#202124] dark:text-[#E8EAED]">
              {isEn ? "Official Sources" : "المصادر المرجعية"}
            </div>
            {assessment.sources.map((s) => (
              <div key={s} className="flex items-start gap-1 break-all">
                <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-[#1A73E8] dark:text-[#8AB4F8]" />
                <bdi dir="ltr">{s}</bdi>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl border border-[#DADCE0] dark:border-[#3C4043] text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
            {assessment.preliminaryNotice}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
