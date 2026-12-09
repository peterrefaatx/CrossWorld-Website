import {
  COUNTRY_CUTOFF_PROFILES,
  ALL_SPAIN_REGIONAL_RULES,
  PCE_SUBJECTS,
  getDegreeCutoffSpec,
  FP_FAMILY_CUTOFF_BANDS,
} from "@/data/datacenter/cutoffsData";

const UCAS_POINTS = {
  "A*": 56,
  A: 48,
  B: 40,
  C: 32,
  D: 24,
  E: 16,
};

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function round2(val) {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

function interpolateAnchors(x, anchors, inverse = false) {
  // anchors sorted ascending by input x (or descending when inverse=true: wait let's sort by x ascending)
  const sorted = [...anchors].sort((a, b) => a[0] - b[0]);
  if (x <= sorted[0][0]) return sorted[0][1];
  if (x >= sorted[sorted.length - 1][0]) return sorted[sorted.length - 1][1];
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const [x0, y0] = sorted[i];
    const [x1, y1] = sorted[i + 1];
    if (x >= x0 && x <= x1) {
      if (x1 === x0) return y0;
      const ratio = (x - x0) / (x1 - x0);
      return round2(y0 + ratio * (y1 - y0));
    }
  }
  return inverse ? sorted[0][1] : sorted[sorted.length - 1][1];
}

export function convertRawScoreToNmb({
  countryId = "egipto",
  certificateId,
  rawValue,
  ukMode = "alevels", // "alevels" | "direct"
  ukGrades = ["A", "B", "B"],
  ukHasFullAlevels = true,
  usScaleMode = "gpa", // "gpa" | "pct"
  usExtraTest = "pce", // "pce" | "ap" | "sat_act" | "est"
}) {
  const country = COUNTRY_CUTOFF_PROFILES.find((c) => c.id === countryId) || COUNTRY_CUTOFF_PROFILES[0];
  const cert = country.certificates.find((c) => c.id === certificateId) || country.certificates[0];

  let nmb = 5.0;
  let valid = true;
  let belowPass = false;
  let extraNoticesAr = [];
  let extraNoticesEn = [];
  let ucasTotal = null;

  if (cert.inputMode === "score_range") {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) {
      valid = false;
    } else if (num < cert.minVal) {
      belowPass = true;
      nmb = 0;
    } else {
      const clamped = clamp(num, cert.minVal, cert.maxVal);
      nmb = round2(5 + ((clamped - cert.minVal) / (cert.maxVal - cert.minVal)) * 5);
    }
  } else if (cert.inputMode === "uk_alevel") {
    if (ukMode === "direct") {
      const num = Number(rawValue);
      if (!Number.isFinite(num)) {
        valid = false;
      } else if (num < 5) {
        belowPass = true;
        nmb = 0;
      } else {
        nmb = round2(clamp(num, 5, 10));
      }
    } else {
      const validGrades = (ukGrades || []).filter((g) => UCAS_POINTS[g] !== undefined);
      ucasTotal = validGrades.reduce((sum, g) => sum + (UCAS_POINTS[g] || 0), 0);
      if (validGrades.length < 3 || ucasTotal < 48) {
        belowPass = true;
        nmb = round2(clamp(ucasTotal / 48 * 4.5, 0, 4.9));
        extraNoticesAr.push(
          "المسار البريطاني المباشر عبر UNEDasiss يتطلب عادة 3 A-Levels بحد أدنى 48 نقطة UCAS (+ 5 IGCSEs)."
        );
        extraNoticesEn.push(
          "Direct UK access via UNEDasiss typically requires 3 A-Levels with min 48 UCAS points (+ 5 IGCSEs)."
        );
      } else {
        // Anchored to verified UNEDasiss published UK equivalents (48=5.0, AAA(144)=7.73, A*A*A*(168)=8.41, 4xA*(224)=10.0)
        nmb = interpolateAnchors(ucasTotal, [
          [48, 5.0],
          [96, 6.35],
          [144, 7.73],
          [168, 8.41],
          [224, 10.0],
        ]);
      }
    }
    if (!ukHasFullAlevels) {
      extraNoticesAr.push(
        "تنبيه حرج: الشهادة التي تقتصر على IGCSE + AS-Level فقط بدون 3 A-Levels كاملة لا تمنح عادة دخولاً مباشراً للجامعات الحكومية في إسبانيا."
      );
      extraNoticesEn.push(
        "Critical alert: IGCSE + AS-Level alone without complete A-Levels generally does NOT grant direct public university entry."
      );
    }
  } else if (cert.inputMode === "us_gpa") {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) {
      valid = false;
    } else if (usScaleMode === "pct") {
      if (num < 50) {
        belowPass = true;
        nmb = 0;
      } else {
        nmb = round2(5 + ((clamp(num, 50, 100) - 50) / 50) * 5);
      }
    } else {
      if (num < 2.0) {
        belowPass = true;
        nmb = 0;
      } else {
        nmb = round2(5 + ((clamp(num, 2.0, 4.0) - 2.0) / 2.0) * 5);
      }
    }

    if (usExtraTest === "est") {
      extraNoticesAr.push(
        "امتحان EST المصري غير معترف به لدى UNEDasiss أو الجامعات الإسبانية — يجب الاعتماد على معادلة الدبلومة + PCE للجامعات الحكومية."
      );
      extraNoticesEn.push(
        "Egyptian EST is NOT recognized by UNEDasiss or Spanish universities — rely on Diploma Homologación + PCE."
      );
    } else if (usExtraTest === "sat_act") {
      extraNoticesAr.push(
        "اختبارات SAT / ACT العامة لا تحل محل مواد الـ PCE ذات الأوزان (0.1 / 0.2) في تنسيق الجامعات الحكومية الإسبانية."
      );
      extraNoticesEn.push(
        "General SAT/ACT scores do not replace subject-weighted PCE exams at Spanish public universities."
      );
    }
  } else if (cert.inputMode === "ib_points") {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) {
      valid = false;
    } else if (num < 24) {
      belowPass = true;
      nmb = 0;
      extraNoticesAr.push("أقل من 24 نقطة في IB لا يمنح الدبلومة ولا دخولاً مباشراً للجامعة.");
      extraNoticesEn.push("Below 24 IB points does not award the IB Diploma for direct admission.");
    } else {
      nmb = interpolateAnchors(clamp(num, 24, 45), [
        [24, 5.0],
        [26, 6.4],
        [27, 6.5],
        [29, 7.4],
        [30, 7.5],
        [34, 8.4],
        [35, 8.5],
        [39, 9.4],
        [40, 9.5],
        [45, 10.0],
      ]);
    }
  } else if (cert.inputMode === "french_20") {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) {
      valid = false;
    } else if (num < 10) {
      belowPass = true;
      nmb = 0;
    } else {
      nmb = interpolateAnchors(clamp(num, 10, 20), [
        [10, 5.0],
        [11.99, 6.4],
        [12, 6.5],
        [13.99, 7.4],
        [14, 7.5],
        [15.99, 8.9],
        [16, 9.0],
        [20, 10.0],
      ]);
    }
  } else if (cert.inputMode === "german_inverse") {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) {
      valid = false;
    } else if (num > 4.0) {
      belowPass = true;
      nmb = 0;
    } else {
      // Inverse mapping: 1.0 -> 10.0, 4.0 -> 5.0
      nmb = interpolateAnchors(clamp(num, 1.0, 4.0), [
        [1.0, 10.0],
        [1.3, 9.5],
        [1.4, 9.4],
        [2.0, 8.0],
        [2.1, 7.9],
        [2.7, 6.5],
        [2.8, 6.4],
        [4.0, 5.0],
      ]);
    }
  }

  return {
    country,
    cert,
    valid,
    belowPass,
    nmb: round2(nmb),
    ucasTotal,
    extraNoticesAr,
    extraNoticesEn,
  };
}

export function getRegionRule(regionId) {
  return ALL_SPAIN_REGIONAL_RULES.find((r) => r.id === regionId) || ALL_SPAIN_REGIONAL_RULES[0];
}

export function getPceSubjectWeightForDegree(subjectId, degreeSpec) {
  if (!subjectId || !degreeSpec) return 0;
  if (degreeSpec.weight02?.includes(subjectId)) return 0.2;
  if (degreeSpec.weight01?.includes(subjectId)) return 0.1;
  return 0;
}

export function evaluateUniversityCutoff({
  conversion,
  regionId,
  degree,
  studentTrackId = "ciencias_salud",
  pceEntries = [], // [{ subjectId, score }]
  pceFormulaMode = "auto", // "auto" | "uned_4pce" | "pau_60_40" | "direct_eu"
  customTargetCutoff = "",
}) {
  const region = getRegionRule(regionId);
  const spec = degree ? getDegreeCutoffSpec(degree) : {
    isPostgraduate: false,
    trackId: studentTrackId,
    weight02: [],
    weight01: [],
    baseCutoff: { low: 7.0, mid: 8.8, high: 10.5 },
  };

  if (spec.isPostgraduate) {
    return {
      isPostgraduate: true,
      region,
      spec,
      nmb: conversion.nmb,
      statusKey: "info",
      statusAr: "برنامج ماجستير (لا يخضع لتنسيق الثانوية /14)",
      statusEn: "Postgraduate Master's (No /14 high school cutoff)",
      noteAr: "القبول في الماجستير يعتمد على معدل البكالوريوس المحول (/10) وتوافق التخصص + متطلبات اللغة.",
      noteEn: "Master's admission depends on converted Bachelor's GPA (/10), degree affinity & language proof.",
    };
  }

  const isDirectRoute =
    conversion.cert.pathwayClass === "eu_direct" ||
    conversion.cert.pathwayClass === "uk_bilateral";

  // Determine active formula
  let activeFormula = pceFormulaMode;
  if (activeFormula === "auto") {
    if (isDirectRoute) activeFormula = "direct_eu";
    else if (region.university.systemType === "pau_preferred") activeFormula = "pau_60_40";
    else activeFormula = "uned_4pce";
  }

  const cleanedEntries = (pceEntries || []).slice(0, 4).map((item) => {
    const score = clamp(Number(item?.score) || 0, 0, 10);
    const subjObj = PCE_SUBJECTS.find((s) => s.id === item?.subjectId);
    const weight = degree ? getPceSubjectWeightForDegree(item?.subjectId, spec) : (Number(item?.manualWeight) || 0.2);
    return {
      subjectId: item?.subjectId || "",
      subjectNameAr: subjObj?.nameAr || item?.subjectId || "مادة PCE",
      subjectNameEs: subjObj?.nameEs || item?.subjectId || "PCE",
      score: round2(score),
      passed: score >= 5.0,
      weight,
      weightedPoints: score >= 5.0 ? round2(score * weight) : 0,
    };
  });

  const passedEntries = cleanedEntries.filter((e) => e.passed);
  const requiredPceCount = isDirectRoute
    ? region.university.euPceCount
    : region.university.nonEuPceCount;

  // Base Access (/10) across official formulas
  let baseAccess = conversion.nmb;
  let uned10FormulaVal = conversion.nmb;
  let pau10FormulaVal = conversion.nmb;

  if (!isDirectRoute) {
    // UNEDasiss Accredited /10 formula: 4 + 0.2*NMB + 0.1*M1..4 (passed >= 5)
    const sum4Passed = cleanedEntries
      .slice(0, 4)
      .reduce((acc, e) => acc + (e.passed ? e.score : 0), 0);
    uned10FormulaVal = round2(clamp(4 + 0.2 * conversion.nmb + 0.1 * sum4Passed, 0, 10));

    // PAU / EBAU 60/40 formula: 0.6*NMB + 0.4*avg(4) if avg4 >= 4
    const pceCountForAvg = Math.max(4, cleanedEntries.length);
    const sum4Raw = cleanedEntries.slice(0, 4).reduce((acc, e) => acc + e.score, 0);
    const avg4 = sum4Raw / pceCountForAvg;
    pau10FormulaVal = avg4 >= 4.0
      ? round2(clamp(0.6 * conversion.nmb + 0.4 * avg4, 0, 10))
      : round2(conversion.nmb * 0.6); // below 4.0 phase threshold warning

    baseAccess =
      activeFormula === "pau_60_40"
        ? pau10FormulaVal
        : activeFormula === "direct_eu"
        ? conversion.nmb
        : uned10FormulaVal;
  }

  // Up to 2 highest weighted specific PCEs (each max 0.2 * 10 = 2.0 => max +4.0)
  const top2Weighted = [...passedEntries]
    .sort((a, b) => b.weightedPoints - a.weightedPoints)
    .slice(0, 2);

  const bonusSum = round2(top2Weighted.reduce((acc, e) => acc + e.weightedPoints, 0));
  const admissionScore = conversion.belowPass
    ? 0
    : round2(clamp(baseAccess + bonusSum, 0, 14));
  const altUnedScore = conversion.belowPass
    ? 0
    : round2(clamp(uned10FormulaVal + bonusSum, 0, 14));
  const altPauScore = conversion.belowPass
    ? 0
    : round2(clamp(pau10FormulaVal + bonusSum, 0, 14));

  // Target Cutoff Range (adjusted indicatively by regional demand tier)
  const shift = region.university.cutoffShift || 0;
  const targetLow = round2(clamp((spec.baseCutoff?.low || 5.0) + shift, 5.0, 13.7));
  const targetMid = round2(clamp((spec.baseCutoff?.mid || 7.5) + shift, 5.0, 13.8));
  const targetHigh = round2(clamp((spec.baseCutoff?.high || 9.5) + shift, 5.0, 13.92));

  const parsedCustom = Number(customTargetCutoff);
  const usingCustomTarget = customTargetCutoff !== "" && Number.isFinite(parsedCustom) && parsedCustom >= 5 && parsedCustom <= 14;
  const effectiveBenchmark = usingCustomTarget ? round2(parsedCustom) : targetMid;

  // Modality check
  const modalityMismatch =
    region.university.requiresModalidad &&
    degree &&
    spec.trackId &&
    studentTrackId &&
    spec.trackId !== studentTrackId &&
    !(spec.trackId === "ciencias" && (studentTrackId === "ciencias_salud" || studentTrackId === "ciencias_tecnologia"));

  // Status evaluation
  const gapToTarget = round2(admissionScore - effectiveBenchmark);
  let statusKey = "competitive";
  let statusAr = "في نطاق المنافسة";
  let statusEn = "Competitive Range";

  if (conversion.belowPass || admissionScore < 5.0) {
    statusKey = "ineligible";
    statusAr = "أقل من حد القبول الجامعي (5.00)";
    statusEn = "Below Minimum Admission Threshold (5.00)";
  } else if (conversion.cert.pathwayClass === "technical_restricted") {
    statusKey = "restricted";
    statusAr = "يتطلب تدقيق المعادلة (الدبلوم الفني)";
    statusEn = "Equivalency Verification Required";
  } else if (admissionScore >= (usingCustomTarget ? effectiveBenchmark : targetHigh)) {
    statusKey = "strong";
    statusAr = "فرصة قبول قوية";
    statusEn = "Strong Admission Chance";
  } else if (admissionScore >= targetLow && gapToTarget >= -0.25) {
    statusKey = "competitive";
    statusAr = "قريب من الحد التنافسي";
    statusEn = "Borderline / Competitive";
  } else if (gapToTarget >= -1.4) {
    statusKey = "stretch";
    statusAr = "يحتاج رفع درجات PCE أو اختيار إقليم أقل";
    statusEn = "Needs Higher PCE or Lower-Demand Region";
  } else {
    statusKey = "low";
    statusAr = "صعب بهذا المجموع — يُنصح ببديل FP أو إقليم ميسر أو جامعة خاصة";
    statusEn = "Low Match — Consider FP, Accessible Region, or Private";
  }

  // Reverse Simulator: what avg score in 2 weighted (0.2) PCE subjects is needed to hit effectiveBenchmark?
  const neededFromWeighted = Math.max(0, round2(effectiveBenchmark - baseAccess));
  const neededEach2x02 = round2(neededFromWeighted / 0.4); // 2 * 0.2 = 0.4

  return {
    isPostgraduate: false,
    region,
    spec,
    activeFormula,
    isDirectRoute,
    requiredPceCount,
    nmb: conversion.nmb,
    baseAccess: round2(baseAccess),
    uned10FormulaVal,
    pau10FormulaVal,
    altUnedScore,
    altPauScore,
    top2Weighted,
    bonusSum,
    admissionScore,
    targetRange: { low: targetLow, mid: targetMid, high: targetHigh },
    effectiveBenchmark,
    usingCustomTarget,
    gapToTarget,
    modalityMismatch,
    neededEach2x02,
    isAchievableWith2x02: neededEach2x02 <= 10.0,
    statusKey,
    statusAr,
    statusEn,
  };
}

export function evaluateFpCutoff({
  conversion,
  regionId,
  familiaId = "ifc",
  studentTrackId = "ciencias_salud",
  homologacionStatus = "resolved", // "resolved" | "volante" | "none"
  customTargetCutoff = "",
}) {
  const region = getRegionRule(regionId);
  const famBand = FP_FAMILY_CUTOFF_BANDS[familiaId] || {
    baseCutoff: { low: 5.5, mid: 6.5, high: 7.5 },
    relatedTrackId: "ciencias_tecnologia",
    demandLabelAr: "تقدير عام",
    demandLabelEn: "General Estimate",
  };

  const shift = region.fp?.cutoffShift || 0;
  const targetLow = round2(clamp(famBand.baseCutoff.low + shift, 5.0, 9.6));
  const targetMid = round2(clamp(famBand.baseCutoff.mid + shift, 5.0, 9.7));
  const targetHigh = round2(clamp(famBand.baseCutoff.high + shift, 5.0, 9.85));

  const parsedCustom = Number(customTargetCutoff);
  const usingCustomTarget = customTargetCutoff !== "" && Number.isFinite(parsedCustom) && parsedCustom >= 5 && parsedCustom <= 10;
  const effectiveBenchmark = usingCustomTarget ? round2(parsedCustom) : targetMid;

  const fpScore = conversion.belowPass ? 0 : round2(clamp(conversion.nmb, 0, 10));
  const hasTrackPriority =
    famBand.relatedTrackId === studentTrackId ||
    (famBand.relatedTrackId === "ciencias_salud" && studentTrackId === "ciencias_tecnologia");

  let statusKey = "competitive";
  let statusAr = "فرصة مناسبة ضمن حصة الثانوية";
  let statusEn = "Suitable Within Bachillerato Quota";

  if (conversion.belowPass || fpScore < 5.0) {
    statusKey = "ineligible";
    statusAr = "أقل من حد النجاح (5.00 / 10)";
    statusEn = "Below Pass Minimum (5.00 / 10)";
  } else if (homologacionStatus === "none") {
    statusKey = "blocked";
    statusAr = "مطلوب تقديم المعادلة (Volante على الأقل)";
    statusEn = "Homologación Application (Volante) Required";
  } else if (homologacionStatus === "volante") {
    statusKey = "conditional";
    statusAr = "مشروط — المعاهد الحكومية قد تؤخر الأولوية بدون القرار النهائي";
    statusEn = "Conditional — Public Priority May Drop Without Final Resolution";
  } else if (fpScore >= targetHigh || (fpScore >= targetMid && (!region.fp?.modalidadVinculadaPriority || hasTrackPriority))) {
    statusKey = "strong";
    statusAr = "فرصة قبول قوية في FP الحكومي";
    statusEn = "Strong Public FP Chance";
  } else if (fpScore >= targetLow - 0.2) {
    statusKey = "competitive";
    statusAr = "فرصة متوسطة — يُفضل التقديم في عدة معاهد + خطة بديلة خاص";
    statusEn = "Moderate Chance — Apply Across Multiple Centers / Private Backup";
  } else {
    statusKey = "stretch";
    statusAr = "التنافس صعب على هذه العائلة بهذا المجموع — جرب إقليماً أقل أو FP الخاص";
    statusEn = "High Competition for Score — Try Accessible Region or Private FP";
  }

  return {
    region,
    famBand,
    fpScore,
    targetRange: { low: targetLow, mid: targetMid, high: targetHigh },
    effectiveBenchmark,
    usingCustomTarget,
    gapToTarget: round2(fpScore - effectiveBenchmark),
    hasTrackPriority,
    priorityNoticeAr:
      region.fp?.modalidadVinculadaPriority && !hasTrackPriority
        ? "تنبيه: الإقليم يعطي أولوية للطلاب من المسار الثانوي المرتبط قبل مقارنة المجموع فقط."
        : region.fp?.modalidadVinculadaPriority && hasTrackPriority
        ? "ميزة إضافية: مسارك الثانوي متوافق مع العائلة المهنية مما يمنحك أولوية داخل حصة Bachillerato."
        : "الإقليم يرتب المتقدمين داخل الحصة بالدرجة المحولة أساساً.",
    priorityNoticeEn:
      region.fp?.modalidadVinculadaPriority && !hasTrackPriority
        ? "Note: This region prioritizes applicants from a linked Bachillerato track before comparing raw scores."
        : region.fp?.modalidadVinculadaPriority && hasTrackPriority
        ? "Priority Advantage: Your high school track matches this FP family within the Bachillerato quota."
        : "This region ranks applicants within the quota primarily by converted grade.",
    statusKey,
    statusAr,
    statusEn,
  };
}
