/**
 * CrossWorld Data Center — Applicant Eligibility Assessment Engine
 * Evaluates applicant profile strictly against verified Data Center datasets.
 * Outcomes: 'potentially_eligible' | 'conditional' | 'requires_individual_assessment'
 * Never issues legal guarantees or fabricated visa/admission promises.
 */
import { EQUIVALENCY_COUNTRIES, GENERAL_EQUIVALENCY_RULES } from "@/data/datacenter/equivalencyCountries";
import { REGIONAL_ADMISSION_CALENDARS_2026, DEGREE_PROGRAMS_CATALOG } from "@/data/datacenter/universitiesData";
import { FP_REGIONAL_CALENDARS_2026, FP_SYSTEM_OVERVIEW } from "@/data/datacenter/fpData";
import { LEGALIZATION_EN_MAP, getCountryNameEn } from "./dcI18n";

export const ELIGIBILITY_OUTCOMES = {
  POTENTIALLY_ELIGIBLE: "potentially_eligible",
  CONDITIONAL: "conditional",
  REQUIRES_ASSESSMENT: "requires_individual_assessment",
};

export const OUTCOME_LABELS_AR = {
  potentially_eligible: "مؤهل مبدئياً (Potentially Eligible)",
  conditional: "مؤهل بشروط واستيفاء (Conditional / Additional Requirements)",
  requires_individual_assessment: "يتطلب تقييماً فردياً (Requires Individual Assessment)",
};

export const OUTCOME_LABELS_EN = {
  potentially_eligible: "Potentially Eligible",
  conditional: "Conditional (Additional Requirements Needed)",
  requires_individual_assessment: "Requires Individual Assessment",
};

export function evaluateApplicantEligibility({
  countryId = "egipto",
  qualification = "bachillerato", // 'eso' | 'bachillerato' | 'fp_medio' | 'bachelor' | 'master'
  targetPath = "grado", // 'grado' | 'master' | 'fp_medio' | 'fp_superior' | 'homologacion'
  regionId = "madrid",
  languageLevel = "b1", // 'none_a1' | 'a2' | 'b1' | 'b2' | 'c1'
  modality = "presencial", // 'presencial' | 'semipresencial_50' | 'online'
  needsStudentVisa = true,
  isRegulatedTarget = false,
  targetDegreeId = "",
  lang = "ar",
} = {}) {
  const isEn = lang === "en";
  const country = EQUIVALENCY_COUNTRIES.find((c) => c.id === countryId) || EQUIVALENCY_COUNTRIES[0];
  const degree = DEGREE_PROGRAMS_CATALOG.find((d) => d.id === targetDegreeId) || null;
  const uniCal = REGIONAL_ADMISSION_CALENDARS_2026[regionId] || null;
  const fpCal = FP_REGIONAL_CALENDARS_2026[regionId] || null;
  const countryDisplay = isEn ? getCountryNameEn(country) : country.nameAr;
  const legalizationDisplay = isEn
    ? LEGALIZATION_EN_MAP[country.legalizationType] || country.legalizationLabel
    : country.legalizationLabel;

  const verifiedFacts = [];
  const missingDocs = [];
  const obstacles = [];
  const reasons = [];
  const sources = new Set([
    ...(country?.sources || []).map((s) => `${s.title} — ${s.url}`),
    ...(uniCal?.sources || []).map((s) => `${s.title} — ${s.url}`),
  ]);

  let outcome = ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE;
  const rank = (lvl) => ({ none_a1: 0, a2: 1, b1: 2, b2: 3, c1: 4 }[lvl] ?? 0);

  // 1. Country legalization & translation facts (from EQUIVALENCY_COUNTRIES)
  verifiedFacts.push(
    isEn
      ? `Country of qualification (${countryDisplay}): ${legalizationDisplay}.`
      : `دولة المؤهل (${country.nameAr}): ${country.legalizationLabel}.`
  );
  if (!country.inPdf) {
    outcome = ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT;
    obstacles.push(
      isEn
        ? "Country is not listed in the automatic Royal Decree equivalency annex (file is assessed under general Ministry rules)."
        : "الدولة غير مدرجة بجدول معادلات المرسوم المرفق (يُدرس الملف وفق المعايير العامة للوزارة)."
    );
    reasons.push(
      isEn
        ? "Qualification issued under an educational system outside the automatic Royal Decree equivalency tables."
        : "مؤهل صادر من نظام تعليمي خارج جداول المعادلة التلقائية في المرسوم الإسباني."
    );
  }

  missingDocs.push(
    isEn ? "Valid Passport or Residence Card (TIE/NIE)" : "جواز سفر أو إقامة سارية المفعول"
  );
  if (country.legalizationType === "diplomatic") {
    missingDocs.push(
      isEn
        ? "Full diplomatic legalization chain (Ministry of Education + Foreign Affairs + Spanish Embassy on original)"
        : "التصديق الدبلوماسي التسلسلي الكامل (التعليم + الخارجية + السفارة الإسبانية في بلد الإصدار على الأصل)"
    );
  } else if (country.legalizationType === "apostille") {
    missingDocs.push(
      isEn
        ? "Hague Apostille stamp issued in the country of origin on the original document"
        : "ختم أبوستيل لاهاي (Apostilla de la Haya) في بلد الإصدار على الأصل"
    );
  } else {
    verifiedFacts.push(
      isEn
        ? "EU public documents may benefit from legalization exemption under Regulation (EU) 2016/1191."
        : "الوثائق العمومية الأوروبية قد تستفيد من إعفاء التصديق حسب اللائحة EU 2016/1191."
    );
  }

  if (country.translationRequired) {
    missingDocs.push(
      isEn
        ? "Official Sworn Translation into Spanish (Traductor Jurado — MAEC) after legalization"
        : "ترجمة رسمية محلفة إلى الإسبانية (Traductor Jurado — MAEC) بعد التصديق"
    );
  }

  // 2. Visa vs Online Modality rule (RD 1155/2024 BOE hard rule)
  if (needsStudentVisa && modality === "online") {
    outcome = ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT;
    obstacles.push(
      isEn
        ? "Student visa/stay (RD 1155/2024) is NOT eligible for 100% online programmes — requires on-campus or >=50% hybrid attendance at an RCD-authorized centre."
        : "التأشيرة وإقامة الدراسة (RD 1155/2024) غير متاحة للبرامج الأونلاين 100% — يشترط مسار حضوري أو >= 50% حضوري في مركز مرخص بـ RCD."
    );
    sources.add(`BOE RD 1155/2024 — ${FP_SYSTEM_OVERVIEW.immigrationNoteRD1155_2024.sourceUrl}`);
  } else if (needsStudentVisa && (targetPath === "fp_medio" || targetPath === "fp_superior")) {
    obstacles.push(
      isEn
        ? "FP brand accreditation does not replace individual RCD campus code verification before enrolment and student visa filing."
        : "اعتماد شبكة FP لا يغني عن فحص رمز الفرع المحدد في سجل RCD قبل التعاقد وإصدار خطاب القبول للتأشيرة."
    );
    if (outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE) {
      outcome = ELIGIBILITY_OUTCOMES.CONDITIONAL;
    }
  }

  // 3. Academic prerequisite & pathway alignment
  if (targetPath === "grado") {
    if (qualification === "eso") {
      outcome = ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT;
      obstacles.push(
        isEn
          ? "Lower secondary certificate (4º ESO) does not grant university Bachelor (Grado) entry; Bachillerato or an FP track is required first."
          : "شهادة التعليم الإعدادي (ESO) لا تؤهل لدخول البكالوريوس الجامعي في إسبانيا؛ يلزم إتمام Bachillerato أو التدرج عبر FP."
      );
    } else {
      verifiedFacts.push(
        isEn
          ? "Public Bachelor (Grado) entry requires Bachillerato Homologación plus UNEDasiss accreditation."
          : "دخول البكالوريوس (Grado) في الجامعات الحكومية يتطلب اعتماد/معادلة Bachillerato + UNEDasiss."
      );
      missingDocs.push(
        isEn
          ? "UNEDasiss credential application and Spanish Bachillerato Homologación filing"
          : "تقديم/اعتماد UNEDasiss ومعادلة الثانوية العامة الإسبانية (Homologación de Bachillerato)"
      );
      if (outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE && country.legalizationRequired !== false) {
        outcome = ELIGIBILITY_OUTCOMES.CONDITIONAL;
      }
      reasons.push(
        isEn
          ? "Final admission in public universities depends on regional competitive cut-off scores and PCE subject exams."
          : "تأكيد الأهلية النهائية في الحكومي يتوقف على معدل القبول التنافسي الإقليمي وامتحانات PCE."
      );
    }
  } else if (targetPath === "master") {
    if (qualification !== "bachelor" && qualification !== "master") {
      outcome = ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT;
      obstacles.push(
        isEn
          ? "Official University Master's (Máster Oficial) admission requires a completed Bachelor's degree (Grado / Licenciatura)."
          : "الالتحاق بالماجستير الجامعي الرسمي يتطلب الحصول المسبق على شهادة جامعية مكتملة (Grado / بكالوريوس)."
      );
    } else {
      verifiedFacts.push(
        isEn
          ? "Non-regulated official Master's admission uses university access authorization (Autorización de acceso) without waiting for formal Homologación."
          : "دخول الماجستير غير المنظم يتم عبر موافقة وصول من الجامعة (Autorización de acceso) دون انتظار قرار Homologación."
      );
      missingDocs.push(
        isEn
          ? "Bachelor diploma + full academic transcript + proof that the degree grants Master's access in the issuing country"
          : "شهادة التخرج الجامعية + كشف الدرجات + إفادة أهلية الشهادة للدراسات العليا ببلدها"
      );
    }
  } else if (targetPath === "fp_medio") {
    verifiedFacts.push(
      isEn
        ? "FP Grado Medio entry requires 4º ESO equivalency (GESO) or passing the regional entrance exam (age 17+)."
        : "دخول FP Grado Medio يتطلب معادلة 4º ESO (GESO) أو اجتياز اختبار القبول لعمر 17+."
    );
    missingDocs.push(
      isEn ? "Spanish 4º ESO equivalency certificate" : "معادلة الصف المكافئ لـ 4º ESO"
    );
  } else if (targetPath === "fp_superior") {
    if (qualification === "eso") {
      outcome = ELIGIBILITY_OUTCOMES.CONDITIONAL;
      obstacles.push(
        isEn
          ? "Grado Superior entry requires Bachillerato, FP Grado Medio, or passing the entrance exam (age 19+)."
          : "لدخول Grado Superior يلزم إكمال Bachillerato أو FP Grado Medio أو اجتياز امتحان الدخول (19+ سنة)."
      );
    } else {
      verifiedFacts.push(
        isEn
          ? "FP Grado Superior entry requires Bachillerato Homologación or a Technician (FP Grado Medio) diploma."
          : "دخول FP Grado Superior يتطلب معادلة Bachillerato أو لقب FP Grado Medio."
      );
      missingDocs.push(
        isEn
          ? "Bachillerato Homologación receipt/resolution or Técnico diploma"
          : "طلب/قرار معادلة الثانوية (Homologación de Bachillerato) أو لقب Técnico"
      );
    }
  } else if (targetPath === "homologacion") {
    if (qualification !== "bachelor" && qualification !== "master") {
      outcome = ELIGIBILITY_OUTCOMES.REQUIRES_ASSESSMENT;
      obstacles.push(
        isEn
          ? "University Homologación procedures (RD 889/2022 & RD 1074/2026) apply strictly to completed university degrees."
          : "إجراءات Homologación الجامعية (RD 889/2022 و RD 1074/2026) مخصصة لحاملي المؤهلات الجامعية المكتملة."
      );
    } else {
      sources.add(`BOE-A-2026-25029 — ${GENERAL_EQUIVALENCY_RULES.universityRD1074_2026.sourceUrl}`);
      verifiedFacts.push(
        isEn
          ? "Applications before 17/01/2027 fall under RD 889/2022; from 17/01/2027 onwards RD 1074/2026 (ONR-NARIC) applies."
          : "الطلبات قبل 17/01/2027 تخضع لـ RD 889/2022؛ وبعده تدخل منظومة RD 1074/2026 (ONR-NARIC)."
      );
      missingDocs.push(
        isEn
          ? "Detailed syllabus / curriculum (Programa de asignaturas) + Fee Modelo 790/107"
          : "الخطة الدراسية التفصيلية (Programa de asignaturas) + نموذج الرسوم 790/107"
      );
      if (isRegulatedTarget || degree?.isRegulated) {
        outcome = ELIGIBILITY_OUTCOMES.CONDITIONAL;
        reasons.push(
          isEn
            ? "Regulated professions require clinical/academic equivalence review and certified language proficiency (typically B2)."
            : "المهنة المصنفة كمهنة منظمة تتطلب فحص المكافئ السريري/الأكاديمي واللغة (B2 غالباً)."
        );
      }
    }
  }

  // 4. Language threshold check
  const reqLangRank = isRegulatedTarget || degree?.isRegulated || targetPath === "grado" ? 3 : 2;
  if (rank(languageLevel) < reqLangRank) {
    if (outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE) {
      outcome = ELIGIBILITY_OUTCOMES.CONDITIONAL;
    }
    obstacles.push(
      isEn
        ? `Declared language level is below typical entry threshold (${
            reqLangRank === 3 ? "B2 Spanish/English" : "B1/B2 Spanish"
          }). A preparatory language course may be needed.`
        : `المستوى اللغوي الحالي أقل من المعتاد للمسار (${reqLangRank === 3 ? "B2 إسباني/إنجليزي" : "B1/B2 إسباني"}). قد يحتاج العميل سنة لغة تحضيرية.`
    );
  } else {
    verifiedFacts.push(
      isEn
        ? "Declared language level preliminarily meets standard programme thresholds (subject to DELE/SIELE or institution-recognized proof)."
        : "مستوى اللغة المصرّح به يغطي مبدئياً متطلب البرامج المعتادة (رهن تقديم الشهادة الرسمية DELE/SIELE أو ما يعتمدته الجامعة)."
    );
  }

  // 5. Admission deadline reality check
  const cal = targetPath.startsWith("fp") ? fpCal : uniCal;
  const deadlineNote = cal
    ? isEn
      ? `2027-2028 dates awaiting official Spring publication; past 2026 cycle is closed reference (${cal.portalName || cal.regionEs}).`
      : `${cal.nextCycleNote} (البوابة: ${cal.portalName || cal.regionEs})`
    : isEn
    ? "Public 2027-2028 dates are awaiting official publication; private universities & FP networks accept early rolling applications."
    : "دورة 2027–2028 الحكومية بانتظار النشر الرسمي؛ الجامعات ومراكز FP الخاصة تقبل ملفات مبكرة وفق توفر المقاعد.";

  if (reasons.length === 0) {
    reasons.push(
      isEn
        ? outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE
          ? "Core academic background, language, and modality align with verified rules, subject to legalization and seat availability."
          : "Additional legalization, language certification, or RCD/degree verification steps must be fulfilled prior to final clearance."
        : outcome === ELIGIBILITY_OUTCOMES.POTENTIALLY_ELIGIBLE
        ? "المؤهل الأساسي واللغة ومسار الدراسة تتوافق مبدئياً مع القواعد الموثقة، رهناً بالتصديق والمقاعد."
        : "توجد متطلبات استيفاء/معادلة أو فحوص مركز/لغة يتعين إتمامها قبل الحسم النهائي."
    );
  }

  return {
    outcome,
    outcomeLabel: isEn ? OUTCOME_LABELS_EN[outcome] : OUTCOME_LABELS_AR[outcome],
    outcomeLabelAr: OUTCOME_LABELS_AR[outcome],
    outcomeLabelEn: OUTCOME_LABELS_EN[outcome],
    preliminaryNotice: isEn
      ? "Preliminary guidance assessment based on verified Data Center records; not a final legal decision or guarantee of admission, equivalency, or visa approval."
      : "تقييم إرشادي أولي مبني على قواعد البيانات الموثقة وليس قراراً قانونياً نهائياً أو ضماناً للقبول أو المعادلة أو التأشيرة.",
    countrySummary: isEn
      ? `${countryDisplay} (${country.nameEs}) — ${legalizationDisplay}`
      : `${country.nameAr} (${country.nameEs}) — ${country.legalizationLabel}`,
    verifiedFacts,
    missingDocs: Array.from(new Set(missingDocs)),
    obstacles: Array.from(new Set(obstacles)),
    reasons,
    deadlineNote,
    sources: Array.from(sources),
  };
}
