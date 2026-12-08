/**
 * CrossWorld Data Center — Centralized Multilingual Research Search Engine
 * Supports: Arabic / Spanish / English query expansion, token-level synonyms,
 * acronym normalization, bounded typo tolerance (Damerau-Levenshtein),
 * tiered relevance ranking, claim-level verification metadata, and explicit missing-field filter semantics.
 */

import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
  UNIVERSITY_BRANCHES,
  DEGREE_PROGRAMS_CATALOG,
  REGIONAL_ADMISSION_CALENDARS_2026,
  REGULATED_PROFESSIONS_36,
  REGULATED_PROFESSIONS_UPDATES_2027,
} from "@/data/datacenter/universitiesData";
import {
  FP_FAMILIAS_26,
  FP_CYCLES_CATALOG,
  FP_PUBLIC_CENTERS,
  FP_PRIVATE_CENTERS,
  FP_REGIONAL_CALENDARS_2026,
} from "@/data/datacenter/fpData";
import { FP_CAMPUS_REGISTRY } from "@/data/datacenter/fpCampusesData";
import {
  EQUIVALENCY_COUNTRIES,
  GENERAL_EQUIVALENCY_RULES,
} from "@/data/datacenter/equivalencyCountries";
import { VERIFICATION_STATUS, makeClaim, makeSource } from "@/data/datacenter/schema";

// ─── Text Normalization & Multilingual Synonyms ────────────────────────────────

export function normalizeText(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // strip Latin diacritics (á -> a, ñ -> n)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // strip Arabic harakat & tatweel
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[-_/.,()·•:;|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Cross-language concept clusters so Arabic/English/Spanish queries discover all matching records
const SYNONYM_CLUSTERS = [
  ["nursing", "enfermeria", "enfermero", "تمريض", "ممرض", "tcae"],
  ["medicine", "medicina", "medico", "doctor", "طب", "طبيب", "طب بشري"],
  ["dentistry", "odontologia", "dentista", "اسنان", "طب اسنان"],
  ["pharmacy", "farmacia", "farmaceutico", "صيدلة", "صيدلي"],
  ["veterinary", "veterinaria", "بيطرة", "طب بيطري"],
  ["physiotherapy", "fisioterapia", "علاج طبيعي"],
  ["architecture", "arquitectura", "هندسة معمارية", "عمارة"],
  ["computer science", "informatica", "software", "programming", "برمجة", "حاسوب", "كمبيوتر", "daw", "dam", "asir"],
  ["law", "derecho", "abogado", "محاماة", "قانون", "حقوق"],
  ["business", "ade", "bba", "management", "ادارة اعمال", "بيزنس", "اقتصاد"],
  ["economics", "economia", "finance", "finanzas", "accounting", "contabilidad", "مالية", "محاسبة"],
  ["marketing", "advertising", "publicidad", "تسويق", "اعلان"],
  ["international relations", "relaciones internacionales", "political science", "علاقات دولية", "علوم سياسية"],
  ["journalism", "periodismo", "comunicacion", "media", "اعلام", "صحافة"],
  ["biotechnology", "biotecnologia", "biomedicine", "biomedicina", "تكنولوجيا حيوية", "طب حيوي"],
  ["mathematics", "matematicas", "physics", "fisica", "chemistry", "quimica", "biology", "biologia", "رياضيات", "فيزياء", "كيمياء", "احياء"],
  ["translation", "traduccion", "interpretacion", "ترجمة", "لغات"],
  ["design", "diseno", "bellas artes", "fine arts", "تصميم", "فنون"],
  ["mechanical engineering", "ingenieria mecanica", "هندسة ميكانيكية", "electrical engineering", "ingenieria electrica", "هندسة كهربائية"],
  ["speech therapy", "logopedia", "تخاطب", "نطق", "optometry", "optometria", "بصريات", "podiatry", "podologia", "occupational therapy", "terapia ocupacional"],
  ["high school equivalency", "homologacion de bachillerato", "bachillerato", "معادلة الثانوية", "معادلة الشهادة", "ثانوية عامة", "loe"],
  ["vocational education", "formacion profesional", "fp", "تكوين مهني", "التكوين المهني", "مهني", "todofp"],
  ["apostille", "apostilla", "legalization", "legalizacion", "تصديق", "ابوستيل", "لاهاي", "توثيق"],
  ["diplomatic legalization", "legalizacion diplomatica", "مسار دبلوماسي", "سفارة", "قنصلية"],
  ["homologation", "homologacion", "equivalencia", "convalidacion", "معادلة", "معادله", "889/2022", "1074/2026", "onr naric", "المعادلات"],
  ["egypt", "egipto", "مصر", "مصري", "ثانوية ازهرية"],
  ["algeria", "argelia", "الجزائر", "جزائري"],
  ["morocco", "marruecos", "المغرب", "مغربي", "بكالوريا"],
  ["saudi arabia", "arabia saudita", "السعودية", "توجيهي"],
  ["uae", "united arab emirates", "emiratos", "الامارات"],
  ["bangladesh", "banglades", "بنغلاديش", "بنجلاديش"],
  ["pakistan", "باكستان"],
  ["uk", "united kingdom", "reino unido", "بريطانيا", "بريطاني", "igcse", "a level"],
  ["usa", "united states", "estados unidos", "امريكا", "امريكي", "high school"],
  ["spain", "espana", "اسبانيا"],
  ["visa", "estancia por estudios", "student residence", "اقامة دراسة", "فيزا", "تاشيرة", "1155/2024"],
  ["actuary", "actuario", "اكتواري", "خبير اكتواري"],
  ["madrid", "مدريد", "ucm", "uam", "upm", "uc3m", "uah", "urjc"],
  ["barcelona", "cataluna", "برشلونة", "كتالونيا", "ub", "uab", "upc", "upf"],
  ["granada", "andalucia", "غرناطة", "الاندلس", "ugr", "us", "uma"],
  ["valencia", "فالنسيا", "uv", "upv", "ua"],
  ["public university", "universidad publica", "جامعة حكومية", "جامعات حكومية", "حكومي"],
  ["private university", "universidad privada", "جامعة خاصة", "جامعات خاصة", "خاص"],
  ["admission", "admissions", "preinscripcion", "deadlines", "مواعيد القبول", "تواريخ", "تقويم"],
];

const NORMALIZED_CLUSTERS = SYNONYM_CLUSTERS.map((c) => c.map(normalizeText));

export function expandQueryTokens(rawQuery) {
  const normQ = normalizeText(rawQuery);
  if (!normQ) return { normQ: "", tokens: [], variants: [], tokenExpansions: [] };

  const variants = new Set([normQ]);
  const tokens = normQ.split(" ").filter((t) => t.length >= 2);
  const tokenExpansions = [];

  // Phrase-level cluster matching
  NORMALIZED_CLUSTERS.forEach((normCluster) => {
    const hit = normCluster.some(
      (term) => term === normQ || (normQ.length >= 3 && (term.includes(normQ) || normQ.includes(term)))
    );
    if (hit) {
      normCluster.forEach((t) => variants.add(t));
    }
  });

  // Token-level cluster matching for mixed-language and multiword queries (e.g., "medicina madrid", "معادلة مصر")
  tokens.forEach((tok) => {
    const expandedForTok = new Set([tok]);
    NORMALIZED_CLUSTERS.forEach((normCluster) => {
      const hit = normCluster.some(
        (term) =>
          term === tok ||
          (tok.length >= 3 && (term.split(" ").includes(tok) || (tok.length >= 4 && term.includes(tok))))
      );
      if (hit) {
        normCluster.forEach((t) => {
          variants.add(t);
          expandedForTok.add(t);
        });
      }
    });
    tokenExpansions.push(Array.from(expandedForTok));
  });

  return { normQ, tokens, variants: Array.from(variants), tokenExpansions };
}

/**
 * Bounded Damerau-Levenshtein edit distance with early cutoff for fast typo tolerance.
 */
function boundedEditDistance(a, b, maxDist = 2) {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const dp = Array.from({ length: lenA + 1 }, () => new Array(lenB + 1).fill(0));
  for (let i = 0; i <= lenA; i += 1) dp[i][0] = i;
  for (let j = 0; j <= lenB; j += 1) dp[0][j] = j;

  for (let i = 1; i <= lenA; i += 1) {
    let rowMin = Infinity;
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[lenA][lenB];
}

// Lookup maps for enriched search descriptions
const PUB_UNI_MAP = Object.fromEntries(SPANISH_PUBLIC_UNIVERSITIES.map((u) => [u.id, u]));
const PRIV_UNI_MAP = Object.fromEntries(SPANISH_PRIVATE_UNIVERSITIES.map((u) => [u.id, u]));

// ─── Index Builder ─────────────────────────────────────────────────────────────

export const RECORD_CATEGORIES = {
  degree: { labelAr: "التخصصات الجامعية", group: "universities" },
  public_university: { labelAr: "الجامعات الحكومية", group: "universities" },
  private_university: { labelAr: "الجامعات الخاصة", group: "universities" },
  fp_program: { labelAr: "برامج التكوين المهني (FP)", group: "fp" },
  fp_familia: { labelAr: "المجالات المهنية (26 Familia)", group: "fp" },
  public_fp_portal: { labelAr: "بوابات FP الحكومية", group: "fp" },
  private_fp: { labelAr: "شبكات FP الخاصة", group: "fp" },
  fp_campus: { labelAr: "فروع ومقار FP (تحقق RCD)", group: "fp" },
  country: { labelAr: "معادلة الشهادات حسب الدولة", group: "equivalency" },
  procedure: { labelAr: "الإجراءات القانونية والاعتراف", group: "equivalency" },
  admission_calendar: { labelAr: "تقويم القبول والمواعيد", group: "admissions" },
  profession: { labelAr: "المهن المنظمة في إسبانيا", group: "professions" },
};

function buildProcedureRecords() {
  const rd889 = GENERAL_EQUIVALENCY_RULES.universityRD889_2022;
  const rd1074 = GENERAL_EQUIVALENCY_RULES.universityRD1074_2026;
  return [
    {
      id: "proc_convalidacion_parcial",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "إجراء جامعي",
      titleAr: "معادلة الدراسات الجامعية الجزئية (نقل ساعات/مواد)",
      titleEs: "Convalidación de estudios universitarios extranjeros parciales",
      alternativeNames: ["Convalidación", "نقل ساعات جامعية", "استكمال دراسة في إسبانيا"],
      country: "España",
      location: "مباشرة لدى الجامعة الإسبانية",
      description: "لا تُقدَّم للوزارة؛ تتولى الجامعة الإسبانية التي يطلب الطالب الالتحاق بها دراسة المواد المنجزة ومعادلتها.",
      officialUrl: rd1074.sourceUrl,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      createdAt: "2026-06-01",
      updatedAt: "2026-11-30",
      lastVerifiedAt: "2026-11-30",
      nextReviewAt: "2027-05-30",
      relatedIds: ["proc_bachillerato_loe"],
      sources: [
        makeSource({ title: "RD 889/2022 & RD 1074/2026 — Convalidación universitaria", url: rd1074.sourceUrl, publisher: "BOE", sourceCategory: "boe" }),
      ],
      claims: [
        makeClaim({ key: "authority", labelAr: "الجهة المختصة", value: "الجامعة الإسبانية المستقبِلة مباشرةً (لا الوزارة)", status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "BOE", sourceUrl: rd1074.sourceUrl }),
      ],
      keywords: ["convalidacion", "estudios parciales", "transfer", "نقل ساعات", "معادلة جزئية", "معادلة مواد"],
      meta: { kind: "convalidacion", data: rd889 },
    },
    {
      id: "proc_bachillerato_loe",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "معادلة الثانوي",
      titleAr: "معادلة الثانوية العامة والإعدادية الأجنبية (LOE / Orden 1996)",
      titleEs: "Homologación y convalidación de títulos no universitarios (Bachillerato / ESO)",
      alternativeNames: ["معادلة الثانوية العامة", "LOE", "Orden 30 de abril de 1996", "ESO", "Bachiller"],
      country: "España",
      location: "وزارة التعليم (MEFPD) / السفارات / الأقاليم المفوضة",
      description: "معادلة الصفوف والشهادات غير الجامعية للالتحاق بالجامعة أو التكوين المهني، وتختلف شروط التصديق حسب الدولة.",
      officialUrl: "https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/catalogo/gestion-titulos/estudios-no-universitarios/titulos-extranjeros/homologacion-convalidacion-no-universitarios.html",
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      createdAt: "2026-06-01",
      updatedAt: "2026-11-30",
      lastVerifiedAt: "2026-11-30",
      nextReviewAt: "2027-05-30",
      relatedIds: ["country_egipto", "country_arabia_saudita", "proc_legalization_apostille"],
      sources: [
        makeSource({ title: "Homologación de títulos no universitarios — MEFPD", url: "https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/catalogo/gestion-titulos/estudios-no-universitarios/titulos-extranjeros/homologacion-convalidacion-no-universitarios.html", publisher: "MEFPD", sourceCategory: "ministry" }),
      ],
      claims: [
        makeClaim({ key: "basis", labelAr: "الأساس القانوني", value: "LOE & Orden 30/04/1996 — شرط النجاح الكامل في الصفوف", status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "MEFPD", sourceUrl: "https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/catalogo/gestion-titulos/estudios-no-universitarios/titulos-extranjeros/homologacion-convalidacion-no-universitarios.html" }),
      ],
      keywords: ["معادلة الثانوية", "homologacion de bachillerato", "bachillerato", "eso", "geso", "high school equivalency", "unedasiss"],
      meta: { kind: "non_univ", data: GENERAL_EQUIVALENCY_RULES },
    },
    {
      id: "proc_legalization_apostille",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "تصديق وترجمة",
      titleAr: "دليل التصديق (أبوستيل لاهاي مقابل المسار الدبلوماسي) والترجمة المحلفة",
      titleEs: "Legalización, Apostilla de la Haya y Traducción Jurada (MAEC)",
      alternativeNames: ["أبوستيل لاهاي", "Apostilla", "Traducción Jurada", "التصديق الدبلوماسي"],
      country: "Internacional / España",
      location: "بلد الإصدار وعلى الوثائق الأصلية دائماً",
      description: "قواعد تصديق الوثائق الأكاديمية مقابل المدنية مقابل الخاصة + متى يُقبل الأبوستيل ومتى يلزم التصديق القنصلي.",
      officialUrl: "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41",
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      createdAt: "2026-06-01",
      updatedAt: "2026-11-30",
      lastVerifiedAt: "2026-11-30",
      nextReviewAt: "2027-05-30",
      sources: [
        makeSource({ title: "HCCH 1961 Apostille Convention Status Table", url: "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41", publisher: "HCCH", sourceCategory: "ministry" }),
      ],
      claims: [
        makeClaim({ key: "origin_rule", labelAr: "قاعدة بلد الإصدار", value: "التصديق دائماً في بلد الإصدار وعلى الوثيقة الأصلية", status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "HCCH / MAEC", sourceUrl: "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41" }),
      ],
      keywords: ["apostilla", "apostille", "legalizacion", "legalization", "traductor jurado", "تصديق", "ابوستيل", "ترجمة محلفة", "دبلوماسي"],
      meta: { kind: "legalization", data: GENERAL_EQUIVALENCY_RULES },
    },
  ];
}

function buildSearchIndex() {
  const records = [];

  // 1. Degrees
  const BRANCH_MAP = Object.fromEntries(UNIVERSITY_BRANCHES.map((b) => [b.id, b]));
  DEGREE_PROGRAMS_CATALOG.forEach((d) => {
    const pubUnis = d.publicUniversityIds.map((id) => PUB_UNI_MAP[id]).filter(Boolean);
    const privUnis = d.privateUniversityIds.map((id) => PRIV_UNI_MAP[id]).filter(Boolean);
    const branchObj = BRANCH_MAP[d.branchId];
    records.push({
      id: `deg_${d.id}`,
      type: "degree",
      categoryGroup: "universities",
      categoryLabel: RECORD_CATEGORIES.degree.labelAr,
      titleAr: d.titleAr,
      titleEs: d.titleEs,
      alternativeNames: d.aliases || [],
      country: "España",
      location: `${pubUnis.length} حكومية · ${privUnis.length} خاصة`,
      description: `${d.isRegulated ? "مهنة منظمة" : "تخصص غير منظم"} · ${d.level}`,
      sector: pubUnis.length && privUnis.length ? "both" : pubUnis.length ? "public" : "private",
      isRegulated: d.isRegulated,
      levelTag: d.level,
      languageReq: d.languageReq,
      academicYear: "2027-2028",
      verificationStatus: d.verificationStatus,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
      lastVerifiedAt: d.lastVerifiedAt,
      nextReviewAt: d.nextReviewAt,
      sources: d.sources,
      claims: d.claims,
      internalNotes: d.internalNotes || "",
      relatedIds: [...d.publicUniversityIds.slice(0, 6).map((id) => `pub_uni_${id}`), ...d.privateUniversityIds.slice(0, 4).map((id) => `priv_uni_${id}`)],
      officialUrl: d.sourceUrl,
      keywords: [d.branch, branchObj?.nameAr, d.branchId, d.regulatedProfession, d.level, "degree", "grado", "master", "تخصص"].filter(Boolean),
      meta: { degree: d, pubUnis, privUnis },
    });
  });

  // 2. Public Universities
  SPANISH_PUBLIC_UNIVERSITIES.forEach((u) => {
    const cal = REGIONAL_ADMISSION_CALENDARS_2026[u.regionId] || null;
    records.push({
      id: `pub_uni_${u.id}`,
      type: "public_university",
      categoryGroup: "universities",
      categoryLabel: RECORD_CATEGORIES.public_university.labelAr,
      titleAr: u.nameAr,
      titleEs: `${u.nameEs} (${u.acronym})`,
      alternativeNames: [u.acronym, u.nameEs],
      country: "España",
      location: `${u.city} — ${u.regionEs}`,
      description: `جامعة حكومية رسمية · ${u.languagePolicy}`,
      sector: "public",
      region: u.regionEs,
      city: u.city,
      levelTag: "Grado / Máster / Doctorado",
      modality: u.id === "uned" ? "Online / Semipresencial" : "Presencial",
      admissionStatus: cal?.nextCycle2027Status || "awaiting_publication",
      academicYear: "2027-2028",
      verificationStatus: u.verificationStatus,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      lastVerifiedAt: u.lastVerifiedAt,
      nextReviewAt: u.nextReviewAt,
      sources: u.sources,
      claims: u.claims,
      internalNotes: u.internalNotes || "",
      relatedIds: cal ? [`cal_uni_${cal.id}`] : [],
      officialUrl: u.url,
      keywords: [u.acronym, u.city, u.regionEs, ...(u.areas || []), "حكومي", "public", "universidad", "جامعة"],
      meta: { university: u, isPublic: true, calendar: cal },
    });
  });

  // 3. Private Universities
  SPANISH_PRIVATE_UNIVERSITIES.forEach((u) => {
    records.push({
      id: `priv_uni_${u.id}`,
      type: "private_university",
      categoryGroup: "universities",
      categoryLabel: RECORD_CATEGORIES.private_university.labelAr,
      titleAr: u.nameAr,
      titleEs: `${u.nameEs} (${u.acronym})`,
      alternativeNames: [u.acronym, u.nameEs],
      country: "España",
      location: `${u.city} — ${u.regionEs}`,
      description: `جامعة خاصة (${u.modality}) · ${u.tuitionRange}`,
      sector: "private",
      region: u.regionEs,
      city: u.city,
      levelTag: "Grado / Máster",
      modality: u.modality,
      admissionStatus: "open",
      academicYear: "2027-2028",
      verificationStatus: u.verificationStatus,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      lastVerifiedAt: u.lastVerifiedAt,
      nextReviewAt: u.nextReviewAt,
      sources: u.sources,
      claims: u.claims,
      internalNotes: u.internalNotes || "",
      officialUrl: u.url,
      keywords: [u.acronym, u.city, u.regionEs, u.modality, ...(u.areas || []), "خاص", "private", "universidad", "جامعة"],
      meta: { university: u, isPublic: false, calendar: null },
    });
  });

  // 4. FP Programmes / Cycles
  FP_CYCLES_CATALOG.forEach((c) => {
    const levelTag =
      c.level.toLowerCase().includes("medio") && c.level.toLowerCase().includes("superior")
        ? "medio_superior"
        : c.level.toLowerCase().includes("medio")
        ? "medio"
        : "superior";
    records.push({
      id: `fp_cyc_${c.id}`,
      type: "fp_program",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.fp_program.labelAr,
      titleAr: c.titleAr,
      titleEs: c.titleEs,
      alternativeNames: c.aliases || [],
      country: "España",
      location: `${c.publicRegions.length} أقاليم حكومية · ${c.privateProviderIds.length} شبكات خاصة`,
      description: `${c.level} · ${c.familiaEs} · ${c.isRegulated ? "منظم" : "غير منظم"}`,
      sector: "both",
      isRegulated: c.isRegulated,
      levelTag,
      familiaId: c.familiaId,
      modality: "Presencial / Dual",
      academicYear: "2026-2027 / 2027-2028",
      verificationStatus: c.verificationStatus,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      lastVerifiedAt: c.lastVerifiedAt,
      nextReviewAt: c.nextReviewAt,
      sources: c.sources,
      claims: c.claims,
      internalNotes: "",
      relatedIds: [`fp_fam_${c.familiaId}`, ...c.privateProviderIds.map((p) => `fp_priv_${p}`)],
      officialUrl: c.sourceUrl,
      keywords: [c.familiaEs, c.level, ...(c.aliases || []), "fp", "formacion profesional", "تكوين مهني", "vocational education"],
      meta: { cycle: c },
    });
  });

  // 5. FP Professional Families
  FP_FAMILIAS_26.forEach((f) => {
    records.push({
      id: `fp_fam_${f.id}`,
      type: "fp_familia",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.fp_familia.labelAr,
      titleAr: f.nameAr,
      titleEs: `${f.nameEs} (${f.code})`,
      alternativeNames: [f.code, f.nameEs],
      country: "España",
      location: "تصنيف TodoFP الوطني",
      description: `عائلة مهنية رسمية — الرمز ${f.code}`,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      createdAt: "2026-06-01",
      updatedAt: "2026-11-30",
      lastVerifiedAt: "2026-11-30",
      nextReviewAt: "2027-05-30",
      sources: [
        makeSource({ title: `TodoFP — Familia ${f.code}`, url: "https://www.todofp.es/que-estudiar/familias-profesionales.html", publisher: "MEFPD", sourceCategory: "todofp" }),
      ],
      claims: [
        makeClaim({ key: "classification", labelAr: "التصنيف الوطني الرسمي", value: `TodoFP Familia ${f.code}`, status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "TodoFP", sourceUrl: "https://www.todofp.es/que-estudiar/familias-profesionales.html" }),
      ],
      officialUrl: "https://www.todofp.es/que-estudiar/familias-profesionales.html",
      keywords: [f.code, "familia profesional", "عائلة مهنية", "fp"],
      meta: { familia: f },
    });
  });

  // 6. Public FP Portals
  FP_PUBLIC_CENTERS.forEach((p) => {
    const cal = FP_REGIONAL_CALENDARS_2026[p.regionId] || null;
    records.push({
      id: `fp_pub_${p.id}`,
      type: "public_fp_portal",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.public_fp_portal.labelAr,
      titleAr: p.nameAr,
      titleEs: p.nameEs,
      alternativeNames: [p.regionId],
      country: "España",
      location: p.cities,
      description: `بوابة قبول حكومية · ${p.tuition}`,
      sector: "public",
      region: cal?.regionEs || p.regionId,
      city: p.cities,
      levelTag: "medio_superior",
      modality: "Presencial",
      admissionStatus: cal?.nextCycle2027Status || "awaiting_publication",
      academicYear: "2027-2028",
      verificationStatus: p.verificationStatus,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      lastVerifiedAt: p.lastVerifiedAt,
      nextReviewAt: p.nextReviewAt,
      sources: p.sources,
      claims: p.claims,
      internalNotes: p.internalNotes || "",
      relatedIds: cal ? [`cal_fp_${cal.id}`] : [],
      officialUrl: p.url,
      keywords: [p.cities, p.regionId, "تكوين مهني حكومي", "fp publica"],
      meta: { portal: p, calendar: cal },
    });
  });

  // 7. Private FP Provider Networks
  FP_PRIVATE_CENTERS.forEach((p) => {
    const campuses = FP_CAMPUS_REGISTRY.filter((c) => c.providerId === p.id);
    records.push({
      id: `fp_priv_${p.id}`,
      type: "private_fp",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.private_fp.labelAr,
      titleAr: p.nameAr,
      titleEs: p.nameEs,
      alternativeNames: [p.id, p.nameEs],
      country: "España",
      location: p.cities,
      description: `${p.modality} · ${p.tuitionRange}`,
      sector: "private",
      region: (p.regions || []).join(" / "),
      city: p.cities,
      levelTag: "medio_superior",
      modality: p.modality,
      admissionStatus: "open",
      academicYear: "2026-2027 / 2027-2028",
      verificationStatus: p.verificationStatus,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      lastVerifiedAt: p.lastVerifiedAt,
      nextReviewAt: p.nextReviewAt,
      sources: p.sources,
      claims: p.claims,
      internalNotes: p.internalNotes || "",
      relatedIds: campuses.map((c) => `fp_camp_${c.id}`),
      officialUrl: p.url,
      keywords: [p.cities, p.modality, ...(p.regions || []), "تكوين مهني خاص", "fp privada"],
      meta: { provider: p, campuses },
    });
  });

  // 7B. FP Registered / Tracked Campuses (Phase 9)
  FP_CAMPUS_REGISTRY.forEach((c) => {
    records.push({
      id: `fp_camp_${c.id}`,
      type: "fp_campus",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.fp_campus.labelAr,
      titleAr: c.campusNameAr,
      titleEs: c.campusNameEs,
      alternativeNames: [c.providerNameEs, c.officialCentreName, ...(c.programmesSample || [])],
      country: "España",
      location: `${c.city} — ${c.regionEs}`,
      description: `${c.modality} · ${c.visaEligibility === "ineligible" ? "غير مؤهل للتأشيرة (أونلاين)" : c.rcdCode ? `RCD ${c.rcdCode}` : "بانتظار فحص RCD الفردي"}`,
      sector: "private",
      region: c.regionEs,
      city: c.city,
      levelTag: "medio_superior",
      modality: c.modality,
      academicYear: c.academicYear,
      verificationStatus: c.verificationStatus,
      createdAt: "2026-11-30",
      updatedAt: "2026-11-30",
      lastVerifiedAt: c.lastVerifiedAt,
      nextReviewAt: "2027-02-28",
      sources: c.sources,
      claims: [
        makeClaim({
          key: "rcd_code",
          labelAr: "الرمز الرسمي في RCD",
          value: c.rcdCode ? c.rcdCode : "غير مسجل محلياً — يلزم التحقق اليدوي من سجل RCD عند التعاقد",
          status: c.rcdCode ? VERIFICATION_STATUS.VERIFIED : VERIFICATION_STATUS.UNVERIFIED,
          sourceTitle: "RCD / MEFPD",
          sourceUrl: c.rcdLookupUrl,
        }),
        makeClaim({
          key: "visa_eligibility",
          labelAr: "أهلية إقامة الدراسة (RD 1155/2024)",
          value: c.visaNote,
          status: c.visaEligibility === "ineligible" ? VERIFICATION_STATUS.VERIFIED : VERIFICATION_STATUS.PARTIALLY_VERIFIED,
          sourceTitle: "BOE RD 1155/2024",
          sourceUrl: "https://www.boe.es/eli/es/rd/2024/11/19/1155",
        }),
      ],
      internalNotes: c.visaNote,
      relatedIds: [`fp_priv_${c.providerId}`],
      officialUrl: c.sources?.[0]?.url || c.rcdLookupUrl,
      keywords: [c.providerNameEs, c.city, c.regionEs, c.modality, ...(c.programmesSample || []), "rcd", "فرع", "مركز"],
      meta: { campus: c },
    });
  });

  // 8. Equivalency Countries
  EQUIVALENCY_COUNTRIES.forEach((c) => {
    records.push({
      id: `country_${c.id}`,
      type: "country",
      categoryGroup: "equivalency",
      categoryLabel: RECORD_CATEGORIES.country.labelAr,
      titleAr: c.nameAr,
      titleEs: c.nameEs,
      alternativeNames: [c.nameEs, c.decreeRef],
      country: c.nameEs,
      location: c.regionGroup,
      description: `${c.legalizationLabel}${c.inPdf ? ` · مرسوم PDF ص ${c.pdfPage}` : ""}`,
      region: c.regionGroup,
      legalizationType: c.legalizationType,
      inPdf: c.inPdf,
      translationRequired: c.translationRequired,
      verificationStatus: c.verificationStatus,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      lastVerifiedAt: c.lastVerifiedAt,
      nextReviewAt: c.nextReviewAt,
      sources: c.sources,
      claims: c.claims,
      internalNotes: c.internalNotes || "",
      relatedIds: ["proc_bachillerato_loe", "proc_legalization_apostille"],
      officialUrl: c.legalizationSource || c.sources?.[0]?.url || "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41",
      keywords: [
        c.regionGroup,
        c.legalizationLabel,
        c.legalizationType === "apostille"
          ? "apostille apostilla أبوستيل لاهاي"
          : c.legalizationType === "eu_exempt"
          ? "eu exempt اتحاد اوروبي معفى"
          : "diplomatic دبلوماسي قنصلي سفارة",
        "معادلة",
        "equivalencia",
        "homologacion",
        "تصديق",
      ],
      meta: { country: c },
    });
  });

  // 9. Procedures & Guides
  records.push(...buildProcedureRecords());

  // 10. Admission Calendars (Universities & FP)
  Object.values(REGIONAL_ADMISSION_CALENDARS_2026).forEach((cal) => {
    records.push({
      id: `cal_uni_${cal.id}`,
      type: "admission_calendar",
      categoryGroup: "admissions",
      categoryLabel: "تقويم جامعي إقليمي",
      titleAr: `مواعيد الجامعات الحكومية — ${cal.nameAr}`,
      titleEs: `${cal.nameEs} (${cal.portalName})`,
      alternativeNames: [cal.portalName, cal.nameEs],
      country: "España",
      location: cal.portalName,
      description: cal.nextCycleNote,
      sector: "public",
      region: cal.nameEs,
      levelTag: "Grado / Máster",
      admissionStatus: cal.nextCycle2027Status,
      academicYear: cal.academicYearCurrent || "2027-2028",
      verificationStatus: cal.verificationStatus,
      createdAt: cal.createdAt,
      updatedAt: cal.updatedAt,
      lastVerifiedAt: cal.lastVerifiedAt,
      nextReviewAt: cal.nextReviewAt,
      sources: cal.sources,
      claims: cal.claims,
      internalNotes: "دورة 2026-2027 للرجوع التاريخي فقط؛ لا يجوز تقديمها للعملاء كمواعيد مؤكدة لعام 2027.",
      officialUrl: cal.portalUrl,
      keywords: [cal.portalName, "preinscripcion", "مواعيد الجامعات", "قبول جامعي", "calendar"],
      meta: { kind: "university", calendar: cal },
    });
  });

  Object.values(FP_REGIONAL_CALENDARS_2026).forEach((cal) => {
    records.push({
      id: `cal_fp_${cal.id}`,
      type: "admission_calendar",
      categoryGroup: "admissions",
      categoryLabel: "تقويم تكوين مهني إقليمي",
      titleAr: `مواعيد FP الحكومي — ${cal.regionAr}`,
      titleEs: `${cal.regionEs} (FP Pública)`,
      alternativeNames: [cal.regionEs],
      country: "España",
      location: cal.regionEs,
      description: cal.nextCycleNote,
      sector: "public",
      region: cal.regionEs,
      levelTag: "medio_superior",
      admissionStatus: cal.nextCycle2027Status,
      academicYear: cal.academicYearCurrent || "2027-2028",
      verificationStatus: cal.verificationStatus,
      createdAt: cal.createdAt,
      updatedAt: cal.updatedAt,
      lastVerifiedAt: cal.lastVerifiedAt,
      nextReviewAt: cal.nextReviewAt,
      sources: cal.sources,
      claims: cal.claims,
      internalNotes: "تواريخ 2026-2027 تاريخية ومغلقة.",
      officialUrl: cal.portalUrl,
      keywords: ["fp calendar", "مواعيد التكوين المهني", "تكوين مهني"],
      meta: { kind: "fp", calendar: cal },
    });
  });

  // 11. Regulated Professions (36 RD 889/2022 + Actuario/a RD 1074/2026)
  REGULATED_PROFESSIONS_36.forEach((group, gIdx) => {
    group.items.forEach((itemName, pIdx) => {
      records.push({
        id: `prof_${gIdx}_${pIdx}`,
        type: "profession",
        categoryGroup: "professions",
        categoryLabel: RECORD_CATEGORIES.profession.labelAr,
        titleAr: itemName,
        titleEs: itemName.split("(")[0].trim(),
        alternativeNames: [group.group],
        country: "España",
        location: group.group,
        description: "مهنة منظمة في إسبانيا (RD 889/2022) — تتطلب Homologación أو لقب مؤهِّل",
        isRegulated: true,
        verificationStatus: VERIFICATION_STATUS.VERIFIED,
        createdAt: "2026-06-01",
        updatedAt: "2026-11-30",
        lastVerifiedAt: "2026-11-30",
        nextReviewAt: "2027-01-17",
        sources: [
          makeSource({ title: "RD 889/2022 — Anexo I Profesiones Reguladas", url: "https://www.boe.es/eli/es/rd/2022/10/18/889", publisher: "BOE", sourceCategory: "boe" }),
        ],
        claims: [
          makeClaim({ key: "regulated", labelAr: "الحاجة للمعادلة المهنية", value: "Homologación إلزامية لمزاولة المهنة", status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "BOE RD 889/2022", sourceUrl: "https://www.boe.es/eli/es/rd/2022/10/18/889" }),
        ],
        relatedIds: ["proc_convalidacion_parcial"],
        officialUrl: "https://www.boe.es/eli/es/rd/2022/10/18/889",
        keywords: [itemName, group.group, "منظمة", "regulated profession", "homologacion", "مهنة منظمة"],
        meta: { profession: itemName, group: group.group, isFutureUpdate: false },
      });
    });
  });

  REGULATED_PROFESSIONS_UPDATES_2027.forEach((upd, idx) => {
    records.push({
      id: `prof_2027_${idx}`,
      type: "profession",
      categoryGroup: "professions",
      categoryLabel: "مهنة منظمة (إضافة RD 1074/2026)",
      titleAr: upd.professionAr,
      titleEs: upd.professionEs,
      alternativeNames: [upd.degreeEs],
      country: "España",
      location: "ملحق RD 1074/2026 (يسري 17 يناير 2027)",
      description: upd.note,
      isRegulated: true,
      verificationStatus: VERIFICATION_STATUS.AWAITING_PUBLICATION,
      createdAt: "2026-11-28",
      updatedAt: "2026-11-30",
      lastVerifiedAt: "2026-11-30",
      nextReviewAt: "2027-01-17",
      academicYear: "2027-2028",
      sources: [
        makeSource({ title: "BOE-A-2026-25029 Anexo", url: upd.sourceUrl, publisher: "BOE", sourceCategory: "boe", publishedAt: "2026-11-28" }),
      ],
      claims: [
        makeClaim({ key: "status_2027", labelAr: "حالة التفعيل القانوني", value: "أُدرجت في الملحق بانتظار الأمر الوزاري التفصيلي", status: VERIFICATION_STATUS.AWAITING_PUBLICATION, sourceTitle: "BOE 1074/2026", sourceUrl: upd.sourceUrl }),
      ],
      relatedIds: [],
      officialUrl: upd.sourceUrl,
      keywords: [upd.professionAr, upd.professionEs, upd.degreeEs, "actuario", "اكتواري", "1074/2026", "مهنة منظمة"],
      meta: { profession: upd.professionAr, group: "إضافات RD 1074/2026", isFutureUpdate: true, detail: upd },
    });
  });

  // Precompute normalized structured fields for deterministic precision ranking (<3ms)
  records.forEach((r) => {
    r._normId = normalizeText(r.id);
    r._normTitleAr = normalizeText(r.titleAr);
    r._normTitleEs = normalizeText(r.titleEs);
    r._normTitle = `${r._normTitleAr} ${r._normTitleEs}`.trim();
    r._normAlt = normalizeText((r.alternativeNames || []).join(" "));
    r._normMeta = normalizeText([r.location, r.region, r.city, r.country, r.sector, r.levelTag, ...(r.keywords || [])].filter(Boolean).join(" "));
    r._normDesc = normalizeText([r.description, r.internalNotes].filter(Boolean).join(" "));
    r._titleWords = Array.from(new Set(`${r._normTitle} ${r._normAlt}`.split(" ").filter((w) => w.length >= 3)));
    r._normBlob = `${r._normTitle} ${r._normAlt} ${r._normMeta} ${r._normDesc}`.trim();
  });

  return records;
}

export const SEARCH_INDEX = buildSearchIndex();

const RECORD_BY_ID = Object.fromEntries(SEARCH_INDEX.map((r) => [r.id, r]));

export function findRecordById(id) {
  return RECORD_BY_ID[id] || null;
}

export function findRelatedRecords(record) {
  if (!record || !Array.isArray(record.relatedIds)) return [];
  return record.relatedIds.map((id) => RECORD_BY_ID[id]).filter(Boolean);
}

// ─── Explicit Filter Matching & Tiered Multilingual Ranking ───────────────────

export function searchAndFilterRecords({
  query = "",
  categoryGroup = "all",
  filters = {},
}) {
  const { normQ, tokens, variants, tokenExpansions } = expandQueryTokens(query);

  const filtered = SEARCH_INDEX.filter((r) => {
    if (categoryGroup !== "all" && r.categoryGroup !== categoryGroup) return false;

    // Explicit missing-field semantics: filtering by an attribute EXCLUDES records missing that attribute
    if (filters.sector && filters.sector !== "all") {
      if (!r.sector) return false;
      if (r.sector !== "both" && r.sector !== filters.sector) return false;
    }
    if (filters.region && filters.region !== "all") {
      if (!r.region || !normalizeText(r.region).includes(normalizeText(filters.region))) return false;
    }
    if (filters.city && filters.city !== "all") {
      const hay = normalizeText(`${r.city || ""} ${r.location || ""}`);
      if (!hay || !hay.includes(normalizeText(filters.city))) return false;
    }
    if (filters.regulated && filters.regulated !== "all") {
      if (typeof r.isRegulated !== "boolean") return false;
      if (filters.regulated === "regulated" && !r.isRegulated) return false;
      if (filters.regulated === "unregulated" && r.isRegulated) return false;
    }
    if (filters.legalizationType && filters.legalizationType !== "all") {
      if (!r.legalizationType || r.legalizationType !== filters.legalizationType) return false;
    }
    if (filters.level && filters.level !== "all") {
      if (!r.levelTag || !normalizeText(r.levelTag).includes(normalizeText(filters.level))) return false;
    }
    if (filters.modality && filters.modality !== "all") {
      if (!r.modality || !normalizeText(r.modality).includes(normalizeText(filters.modality))) return false;
    }
    if (filters.verificationStatus && filters.verificationStatus !== "all") {
      if (!r.verificationStatus || r.verificationStatus !== filters.verificationStatus) return false;
    }
    if (filters.admissionStatus && filters.admissionStatus !== "all") {
      if (!r.admissionStatus || r.admissionStatus !== filters.admissionStatus) return false;
    }
    if (filters.academicYear && filters.academicYear !== "all") {
      if (!r.academicYear || !r.academicYear.includes(filters.academicYear)) return false;
    }
    if (filters.translationRequired && filters.translationRequired !== "all") {
      if (typeof r.translationRequired !== "boolean") return false;
      if (filters.translationRequired === "yes" && !r.translationRequired) return false;
      if (filters.translationRequired === "no" && r.translationRequired) return false;
    }

    return true;
  });

  if (!normQ) {
    return filtered.map((r) => ({ ...r, _score: 1 }));
  }

  return filtered
    .map((r) => {
      let score = 0;

      // 1. Exact ID match
      if (r._normId === normQ) score += 1000;
      else if (r._normId.includes(normQ)) score += 450;

      // 2. Exact official name match (AR or ES)
      if (r._normTitleAr === normQ || r._normTitleEs === normQ) score += 800;
      // 3. Official name starts with query
      else if (r._normTitleAr.startsWith(normQ) || r._normTitleEs.startsWith(normQ)) score += 600;
      // 4. Partial official name match
      else if (r._normTitle.includes(normQ)) score += 400;

      // 5. Alternative names / acronyms exact or partial
      if (r._normAlt && (r._normAlt === normQ || r._normAlt.split(" ").includes(normQ))) score += 260;
      else if (r._normAlt.includes(normQ)) score += 200;

      // 6. Cross-language synonym cluster hits (strictly weighted by field)
      variants.forEach((v) => {
        if (v !== normQ && v.length >= 2) {
          if (r._normTitle.includes(v)) score += 220;
          else if (r._normAlt.includes(v)) score += 180;
          else if (r._normMeta.includes(v)) score += 80;
        }
      });

      // 7. Structured metadata vs description hits
      if (r._normMeta.includes(normQ)) score += 95;
      if (r._normDesc.includes(normQ)) score += 35;

      // 8. Multi-word query coverage across all tokens (using each token's translations)
      if (tokenExpansions.length > 1) {
        const allMatched = tokenExpansions.every((expList) =>
          expList.some((term) => r._normBlob.includes(term))
        );
        if (allMatched) score += 180;
      }

      // 9. Bounded Typo Tolerance (if nothing matched directly on a token >= 4 chars)
      if (score === 0 && r._titleWords.length > 0) {
        for (const tok of tokens) {
          if (tok.length < 4) continue;
          const maxD = tok.length >= 7 ? 2 : 1;
          let bestDist = maxD + 1;
          for (const tw of r._titleWords) {
            const d = boundedEditDistance(tok, tw, maxD);
            if (d < bestDist) bestDist = d;
            if (bestDist === 1) break;
          }
          if (bestDist <= maxD) {
            score += bestDist === 1 ? 140 : 85;
          }
        }
      }

      return { ...r, _score: score };
    })
    .filter((r) => r._score > 0)
    .sort((a, b) => b._score - a._score);
}

/**
 * Group ordered results by record type without truncating valid matches.
 */
const TYPE_DISPLAY_ORDER = [
  "country",
  "procedure",
  "degree",
  "public_university",
  "private_university",
  "fp_program",
  "fp_campus",
  "private_fp",
  "public_fp_portal",
  "fp_familia",
  "admission_calendar",
  "profession",
];

export function groupSearchResults(results) {
  const buckets = {};
  results.forEach((r) => {
    if (!buckets[r.type]) buckets[r.type] = [];
    buckets[r.type].push(r);
  });

  return TYPE_DISPLAY_ORDER.filter((t) => buckets[t]?.length > 0).map((type) => ({
    type,
    label: buckets[type][0].categoryLabel,
    items: buckets[type],
  }));
}
