import React, { useMemo, useState, useEffect } from "react";
import {
  Calculator,
  Landmark,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Copy,
  FileDown,
  RotateCcw,
  Sparkles,
  Search,
  Info,
  Globe2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminCard, AdminButton, AdminSelect } from "@/components/admin";
import { DEGREE_PROGRAMS_CATALOG } from "@/data/datacenter/universitiesData";
import { FP_FAMILIAS_26, FP_CYCLES_CATALOG } from "@/data/datacenter/fpData";
import {
  COUNTRY_CUTOFF_PROFILES,
  COMING_COUNTRIES_ROADMAP,
  ALL_SPAIN_REGIONAL_RULES,
  PCE_SUBJECTS,
  TRACK_OPTIONS,
  CUTOFFS_METADATA,
  getDegreeCutoffSpec,
} from "@/data/datacenter/cutoffsData";
import {
  convertRawScoreToNmb,
  evaluateUniversityCutoff,
  evaluateFpCutoff,
  getPceSubjectWeightForDegree,
} from "./cutoffEngine";
import { exportConsultationPdf } from "./exportConsultationPdf";
import { useDataCenterStore, formatClipboardMessage } from "./useDataCenterStore";
import { DEGREE_EN_MAP } from "./dcI18n";

const STORAGE_KEY = "cw_dc_cutoffs_v1";

const UK_GRADE_OPTIONS = ["A*", "A", "B", "C", "D", "E"];

const STATUS_BADGE_CLASSES = {
  strong: "bg-[#E6F4EA] dark:bg-[#133822] text-[#137333] dark:text-[#81C995]",
  competitive: "bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF]",
  conditional: "bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663]",
  stretch: "bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663]",
  restricted: "bg-[#FEF7E0] dark:bg-[#3B3014] text-[#B06000] dark:text-[#FDD663]",
  low: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
  blocked: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
  ineligible: "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82]",
  info: "bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7]",
};

const TIER_LABELS = {
  very_high: { ar: "تنافس عالٍ جداً", en: "Very High Demand" },
  high: { ar: "تنافس مرتفع", en: "High Demand" },
  moderate: { ar: "تنافس متوسط", en: "Moderate Demand" },
  accessible: { ar: "أكثر مرونة", en: "More Accessible" },
};

const DEFAULT_STATE = {
  sector: "university", // "university" | "fp"
  countryId: "egipto",
  certificateId: "eg_thanaweya_new",
  rawValue: "288",
  studentTrackId: "ciencias_salud",
  ukMode: "alevels",
  ukGrades: ["A", "A", "B"],
  ukHasFullAlevels: true,
  usScaleMode: "gpa",
  usExtraTest: "pce",
  regionId: "madrid",
  degreeId: "medicina",
  familiaId: "san",
  fpCycleId: "higiene_bucodental",
  homologacionStatus: "resolved",
  pceFormulaMode: "auto",
  customTargetCutoff: "",
  pceEntries: [
    { subjectId: "biologia", score: "8.5" },
    { subjectId: "quimica", score: "8.5" },
    { subjectId: "matematicas_ii", score: "7.5" },
    { subjectId: "ingles", score: "8.0" },
  ],
};

function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_STATE;
}

const inputCls =
  "w-full h-10 px-3 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] border border-[#DADCE0] dark:border-[#24446B] text-xs sm:text-[13px] font-medium text-[#202124] dark:text-[#E8F0F8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8] dark:focus:ring-[#8AB4F8]";

const labelCls = "block text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7] mb-1.5";

export default function CutoffsCalculator() {
  const { lang, isEn } = useDataCenterStore();
  const [state, setState] = useState(loadDraft);
  const [matrixFilter, setMatrixFilter] = useState("all"); // "all" | "favorable" | "flexible"
  const [matrixSearch, setMatrixSearch] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const activeCountry = useMemo(
    () => COUNTRY_CUTOFF_PROFILES.find((c) => c.id === state.countryId) || COUNTRY_CUTOFF_PROFILES[0],
    [state.countryId]
  );

  const activeCert = useMemo(
    () => activeCountry.certificates.find((c) => c.id === state.certificateId) || activeCountry.certificates[0],
    [activeCountry, state.certificateId]
  );

  const activeDegree = useMemo(
    () => DEGREE_PROGRAMS_CATALOG.find((d) => d.id === state.degreeId) || DEGREE_PROGRAMS_CATALOG[0],
    [state.degreeId]
  );

  const activeDegreeSpec = useMemo(() => getDegreeCutoffSpec(activeDegree), [activeDegree]);

  const gradoPrograms = useMemo(
    () => DEGREE_PROGRAMS_CATALOG.filter((d) => !getDegreeCutoffSpec(d).isPostgraduate),
    []
  );

  const familyCycles = useMemo(
    () => FP_CYCLES_CATALOG.filter((c) => c.familiaId === state.familiaId),
    [state.familiaId]
  );

  const conversion = useMemo(
    () =>
      convertRawScoreToNmb({
        countryId: state.countryId,
        certificateId: state.certificateId,
        rawValue: state.rawValue,
        ukMode: state.ukMode,
        ukGrades: state.ukGrades,
        ukHasFullAlevels: state.ukHasFullAlevels,
        usScaleMode: state.usScaleMode,
        usExtraTest: state.usExtraTest,
      }),
    [
      state.countryId,
      state.certificateId,
      state.rawValue,
      state.ukMode,
      state.ukGrades,
      state.ukHasFullAlevels,
      state.usScaleMode,
      state.usExtraTest,
    ]
  );

  const uniResult = useMemo(
    () =>
      evaluateUniversityCutoff({
        conversion,
        regionId: state.regionId,
        degree: activeDegree,
        studentTrackId: state.studentTrackId,
        pceEntries: state.pceEntries,
        pceFormulaMode: state.pceFormulaMode,
        customTargetCutoff: state.customTargetCutoff,
      }),
    [
      conversion,
      state.regionId,
      activeDegree,
      state.studentTrackId,
      state.pceEntries,
      state.pceFormulaMode,
      state.customTargetCutoff,
    ]
  );

  const fpResult = useMemo(
    () =>
      evaluateFpCutoff({
        conversion,
        regionId: state.regionId,
        familiaId: state.familiaId,
        studentTrackId: state.studentTrackId,
        homologacionStatus: state.homologacionStatus,
        customTargetCutoff: state.customTargetCutoff,
      }),
    [
      conversion,
      state.regionId,
      state.familiaId,
      state.studentTrackId,
      state.homologacionStatus,
      state.customTargetCutoff,
    ]
  );

  // Evaluate ALL 19 regions simultaneously for the All-Regions Matrix
  const allRegionsEvaluated = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    return ALL_SPAIN_REGIONAL_RULES.map((reg) => {
      const evalRes =
        state.sector === "university"
          ? evaluateUniversityCutoff({
              conversion,
              regionId: reg.id,
              degree: activeDegree,
              studentTrackId: state.studentTrackId,
              pceEntries: state.pceEntries,
              pceFormulaMode: state.pceFormulaMode,
              customTargetCutoff: state.customTargetCutoff,
            })
          : evaluateFpCutoff({
              conversion,
              regionId: reg.id,
              familiaId: state.familiaId,
              studentTrackId: state.studentTrackId,
              homologacionStatus: state.homologacionStatus,
              customTargetCutoff: state.customTargetCutoff,
            });
      return { region: reg, evalRes };
    }).filter(({ region, evalRes }) => {
      if (q) {
        const hay = `${region.nameAr} ${region.nameEs} ${region.nameEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (matrixFilter === "favorable") {
        return evalRes.statusKey === "strong" || evalRes.statusKey === "competitive";
      }
      if (matrixFilter === "flexible") {
        return state.sector === "university"
          ? !region.university.requiresModalidad || region.university.competitivenessTier === "accessible"
          : !region.fp.modalidadVinculadaPriority;
      }
      return true;
    });
  }, [
    matrixSearch,
    matrixFilter,
    state.sector,
    state.studentTrackId,
    state.pceEntries,
    state.pceFormulaMode,
    state.customTargetCutoff,
    state.familiaId,
    state.homologacionStatus,
    conversion,
    activeDegree,
  ]);

  const handleCertificateChange = (nextCertId) => {
    const cert = activeCountry.certificates.find((c) => c.id === nextCertId) || activeCountry.certificates[0];
    setState((prev) => ({
      ...prev,
      certificateId: nextCertId,
      rawValue: String(cert.defaultVal),
      usScaleMode: cert.inputMode === "us_gpa" ? "gpa" : prev.usScaleMode,
    }));
  };

  const handleDegreeChange = (nextDegId) => {
    const deg = DEGREE_PROGRAMS_CATALOG.find((d) => d.id === nextDegId);
    const spec = deg ? getDegreeCutoffSpec(deg) : null;
    setState((prev) => {
      if (!spec || spec.isPostgraduate) return { ...prev, degreeId: nextDegId };
      // Smartly update top 2 PCE slots to match 0.2 weights while keeping existing scores
      const s0 = spec.weight02[0] || prev.pceEntries[0]?.subjectId;
      const s1 = spec.weight02[1] || spec.weight01[0] || prev.pceEntries[1]?.subjectId;
      const nextEntries = prev.pceEntries.map((entry, idx) => {
        if (idx === 0 && s0) return { ...entry, subjectId: s0 };
        if (idx === 1 && s1) return { ...entry, subjectId: s1 };
        return entry;
      });
      return {
        ...prev,
        degreeId: nextDegId,
        studentTrackId: spec.trackId || prev.studentTrackId,
        pceEntries: nextEntries,
      };
    });
  };

  const handleApplyBestWeights = () => {
    const w02 = activeDegreeSpec.weight02 || [];
    const w01 = activeDegreeSpec.weight01 || [];
    const suggested = [
      w02[0] || "matematicas_ii",
      w02[1] || w01[0] || "fisica",
      w01[0] && w01[0] !== w02[1] ? w01[0] : "lengua",
      "ingles",
    ];
    setState((prev) => ({
      ...prev,
      pceEntries: prev.pceEntries.map((item, idx) => ({
        ...item,
        subjectId: suggested[idx] || item.subjectId,
      })),
    }));
    toast.success(isEn ? "Applied optimal PCE subjects for selected degree" : "تم ضبط أفضل مواد PCE للتخصص المختار");
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    toast.success(isEn ? "Calculator reset to defaults" : "تمت إعادة تعيين الحاسبة");
  };

  const buildReportSections = () => {
    const isUni = state.sector === "university";
    const reg = isUni ? uniResult.region : fpResult.region;
    const degTitle = DEGREE_EN_MAP[activeDegree.id] && isEn ? DEGREE_EN_MAP[activeDegree.id] : activeDegree.titleAr;
    const fam = FP_FAMILIAS_26.find((f) => f.id === state.familiaId);

    const commonLines = [
      `${isEn ? "Country & Certificate:" : "الدولة والشهادة:"} ${isEn ? activeCountry.nameEn : activeCountry.nameAr} — ${isEn ? activeCert.nameEn : activeCert.nameAr}`,
      `${isEn ? "Original Grade:" : "الدرجة الأصلية:"} ${activeCert.inputMode === "uk_alevel" && state.ukMode === "alevels" ? `${state.ukGrades.join(" / ")} (${conversion.ucasTotal} UCAS)` : state.rawValue}`,
      `${isEn ? "Estimated NMB (/10):" : "المعدل الإسباني التقديري NMB (/10):"} ${conversion.nmb.toFixed(2)} / 10`,
      `${isEn ? "Target Spanish Region:" : "الإقليم الإسباني المستهدف:"} ${isEn ? reg.nameEn : reg.nameAr} (${reg.nameEs})`,
    ];

    if (isUni) {
      return [
        { heading: isEn ? "Applicant Academic Profile" : "بيانات الطالب والمعدل المحول", lines: commonLines },
        {
          heading: isEn ? "Public University Score Breakdown (/14)" : "تفصيل مجموع الجامعة الحكومية (/14)",
          lines: [
            `${isEn ? "Target Degree:" : "التخصص المستهدف:"} ${degTitle}`,
            `${isEn ? "Base Access (/10):" : "درجة الدخول الأساسية (/10):"} ${uniResult.baseAccess?.toFixed(2) || "-"}`,
            `${isEn ? "Weighted PCE Bonus (/4):" : "إضافات PCE الموزونة (/4):"} +${uniResult.bonusSum?.toFixed(2) || "0.00"}`,
            `${isEn ? "Estimated Admission Score:" : "مجموع التنسيق التقديري:"} ${uniResult.admissionScore?.toFixed(2) || "-"} / 14.00`,
            `${isEn ? "Regional Reference Range:" : "نطاق تنسيق الإقليم الاسترشادي:"} ${uniResult.targetRange?.low} – ${uniResult.targetRange?.high}`,
            `${isEn ? "Assessment:" : "التقييم:"} ${isEn ? uniResult.statusEn : uniResult.statusAr}`,
          ],
        },
        {
          heading: isEn ? "Regional Rules & Portal" : "قواعد الإقليم وبوابة التقديم",
          lines: [
            isEn ? reg.university.noteEn : reg.university.noteAr,
            `${reg.university.portalName}: ${reg.university.portalUrl}`,
            isEn ? CUTOFFS_METADATA.disclaimerEn : CUTOFFS_METADATA.disclaimerAr,
          ],
        },
      ];
    }

    return [
      { heading: isEn ? "Applicant Academic Profile" : "بيانات الطالب والمعدل المحول", lines: commonLines },
      {
        heading: isEn ? "Public FP Evaluation (/10)" : "تقييم التكوين المهني الحكومي FP (/10)",
        lines: [
          `${isEn ? "FP Family:" : "العائلة المهنية:"} ${fam ? (isEn ? fam.nameEs : `${fam.nameAr} (${fam.nameEs})`) : state.familiaId}`,
          `${isEn ? "Converted FP Score:" : "درجة المفاضلة المحولة:"} ${fpResult.fpScore.toFixed(2)} / 10.00`,
          `${isEn ? "Indicative Range:" : "نطاق التنسيق الاسترشادي بالإقليم:"} ${fpResult.targetRange.low} – ${fpResult.targetRange.high}`,
          `${isEn ? "Homologación Status:" : "حالة المعادلة:"} ${state.homologacionStatus}`,
          fpResult.priorityNoticeAr,
          `${isEn ? "Assessment:" : "التقييم:"} ${isEn ? fpResult.statusEn : fpResult.statusAr}`,
        ],
      },
      {
        heading: isEn ? "Regional FP Rules & Portal" : "قواعد FP في الإقليم وبوابة التقديم",
        lines: [
          `${isEn ? "Quotas (Cupos):" : "الحصص:"} ${reg.fp.cuposSummaryAr}`,
          reg.fp.volantePolicyAr,
          reg.fp.portalUrl,
          isEn ? CUTOFFS_METADATA.disclaimerEn : CUTOFFS_METADATA.disclaimerAr,
        ],
      },
    ];
  };

  const handleCopySummary = () => {
    const text = formatClipboardMessage({
      lang,
      title: isEn ? "CrossWorld Admission & Cutoff Estimate" : "حاسبة التنسيق والقبول — كروس وورلد",
      subtitle:
        state.sector === "university"
          ? `${uniResult.admissionScore?.toFixed(2) || conversion.nmb.toFixed(2)} / 14 · ${isEn ? uniResult.region.nameEn : uniResult.region.nameAr}`
          : `${fpResult.fpScore.toFixed(2)} / 10 · ${isEn ? fpResult.region.nameEn : fpResult.region.nameAr}`,
      sections: buildReportSections(),
    });
    navigator.clipboard?.writeText(text);
    toast.success(isEn ? "Cutoff summary copied for client" : "تم نسخ ملخص التنسيق للعميل");
  };

  const handleExportPdf = () => {
    exportConsultationPdf({
      lang,
      title: isEn ? "CrossWorld Admission Cutoff Report" : "تقرير حاسبة التنسيق والقبول — إسبانيا",
      subtitle:
        state.sector === "university"
          ? `${isEn ? uniResult.region.nameEn : uniResult.region.nameAr} · ${uniResult.admissionScore?.toFixed(2) || "-"} / 14`
          : `${isEn ? fpResult.region.nameEn : fpResult.region.nameAr} · ${fpResult.fpScore.toFixed(2)} / 10`,
      fileNamePrefix: `cutoff_${state.sector}_${state.regionId}`,
      sections: buildReportSections(),
    });
  };

  const activeRegionObj = state.sector === "university" ? uniResult.region : fpResult.region;
  const activeStatusKey = state.sector === "university" ? uniResult.statusKey : fpResult.statusKey;
  const activeStatusLabel =
    state.sector === "university"
      ? isEn
        ? uniResult.statusEn
        : uniResult.statusAr
      : isEn
      ? fpResult.statusEn
      : fpResult.statusAr;

  return (
    <div className="space-y-4">
      {/* Desktop-only Header (Hidden on <lg mobile per workspace mobile UX rule) */}
      <div className="hidden lg:flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#202124] dark:text-[#E8F0F8] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#1A73E8] dark:text-[#8AB4F8]" />
            <span>
              {isEn ? "Admission Cutoffs Calculator" : "حاسبة التنسيق والقبول"}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <AdminButton variant="secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? "Reset" : "إعادة تعيين"}</span>
          </AdminButton>
        </div>
      </div>

      {/* Mode Switcher + Mobile Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#0F2136] shadow-xs">
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, sector: "university" }))}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer touch-manipulation ${
              state.sector === "university"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#94ADC7] hover:bg-[#F1F3F4] dark:hover:bg-[#162C46]"
            }`}
          >
            <Landmark className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? "Public Universities (/14)" : "الجامعات الحكومية (/14)"}</span>
          </button>
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, sector: "fp" }))}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer touch-manipulation ${
              state.sector === "fp"
                ? "bg-[#1A73E8] text-white"
                : "text-[#5F6368] dark:text-[#94ADC7] hover:bg-[#F1F3F4] dark:hover:bg-[#162C46]"
            }`}
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? "Public FP (/10)" : "التكوين المهني الحكومي FP (/10)"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0F2136] text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7] cursor-pointer touch-manipulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? "Reset" : "إعادة ضبط"}</span>
          </button>
        </div>
      </div>

      {/* Main Input Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Column 1: Origin Country, Certificate & Grade Conversion */}
        <AdminCard className="lg:col-span-5 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#202124] dark:text-[#E8F0F8] flex items-center gap-1.5">
              <Globe2 className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
              <span>{isEn ? "1. Student Country & Certificate" : "١. الدولة والشهادة والمجموع"}</span>
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF] text-[10px] font-semibold">
              {activeCountry.flag} {isEn ? activeCountry.nameEn : activeCountry.nameAr}
            </span>
          </div>

          {/* Country Selector + Roadmap note */}
          <div>
            <AdminSelect
              inModal
              label={isEn ? "Education Country" : "دولة الشهادة الثانوية"}
              value={state.countryId}
              onChange={(e) => setState((prev) => ({ ...prev, countryId: e.target.value }))}
              options={COUNTRY_CUTOFF_PROFILES.map((c) => ({
                value: c.id,
                label: `${c.flag} ${isEn ? c.nameEn : c.nameAr} (${isEn ? "National + Intl" : "الوطنية + الإنترناشيونال"})`,
              }))}
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] text-[#5F6368] dark:text-[#94ADC7]">
              <span>{isEn ? "Next countries:" : "قريباً بالدور:"}</span>
              {COMING_COUNTRIES_ROADMAP.map((item) => (
                <span
                  key={item.id}
                  className="px-1.5 py-0.5 rounded bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7]"
                >
                  {item.flag} {isEn ? item.nameEn : item.nameAr}
                </span>
              ))}
            </div>
          </div>

          {/* Certificate Selector grouped cleanly */}
          <AdminSelect
            inModal
            label={isEn ? "Certificate System" : "نظام الشهادة"}
            value={state.certificateId}
            onChange={(e) => handleCertificateChange(e.target.value)}
            options={activeCountry.certificates.map((c) => ({
              value: c.id,
              dot: c.group === "international" ? "bg-[#1A73E8]" : "bg-[#137333]",
              label: isEn
                ? `${c.group === "international" ? "Intl" : "National"} · ${c.nameEn}`
                : `${c.group === "international" ? "إنترناشيونال" : "وطنية"} · ${c.nameAr}`,
            }))}
          />

          {/* Dynamic Score Input based on activeCert.inputMode */}
          {activeCert.inputMode === "uk_alevel" ? (
            <div className="space-y-2.5 p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#202124] dark:text-[#E8F0F8]">
                  {isEn ? "British Input Mode" : "طريقة إدخال الدرجة البريطانية"}
                </span>
                <div className="inline-flex rounded-lg bg-white dark:bg-[#0F2136] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setState((p) => ({ ...p, ukMode: "alevels" }))}
                    className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                      state.ukMode === "alevels"
                        ? "bg-[#1A73E8] text-white"
                        : "text-[#5F6368] dark:text-[#94ADC7]"
                    }`}
                  >
                    A-Levels
                  </button>
                  <button
                    type="button"
                    onClick={() => setState((p) => ({ ...p, ukMode: "direct" }))}
                    className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                      state.ukMode === "direct"
                        ? "bg-[#1A73E8] text-white"
                        : "text-[#5F6368] dark:text-[#94ADC7]"
                    }`}
                  >
                    {isEn ? "Direct /10" : "مباشر /10"}
                  </button>
                </div>
              </div>

              {state.ukMode === "alevels" ? (
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((idx) => (
                    <AdminSelect
                      key={idx}
                      inModal
                      label={`A-Level #${idx + 1}`}
                      value={state.ukGrades[idx] || "B"}
                      onChange={(e) => {
                        const next = [...state.ukGrades];
                        next[idx] = e.target.value;
                        setState((p) => ({ ...p, ukGrades: next }));
                      }}
                      options={UK_GRADE_OPTIONS.map((g) => ({ value: g, label: g }))}
                    />
                  ))}
                </div>
              ) : (
                <div>
                  <label className={labelCls}>
                    {isEn ? "Predicted / Converted UNEDasiss Score (5.0 – 10.0)" : "درجة UNEDasiss المباشرة (5.0 – 10.0)"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={state.rawValue}
                    onChange={(e) => setState((p) => ({ ...p, rawValue: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              )}

              <label className="flex items-start gap-2 text-[11px] text-[#202124] dark:text-[#E8F0F8] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={state.ukHasFullAlevels}
                  onChange={(e) => setState((p) => ({ ...p, ukHasFullAlevels: e.target.checked }))}
                  className="mt-0.5 accent-[#1A73E8]"
                />
                <span>
                  {isEn
                    ? "Student completed 5+ IGCSEs AND 3 full A-Levels (min 48 UCAS pts)"
                    : "الطالب أتم 5+ مواد IGCSE و 3 مواد A-Levels كاملة (وليس AS فقط)"}
                </span>
              </label>
            </div>
          ) : activeCert.inputMode === "us_gpa" ? (
            <div className="space-y-2.5 p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <AdminSelect
                  inModal
                  label={isEn ? "Scale Mode" : "نظام التقدير"}
                  value={state.usScaleMode}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      usScaleMode: e.target.value,
                      rawValue: e.target.value === "pct" ? "85" : "3.6",
                    }))
                  }
                  options={[
                    { value: "gpa", label: "GPA (2.0 – 4.0)" },
                    { value: "pct", label: isEn ? "Percentage (50% – 100%)" : "نسبة مئوية (50% – 100%)" },
                  ]}
                />
                <div>
                  <label className={labelCls}>
                    {state.usScaleMode === "pct"
                      ? isEn
                        ? "Score (%)"
                        : "النسبة المئوية (%)"
                      : isEn
                      ? "Cumulative GPA"
                      : "المعدل (GPA)"}
                  </label>
                  <input
                    type="number"
                    step={state.usScaleMode === "pct" ? "0.1" : "0.01"}
                    min={0}
                    max={state.usScaleMode === "pct" ? 100 : 4.0}
                    value={state.rawValue}
                    onChange={(e) => setState((p) => ({ ...p, rawValue: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>
              <AdminSelect
                inModal
                label={isEn ? "Additional Tests Taken" : "الاختبارات الإضافية المرفقة"}
                value={state.usExtraTest}
                onChange={(e) => setState((p) => ({ ...p, usExtraTest: e.target.value }))}
                options={[
                  { value: "pce", label: isEn ? "UNEDasiss PCE Exams" : "امتحانات PCE عبر UNEDasiss (المسار الأساسي)" },
                  { value: "ap", label: isEn ? "College Board AP Exams" : "مواد AP (College Board)" },
                  { value: "sat_act", label: isEn ? "SAT / ACT Only" : "SAT / ACT فقط" },
                  { value: "est", label: isEn ? "Egyptian EST Only" : "امتحان EST المصري فقط" },
                ]}
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7]">
                  {isEn ? activeCert.unitLabelEn : activeCert.unitLabelAr}
                </label>
                <span className="text-[10px] text-[#5F6368] dark:text-[#94ADC7]">
                  ({activeCert.minVal} – {activeCert.maxVal})
                </span>
              </div>
              <input
                type="number"
                step={activeCert.step}
                min={activeCert.inputMode === "german_inverse" ? 1 : 0}
                max={activeCert.maxVal + (activeCert.inputMode === "german_inverse" ? 2 : 0)}
                value={state.rawValue}
                onChange={(e) => setState((p) => ({ ...p, rawValue: e.target.value }))}
                className={inputCls}
              />
            </div>
          )}

          {/* Track / Modality Selector */}
          <AdminSelect
            inModal
            label={isEn ? "High School Track (Modalidad)" : "الشعبة / المسار في الثانوية (Modalidad)"}
            value={state.studentTrackId}
            onChange={(e) => setState((p) => ({ ...p, studentTrackId: e.target.value }))}
            options={TRACK_OPTIONS.map((t) => ({
              value: t.id,
              label: isEn ? t.labelEn : t.labelAr,
            }))}
          />

          {/* Live NMB Pill + Alerts */}
          <div className="p-3 rounded-xl bg-[#E8F0FE]/75 dark:bg-[#0E4B82]/55 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#081726] dark:text-[#C2E7FF]">
                {isEn ? "Converted Spanish Base (NMB):" : "المعدل الإسباني المحول التقديري (NMB):"}
              </span>
              <span className="text-base font-bold text-[#1A73E8] dark:text-[#C2E7FF]">
                {conversion.belowPass ? (isEn ? "Below Pass" : "أقل من النجاح") : `${conversion.nmb.toFixed(2)} / 10`}
              </span>
            </div>
            {conversion.ucasTotal !== null && (
              <div className="text-[10px] font-medium text-[#1967D2] dark:text-[#C2E7FF]">
                {isEn ? `UCAS Tariff Points: ${conversion.ucasTotal}` : `مجموع نقاط UCAS المحتسب: ${conversion.ucasTotal} نقطة`}
              </div>
            )}
            <p className="text-[11px] leading-relaxed text-[#5F6368] dark:text-[#94ADC7]">
              {isEn ? activeCert.conversionHintEn : activeCert.conversionHintAr}
            </p>
          </div>

          {/* Certificate Alerts */}
          <div className="space-y-1.5">
            {(isEn ? [...conversion.extraNoticesEn, ...(activeCert.alertsEn || [])] : [...conversion.extraNoticesAr, ...(activeCert.alertsAr || [])]).map(
              (note, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] text-[11px] text-[#5F6368] dark:text-[#94ADC7] leading-relaxed"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#B06000] dark:text-[#FDD663] shrink-0 mt-0.5" />
                  <span>{note}</span>
                </div>
              )
            )}
          </div>
        </AdminCard>

        {/* Column 2: Spanish Target Region, Program & PCEs / FP Status */}
        <AdminCard className="lg:col-span-7 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-[#202124] dark:text-[#E8F0F8] flex items-center gap-1.5">
              {state.sector === "university" ? (
                <Landmark className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
              ) : (
                <Wrench className="w-4 h-4 text-[#1A73E8] dark:text-[#8AB4F8]" />
              )}
              <span>
                {state.sector === "university"
                  ? isEn
                    ? "2. Region, Target Degree & PCE Exams"
                    : "٢. الإقليم والتخصص الجامعي ومواد PCE"
                  : isEn
                  ? "2. Region, FP Family & Homologación Status"
                  : "٢. الإقليم والعائلة المهنية وحالة المعادلة"}
              </span>
            </h2>
            <span className="text-[10px] font-semibold text-[#5F6368] dark:text-[#94ADC7]">
              {isEn ? "19 Territories Ready" : "يغطي الـ 19 إقليماً"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Region Selector */}
            <AdminSelect
              inModal
              label={isEn ? "Spanish Autonomous Region" : "الإقليم الإسباني (كل الأقاليم)"}
              value={state.regionId}
              onChange={(e) => setState((p) => ({ ...p, regionId: e.target.value }))}
              options={ALL_SPAIN_REGIONAL_RULES.map((r) => ({
                value: r.id,
                label: isEn ? `${r.nameEn} (${r.nameEs})` : `${r.nameAr} — ${r.nameEs}`,
              }))}
            />

            {state.sector === "university" ? (
              <AdminSelect
                inModal
                label={isEn ? "Target Bachelor's Degree (Grado)" : "التخصص الجامعي المستهدف (Grado)"}
                value={state.degreeId}
                onChange={(e) => handleDegreeChange(e.target.value)}
                options={gradoPrograms.map((d) => ({
                  value: d.id,
                  label: isEn ? DEGREE_EN_MAP[d.id] || d.titleEs : `${d.titleAr} — ${d.titleEs}`,
                }))}
              />
            ) : (
              <AdminSelect
                inModal
                label={isEn ? "FP Professional Family (26)" : "العائلة المهنية للتكوين المهني (26)"}
                value={state.familiaId}
                onChange={(e) => {
                  const nextFam = e.target.value;
                  const firstCycle = FP_CYCLES_CATALOG.find((c) => c.familiaId === nextFam);
                  setState((p) => ({ ...p, familiaId: nextFam, fpCycleId: firstCycle?.id || "" }));
                }}
                options={FP_FAMILIAS_26.map((f) => ({
                  value: f.id,
                  label: isEn ? `${f.nameEs} (${f.code})` : `${f.nameAr} — ${f.nameEs}`,
                }))}
              />
            )}
          </div>

          {state.sector === "university" ? (
            <>
              {/* Degree Recommended Weightings + Formula */}
              <div className="p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-semibold text-[#202124] dark:text-[#E8F0F8]">
                    {isEn ? "PCE Subjects & Weights (Up to 4)" : "درجات مواد PCE المتوقعة (حتى 4 مواد)"}
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyBestWeights}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF] text-[10px] font-semibold hover:opacity-90 cursor-pointer touch-manipulation"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isEn ? "Auto-select 0.2 subjects" : "ضبط مواد وزن 0.2 تلقائياً"}</span>
                  </button>
                </div>

                {/* Weighting hint badges */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="font-semibold text-[#5F6368] dark:text-[#94ADC7]">
                    {isEn ? "Typical 0.2 weights:" : "مواد وزن 0.2 الشائعة للتخصص:"}
                  </span>
                  {(activeDegreeSpec.weight02 || []).map((sid) => {
                    const subj = PCE_SUBJECTS.find((s) => s.id === sid);
                    return (
                      <span
                        key={sid}
                        className="px-2 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#133822] text-[#137333] dark:text-[#81C995] font-semibold"
                      >
                        {isEn ? subj?.nameEn || sid : subj?.nameAr || sid} (0.2)
                      </span>
                    );
                  })}
                </div>

                {/* 4 PCE Slots */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {state.pceEntries.map((entry, idx) => {
                    const w = getPceSubjectWeightForDegree(entry.subjectId, activeDegreeSpec);
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-[#0F2136]"
                      >
                        <div className="flex-1 min-w-0">
                          <AdminSelect
                            inModal
                            value={entry.subjectId}
                            onChange={(e) => {
                              const next = [...state.pceEntries];
                              next[idx] = { ...next[idx], subjectId: e.target.value };
                              setState((p) => ({ ...p, pceEntries: next }));
                            }}
                            options={PCE_SUBJECTS.map((s) => ({
                              value: s.id,
                              label: isEn ? s.nameEn : s.nameAr,
                            }))}
                          />
                        </div>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          value={entry.score}
                          onChange={(e) => {
                            const next = [...state.pceEntries];
                            next[idx] = { ...next[idx], score: e.target.value };
                            setState((p) => ({ ...p, pceEntries: next }));
                          }}
                          aria-label={`PCE ${idx + 1} score`}
                          className="w-16 h-10 px-2 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] border border-[#DADCE0] dark:border-[#213D5D] text-xs font-bold text-center text-[#202124] dark:text-[#E8F0F8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30"
                        />
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                            w === 0.2
                              ? "bg-[#E6F4EA] dark:bg-[#133822] text-[#137333] dark:text-[#81C995]"
                              : w === 0.1
                              ? "bg-[#E8F0FE] dark:bg-[#0E4B82] text-[#1967D2] dark:text-[#C2E7FF]"
                              : "bg-[#F1F3F4] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7]"
                          }`}
                        >
                          ×{w}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Formula Selector & Custom Cutoff */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminSelect
                  inModal
                  label={isEn ? "Access Calculation Formula (/10 Base)" : "صيغة حساب القاعدة (/10)"}
                  value={state.pceFormulaMode}
                  onChange={(e) => setState((p) => ({ ...p, pceFormulaMode: e.target.value }))}
                  options={[
                    { value: "auto", label: isEn ? "Auto (Follow Region & Certificate)" : "تلقائي حسب الشهادة والإقليم" },
                    { value: "uned_4pce", label: isEn ? "UNEDasiss Standard (4 + 0.2·NMB + 0.1·M1..4)" : "صيغة UNEDasiss (4 + 0.2·NMB + 0.1·M1..4)" },
                    { value: "pau_60_40", label: isEn ? "PAU/EBAU Model (0.6·NMB + 0.4·PCE)" : "صيغة PAU (60% NMB + 40% PCE)" },
                    { value: "direct_eu", label: isEn ? "Direct NMB (EU / IB / UK Bilateral)" : "NMB مباشر (IB / بريطاني كامل / أوروبي)" },
                  ]}
                />
                <div>
                  <label className={labelCls}>
                    {isEn ? "Exact Faculty Cutoff (Optional, 5–14)" : "تنسيق كلية محددة (اختياري 5–14 من QEDU)"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="5"
                    max="14"
                    placeholder={isEn ? `Indicative: ${uniResult.targetRange?.mid || "8.5"}` : `الاسترشادي للإقليم: ${uniResult.targetRange?.mid || "8.5"}`}
                    value={state.customTargetCutoff}
                    onChange={(e) => setState((p) => ({ ...p, customTargetCutoff: e.target.value }))}
                    className={inputCls}
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* FP Cycle Reference + Homologación Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AdminSelect
                  inModal
                  label={isEn ? "Specific FP Cycle (Optional Reference)" : "برنامج FP داخل العائلة (مرجعي)"}
                  value={state.fpCycleId}
                  onChange={(e) => setState((p) => ({ ...p, fpCycleId: e.target.value }))}
                  options={
                    familyCycles.length
                      ? familyCycles.map((c) => ({
                          value: c.id,
                          label: isEn ? c.titleEs : `${c.titleAr} — ${c.titleEs}`,
                        }))
                      : [{ value: "", label: isEn ? "General Family Estimate" : "تقدير عام للعائلة المهنية" }]
                  }
                />

                <AdminSelect
                  inModal
                  label={isEn ? "Bachillerato Homologación Status" : "وضع معادلة الثانوية (Homologación)"}
                  value={state.homologacionStatus}
                  onChange={(e) => setState((p) => ({ ...p, homologacionStatus: e.target.value }))}
                  options={[
                    {
                      value: "resolved",
                      label: isEn ? "Final Resolution Issued (Título Homologado)" : "القرار النهائي صادر (أعلى أولوية بالحكومي)",
                    },
                    {
                      value: "volante",
                      label: isEn ? "Submission Receipt Only (Volante Condicional)" : "إيصال التقديم فقط (Volante — أولوية مؤجلة ببعض الأقاليم)",
                    },
                    {
                      value: "none",
                      label: isEn ? "Not Submitted Yet" : "لم يبدأ التقديم على المعادلة بعد",
                    },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>
                    {isEn ? "Exact Institute Cutoff (Optional, 5–10)" : "تنسيق معهد محدد (اختياري 5–10)"}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="5"
                    max="10"
                    placeholder={isEn ? `Indicative: ${fpResult.targetRange.mid}` : `الاسترشادي للإقليم: ${fpResult.targetRange.mid}`}
                    value={state.customTargetCutoff}
                    onChange={(e) => setState((p) => ({ ...p, customTargetCutoff: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] flex items-center text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                  <span>
                    {isEn
                      ? `Quotas: ${fpResult.region.fp.cuposSummaryAr}`
                      : `حصص القبول: ${fpResult.region.fp.cuposSummaryAr}`}
                  </span>
                </div>
              </div>
            </>
          )}
        </AdminCard>
      </div>

      {/* Live Result Hero Card */}
      <AdminCard className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Big Numeric Readout */}
            <div className="px-4 py-3 rounded-2xl bg-[#E8F0FE] dark:bg-[#0E4B82] min-w-[136px] text-center">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-[#1967D2] dark:text-[#C2E7FF]">
                {state.sector === "university"
                  ? isEn
                    ? "Admission Score"
                    : "المجموع التنافسي"
                  : isEn
                  ? "FP Baremo Score"
                  : "معدل مفاضلة FP"}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#081726] dark:text-white mt-0.5 tabular-nums">
                {state.sector === "university"
                  ? uniResult.isPostgraduate
                    ? `${conversion.nmb.toFixed(2)} / 10`
                    : `${uniResult.admissionScore.toFixed(2)} / 14`
                  : `${fpResult.fpScore.toFixed(2)} / 10`}
              </div>
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    STATUS_BADGE_CLASSES[activeStatusKey] || STATUS_BADGE_CLASSES.info
                  }`}
                >
                  {activeStatusKey === "strong" || activeStatusKey === "competitive" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{activeStatusLabel}</span>
                </span>

                <span className="px-2.5 py-1 rounded-full bg-[#F1F3F4] dark:bg-[#162C46] text-[11px] font-semibold text-[#5F6368] dark:text-[#94ADC7]">
                  {isEn ? activeRegionObj.nameEn : activeRegionObj.nameAr} · {TIER_LABELS[activeRegionObj.university.competitivenessTier]?.[isEn ? "en" : "ar"]}
                </span>
              </div>

              {state.sector === "university" && !uniResult.isPostgraduate ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5F6368] dark:text-[#94ADC7]">
                  <span>
                    {isEn ? "Base (/10):" : "قاعدة الدخول (/10):"}{" "}
                    <strong className="text-[#202124] dark:text-[#E8F0F8]">{uniResult.baseAccess.toFixed(2)}</strong>
                  </span>
                  <span>
                    {isEn ? "Weighted PCE (/4):" : "إضافة مادتين PCE:"}{" "}
                    <strong className="text-[#137333] dark:text-[#81C995]">+{uniResult.bonusSum.toFixed(2)}</strong>
                  </span>
                  <span>
                    {uniResult.usingCustomTarget
                      ? isEn
                        ? "Custom Target:"
                        : "الحد المدخل:"
                      : isEn
                      ? "Regional Indicative Range:"
                      : "نطاق تنسيق الإقليم:"}{" "}
                    <strong className="text-[#202124] dark:text-[#E8F0F8]">
                      {uniResult.usingCustomTarget
                        ? uniResult.effectiveBenchmark.toFixed(2)
                        : `${uniResult.targetRange.low} – ${uniResult.targetRange.high}`}
                    </strong>
                  </span>
                </div>
              ) : state.sector === "fp" ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5F6368] dark:text-[#94ADC7]">
                  <span>
                    {isEn ? "Indicative Range (/10):" : "النطاق الاسترشادي بالإقليم:"}{" "}
                    <strong className="text-[#202124] dark:text-[#E8F0F8]">
                      {fpResult.usingCustomTarget
                        ? fpResult.effectiveBenchmark.toFixed(2)
                        : `${fpResult.targetRange.low} – ${fpResult.targetRange.high}`}
                    </strong>
                  </span>
                  <span>
                    {fpResult.famBand.demandLabelAr}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Export / Portal Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <AdminButton variant="secondary" size="sm" onClick={handleCopySummary}>
              <Copy className="w-3.5 h-3.5" />
              <span>{isEn ? "Copy Summary" : "نسخ للعميل"}</span>
            </AdminButton>
            <AdminButton variant="secondary" size="sm" onClick={handleExportPdf}>
              <FileDown className="w-3.5 h-3.5" />
              <span>{isEn ? "Export PDF" : "تصدير PDF"}</span>
            </AdminButton>
            <a
              href={
                state.sector === "university"
                  ? activeRegionObj.university.portalUrl
                  : activeRegionObj.fp.portalUrl
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{isEn ? "Official Regional Portal" : "بوابة الإقليم الرسمية"}</span>
            </a>
          </div>
        </div>

        {/* Formula Comparison & Reverse Simulator (University Mode) */}
        {state.sector === "university" && !uniResult.isPostgraduate && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] space-y-1 text-[11px]">
              <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                {isEn ? "Regional Rule & Formula Check" : "قاعدة الإقليم وصيغتا الحساب الرسميتان"}
              </div>
              <p className="text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
                {isEn ? uniResult.region.university.noteEn : uniResult.region.university.noteAr}
              </p>
              {!uniResult.isDirectRoute && (
                <div className="pt-1 flex flex-wrap gap-3 text-[11px] font-semibold">
                  <span className="text-[#1967D2] dark:text-[#C2E7FF]">
                    UNEDasiss: {uniResult.altUnedScore.toFixed(2)} / 14
                  </span>
                  <span className="text-[#5F6368] dark:text-[#94ADC7]">
                    PAU 60/40: {uniResult.altPauScore.toFixed(2)} / 14
                  </span>
                </div>
              )}
              {uniResult.modalityMismatch && (
                <div className="text-[#C5221F] dark:text-[#F28B82] font-semibold pt-1">
                  {isEn
                    ? "Modality Warning: Selected region verifies Bachillerato branch affinity for this degree."
                    : "تنبيه الشعبة (Modalidad): هذا الإقليم يتحقق من توافق شعبة الثانوية مع هذا التخصص."}
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] space-y-1 text-[11px]">
              <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
                {isEn ? "Reverse Target Simulator (2 × 0.2 PCE)" : "المحاكي العكسي للوصول للتنسيق"}
              </div>
              <p className="text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
                {uniResult.isAchievableWith2x02
                  ? isEn
                    ? `With your current Base (${uniResult.baseAccess.toFixed(2)}/10), you need an average of ${uniResult.neededEach2x02.toFixed(2)}/10 across two 0.2-weighted PCEs to hit ${uniResult.effectiveBenchmark.toFixed(2)}.`
                    : `بمعدل دخولك الحالي (${uniResult.baseAccess.toFixed(2)} / 10)، تحتاج متوسط ${uniResult.neededEach2x02.toFixed(2)} من 10 في مادتين PCE بوزن 0.2 للوصول إلى ${uniResult.effectiveBenchmark.toFixed(2)}.`
                  : isEn
                  ? `Even with 10/10 in two 0.2-weighted PCEs, Base (${uniResult.baseAccess.toFixed(2)}/10) caps at ${(uniResult.baseAccess + 4).toFixed(2)}/14 — below ${uniResult.effectiveBenchmark.toFixed(2)}. Consider raising 4-PCE base, choosing a more accessible region, or private/FP tracks.`
                  : `حتى بدرجة 10/10 في مادتين بوزن 0.2، الحد الأقصى مع قاعدتك الحالية هو ${(uniResult.baseAccess + 4).toFixed(2)} / 14 — يُنصح برفع درجات القاعدة الـ 4، أو اختيار إقليم أقل تنافسية، أو جامعة خاصة / FP.`}
              </p>
            </div>
          </div>
        )}

        {/* FP Priority & Volante Notice */}
        {state.sector === "fp" && (
          <div className="p-3 rounded-xl bg-[#F8FAFD] dark:bg-[#081726] space-y-1 text-[11px]">
            <div className="font-bold text-[#202124] dark:text-[#E8F0F8]">
              {isEn ? "Regional FP Admission Policy" : "سياسة القبول والمفاضلة في الإقليم"}
            </div>
            <p className="text-[#5F6368] dark:text-[#94ADC7] leading-relaxed">
              {fpResult.priorityNoticeAr} — {fpResult.region.fp.volantePolicyAr}
            </p>
          </div>
        )}
      </AdminCard>

      {/* All 19 Spanish Territories Live Matrix */}
      <AdminCard className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#202124] dark:text-[#E8F0F8]">
              {isEn
                ? `All ${ALL_SPAIN_REGIONAL_RULES.length} Spanish Territories Comparison`
                : `مقارنة كل الأقاليم الإسبانية (${ALL_SPAIN_REGIONAL_RULES.length} إقليماً ومنطقة)`}
            </h2>
            <p className="text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
              {isEn
                ? "Click any region row/card to inspect it as your active calculation target."
                : "اضغط على أي إقليم لتحديده مباشرة كهدف رئيسي وعرض تفاصيله وبوابته الرسمية."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#94ADC7] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
              <input
                type="text"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder={isEn ? "Filter region..." : "ابحث عن إقليم..."}
                className="w-full h-8 ps-8 pe-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] border border-[#DADCE0] dark:border-[#24446B] text-xs text-[#202124] dark:text-[#E8F0F8] focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-lg bg-[#F8FAFD] dark:bg-[#081726] p-0.5 text-[11px]">
              {[
                { id: "all", ar: "الكل", en: "All" },
                { id: "favorable", ar: "المناسب فقط", en: "Favorable" },
                { id: "flexible", ar: "الأكثر مرونة", en: "Flexible" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMatrixFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    matrixFilter === tab.id
                      ? "bg-[#1A73E8] text-white"
                      : "text-[#5F6368] dark:text-[#94ADC7]"
                  }`}
                >
                  {isEn ? tab.en : tab.ar}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E8EAED] dark:border-[#162C46] text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
                <th className="py-2 px-2 text-start font-semibold">{isEn ? "Region" : "الإقليم"}</th>
                <th className="py-2 px-2 text-start font-semibold">{isEn ? "Score" : "مجموعك بالإقليم"}</th>
                <th className="py-2 px-2 text-start font-semibold">{isEn ? "Indicative Range" : "النطاق الاسترشادي"}</th>
                <th className="py-2 px-2 text-start font-semibold">{isEn ? "Regional Rule" : "النظام / القيد"}</th>
                <th className="py-2 px-2 text-start font-semibold">{isEn ? "Status" : "التقييم"}</th>
                <th className="py-2 px-2 text-end font-semibold">{isEn ? "Portal" : "البوابة"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8EAED] dark:divide-[#162C46]">
              {allRegionsEvaluated.map(({ region, evalRes }) => {
                const selected = region.id === state.regionId;
                const scoreDisplay =
                  state.sector === "university"
                    ? evalRes.isPostgraduate
                      ? `${conversion.nmb.toFixed(2)}/10`
                      : `${evalRes.admissionScore.toFixed(2)}/14`
                    : `${evalRes.fpScore.toFixed(2)}/10`;
                const rangeDisplay =
                  state.sector === "university" && evalRes.isPostgraduate
                    ? "-"
                    : `${evalRes.targetRange.low} – ${evalRes.targetRange.high}`;
                const rulePill =
                  state.sector === "university"
                    ? `${region.university.systemType === "pau_preferred" ? "PAU / PCE" : `${region.university.nonEuPceCount || 0} PCE`} · ${
                        region.university.requiresModalidad ? (isEn ? "Modality Req." : "يشترط الشعبة") : isEn ? "No Modality Lock" : "مرن الشعبة"
                      }`
                    : region.fp.modalidadVinculadaPriority
                    ? isEn
                      ? "Related Track Priority"
                      : "أولوية المسار المرتبط"
                    : isEn
                    ? "Score Rank"
                    : "ترتيب الدرجة";

                return (
                  <tr
                    key={region.id}
                    onClick={() => setState((p) => ({ ...p, regionId: region.id }))}
                    className={`cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#E8F0FE]/70 dark:bg-[#0E4B82]/55"
                        : "hover:bg-[#F8FAFD] dark:hover:bg-[#162C46]/60"
                    }`}
                  >
                    <td className="py-2.5 px-2 font-semibold text-[#202124] dark:text-[#E8F0F8]">
                      <div>{isEn ? region.nameEn : region.nameAr}</div>
                      <div className="text-[10px] font-normal text-[#5F6368] dark:text-[#94ADC7]">{region.nameEs}</div>
                    </td>
                    <td className="py-2.5 px-2 font-bold tabular-nums text-[#202124] dark:text-[#E8F0F8]">{scoreDisplay}</td>
                    <td className="py-2.5 px-2 tabular-nums text-[#5F6368] dark:text-[#94ADC7]">{rangeDisplay}</td>
                    <td className="py-2.5 px-2 text-[11px] text-[#5F6368] dark:text-[#94ADC7]">{rulePill}</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          STATUS_BADGE_CLASSES[evalRes.statusKey] || STATUS_BADGE_CLASSES.info
                        }`}
                      >
                        {isEn ? evalRes.statusEn : evalRes.statusAr}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-end" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={state.sector === "university" ? region.university.portalUrl : region.fp.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1A73E8] dark:text-[#8AB4F8] hover:underline font-semibold"
                      >
                        <span>{isEn ? "Open" : "فتح"}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="grid grid-cols-1 gap-2 md:hidden">
          {allRegionsEvaluated.map(({ region, evalRes }) => {
            const selected = region.id === state.regionId;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => setState((p) => ({ ...p, regionId: region.id }))}
                className={`p-3 rounded-xl text-start transition-colors space-y-1.5 cursor-pointer ${
                  selected
                    ? "bg-[#E8F0FE] dark:bg-[#0E4B82] ring-1 ring-[#1A73E8] dark:ring-[#8AB4F8]"
                    : "bg-[#F8FAFD] dark:bg-[#081726]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#202124] dark:text-[#E8F0F8]">
                    {isEn ? region.nameEn : region.nameAr}
                  </span>
                  <span className="text-xs font-extrabold tabular-nums text-[#1A73E8] dark:text-[#C2E7FF]">
                    {state.sector === "university"
                      ? evalRes.isPostgraduate
                        ? `${conversion.nmb.toFixed(2)}/10`
                        : `${evalRes.admissionScore.toFixed(2)}/14`
                      : `${evalRes.fpScore.toFixed(2)}/10`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      STATUS_BADGE_CLASSES[evalRes.statusKey] || STATUS_BADGE_CLASSES.info
                    }`}
                  >
                    {isEn ? evalRes.statusEn : evalRes.statusAr}
                  </span>
                  {!(state.sector === "university" && evalRes.isPostgraduate) && (
                    <span className="text-[#5F6368] dark:text-[#94ADC7] tabular-nums">
                      {isEn ? "Range:" : "النطاق:"} {evalRes.targetRange.low}–{evalRes.targetRange.high}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Official Disclaimer */}
        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#F8FAFD] dark:bg-[#081726] text-[11px] text-[#5F6368] dark:text-[#94ADC7]">
          <Info className="w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 mt-0.5" />
          <span>{isEn ? CUTOFFS_METADATA.disclaimerEn : CUTOFFS_METADATA.disclaimerAr}</span>
        </div>
      </AdminCard>
    </div>
  );
}
