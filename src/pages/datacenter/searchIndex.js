/**
 * CrossWorld Data Center — Centralized Multilingual Research Search Engine
 * Covers: Universities (50 Public, 43 Private), 20 Degree Programmes,
 * FP (26 Families, 13 Cycles, 9 Public Portals, 8 Private Providers, 15 Calendars, LO 3/2022),
 * Equivalency (96 Countries, LOE, RD 889/2022, RD 1074/2026), Admissions & 37 Regulated Professions.
 */

import {
  SPANISH_PUBLIC_UNIVERSITIES,
  SPANISH_PRIVATE_UNIVERSITIES,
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
  FP_SYSTEM_OVERVIEW,
} from "@/data/datacenter/fpData";
import {
  EQUIVALENCY_COUNTRIES,
  GENERAL_EQUIVALENCY_RULES,
} from "@/data/datacenter/equivalencyCountries";

// ─── Text Normalization & Multilingual Synonyms ────────────────────────────────

export function normalizeText(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // strip Latin diacritics (á -> a, ñ -> n)
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic harakat only (preserve actual letters)
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[-_/.,()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Cross-language concept expansions so Arabic/English/Spanish queries discover all matching records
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
  ["high school equivalency", "homologacion de bachillerato", "bachillerato", "معادلة الثانوية", "معادلة الشهادة", "ثانوية عامة", "loe"],
  ["vocational education", "formacion profesional", "fp", "تكوين مهني", "التكوين المهني", "مهني"],
  ["apostille", "apostilla", "legalization", "legalizacion", "تصديق", "ابوستيل", "لاهاي", "توثيق"],
  ["diplomatic legalization", "legalizacion diplomatica", "مسار دبلوماسي", "سفارة"],
  ["homologation", "homologacion", "equivalencia", "convalidacion", "معادلة", "889/2022", "1074/2026", "onr naric", "المعادلات"],
  ["egypt", "egipto", "مصر"],
  ["algeria", "argelia", "الجزائر"],
  ["morocco", "marruecos", "المغرب"],
  ["saudi arabia", "arabia saudita", "السعودية"],
  ["uae", "united arab emirates", "emiratos", "الامارات"],
  ["bangladesh", "banglades", "بنغلاديش", "بنجلاديش"],
  ["pakistan", "pakistan", "باكستان"],
  ["uk", "united kingdom", "reino unido", "بريطانيا", "بريطاني", "igcse", "a level"],
  ["usa", "united states", "estados unidos", "امريكا", "امريكي", "high school"],
  ["spain", "espana", "اسبانيا"],
  ["visa", "estancia por estudios", "student residence", "اقامة دراسة", "فيزا", "تاشيرة", "1155/2024"],
  ["actuary", "actuario", "اكتواري", "خبير اكتواري"],
];

function expandQueryTokens(rawQuery) {
  const normQ = normalizeText(rawQuery);
  if (!normQ) return { normQ: "", variants: [] };
  const variants = new Set([normQ]);
  SYNONYM_CLUSTERS.forEach((cluster) => {
    const normCluster = cluster.map(normalizeText);
    const hit = normCluster.some((term) => term === normQ || (normQ.length >= 3 && (term.includes(normQ) || normQ.includes(term))));
    if (hit) {
      normCluster.forEach((t) => variants.add(t));
    }
  });
  return { normQ, variants: Array.from(variants) };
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
  private_fp: { labelAr: "مراكز وشبكات FP الخاصة", group: "fp" },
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
      id: "proc_rd889_2022",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "إجراء قانوني",
      titleAr: "معادلة الشهادات الجامعية — المرسوم الملكي 889/2022 (ساري حالياً)",
      titleEs: "Homologación y Equivalencia — Real Decreto 889/2022",
      location: "إسبانيا (ساري حتى 16 يناير 2027)",
      description: "الإطار القانوني المعمول به الآن للملفات المقدمة قبل 17 يناير 2027 (Homologación و Equivalencia).",
      officialUrl: rd889.sourceUrl,
      verificationStatus: "verified",
      lastVerifiedAt: rd889.lastVerifiedAt,
      keywords: ["homologacion", "equivalencia", "889/2022", "معادلة جامعية", "معادلة", "boe", "unedasiss"],
      meta: { kind: "rd889", data: rd889 },
    },
    {
      id: "proc_rd1074_2026",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "تشريع جديد (يناير 2027)",
      titleAr: "المرسوم الجديد 1074/2026 و ONR-NARIC (يسري 17 يناير 2027)",
      titleEs: "Real Decreto 1074/2026 — Nuevo régimen (en vigor 17/01/2027)",
      location: "نُشر بالـ BOE في 28/11/2026",
      description: "يستبدل RD 889/2022 اعتباراً من 17/01/2027؛ ينشئ ONR-NARIC، المعالجة التفضيلية والأولوية، وخيار تحول الملفات خلال 30 يوماً.",
      officialUrl: rd1074.sourceUrl,
      verificationStatus: "verified",
      lastVerifiedAt: rd1074.lastVerifiedAt,
      keywords: ["1074/2026", "onr-naric", "naric", "homologacion", "equivalencia", "convalidacion", "actuario", "معادلة", "تشريع جديد", "preferente", "prioritaria"],
      meta: { kind: "rd1074", data: rd1074 },
    },
    {
      id: "proc_convalidacion_parcial",
      type: "procedure",
      categoryGroup: "equivalency",
      categoryLabel: "إجراء جامعي",
      titleAr: "معادلة الدراسات الجامعية الجزئية (نقل ساعات/مواد)",
      titleEs: "Convalidación de estudios universitarios extranjeros parciales",
      location: "مباشرة لدى الجامعة الإسبانية",
      description: "لا تُقدَّم للوزارة؛ تتولى الجامعة الإسبانية التي يطلب الطالب الالتحاق بها دراسة المواد المنجزة ومعادلتها.",
      officialUrl: rd1074.sourceUrl,
      verificationStatus: "verified",
      lastVerifiedAt: "2026-11-30",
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
      location: "وزارة التعليم (MEFPD) / السفارات / الأقاليم المفوضة",
      description: "معادلة الصفوف والشهادات غير الجامعية للالتحاق بالجامعة أو التكوين المهني، وتختلف شروط التصديق حسب الدولة.",
      officialUrl: "https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/catalogo/gestion-titulos/estudios-no-universitarios/titulos-extranjeros/homologacion-convalidacion-no-universitarios.html",
      verificationStatus: "verified",
      lastVerifiedAt: "2026-11-30",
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
      location: "بلد الإصدار وعلى الوثائق الأصلية دائماً",
      description: "قواعد تصديق الوثائق الأكاديمية مقابل المدنية مقابل الخاصة + متى يُقبل الأبوستيل ومتى يلزم التصديق القنصلي.",
      officialUrl: "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41",
      verificationStatus: "verified",
      lastVerifiedAt: "2026-11-30",
      keywords: ["apostilla", "apostille", "legalizacion", "legalization", "traductor jurado", "تصديق", "ابوستيل", "ترجمة محلفة", "دبلوماسي"],
      meta: { kind: "legalization", data: GENERAL_EQUIVALENCY_RULES },
    },
    {
      id: "proc_fp_lo_3_2022_visa",
      type: "procedure",
      categoryGroup: "fp",
      categoryLabel: "تنظيم FP والإقامة",
      titleAr: "نظام التكوين المهني (Grado A–E) وشروط إقامة الدراسة (RD 1155/2024)",
      titleEs: "Sistema FP LO 3/2022 (Grados A–E) y Estancia por Estudios (RD 1155/2024)",
      location: "كامل إسبانيا — شروط الهجرة",
      description: "الهيكل الموحد للدرجات A–E + شرط الحضور (>=50% في الهجين أو حضوري كامل) والمركز المعتمد في RCD للحصول على إقامة دراسة.",
      officialUrl: FP_SYSTEM_OVERVIEW.immigrationNoteRD1155_2024.sourceUrl,
      verificationStatus: "verified",
      lastVerifiedAt: FP_SYSTEM_OVERVIEW.lastVerifiedAt,
      keywords: ["grado a", "grado b", "grado c", "grado d", "grado e", "rd 1155/2024", "estancia por estudios", "visa", "اقامة دراسة", "تكوين مهني", "50%"],
      meta: { kind: "fp_system", data: FP_SYSTEM_OVERVIEW },
    },
  ];
}

function buildSearchIndex() {
  const records = [];

  // 1. Degrees
  DEGREE_PROGRAMS_CATALOG.forEach((d) => {
    const pubUnis = d.publicUniversityIds.map((id) => PUB_UNI_MAP[id]).filter(Boolean);
    const privUnis = d.privateUniversityIds.map((id) => PRIV_UNI_MAP[id]).filter(Boolean);
    records.push({
      id: `deg_${d.id}`,
      type: "degree",
      categoryGroup: "universities",
      categoryLabel: RECORD_CATEGORIES.degree.labelAr,
      titleAr: d.titleAr,
      titleEs: d.titleEs,
      location: `${pubUnis.length} حكومية · ${privUnis.length} خاصة`,
      description: `${d.isRegulated ? "مهنة منظمة" : "تخصص غير منظم"} · ${d.level}`,
      sector: pubUnis.length && privUnis.length ? "both" : pubUnis.length ? "public" : "private",
      isRegulated: d.isRegulated,
      levelTag: d.level,
      languageReq: d.languageReq,
      verificationStatus: d.verificationStatus,
      lastVerifiedAt: d.lastVerifiedAt,
      officialUrl: d.sourceUrl,
      keywords: [d.titleAr, d.titleEs, d.branch, d.regulatedProfession, d.level, ...(d.aliases || []), "degree", "grado", "master", "تخصص"],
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
      location: `${u.city} — ${u.regionEs}`,
      description: `جامعة حكومية رسمية · ${u.languagePolicy}`,
      sector: "public",
      region: u.regionEs,
      city: u.city,
      modality: u.id === "uned" ? "Online / Semipresencial" : "Presencial",
      admissionStatus: cal?.nextCycle2027Status || "awaiting_publication",
      verificationStatus: u.verificationStatus,
      lastVerifiedAt: u.lastVerifiedAt,
      officialUrl: u.url,
      keywords: [u.nameAr, u.nameEs, u.acronym, u.city, u.regionEs, ...(u.areas || []), "حكومي", "public", "universidad", "جامعة"],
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
      location: `${u.city} — ${u.regionEs}`,
      description: `جامعة خاصة (${u.modality}) · ${u.tuitionRange}`,
      sector: "private",
      region: u.regionEs,
      city: u.city,
      modality: u.modality,
      admissionStatus: "open",
      verificationStatus: u.verificationStatus,
      lastVerifiedAt: u.lastVerifiedAt,
      officialUrl: u.url,
      keywords: [u.nameAr, u.nameEs, u.acronym, u.city, u.regionEs, u.modality, ...(u.areas || []), "خاص", "private", "universidad", "جامعة"],
      meta: { university: u, isPublic: false, calendar: null },
    });
  });

  // 4. FP Programmes / Cycles
  FP_CYCLES_CATALOG.forEach((c) => {
    const levelTag = c.level.toLowerCase().includes("medio") && c.level.toLowerCase().includes("superior")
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
      location: `${c.publicRegions.length} أقاليم حكومية · ${c.privateProviderIds.length} شبكات خاصة`,
      description: `${c.level} · ${c.familiaEs} · ${c.isRegulated ? "منظم" : "غير منظم"}`,
      sector: "both",
      isRegulated: c.isRegulated,
      levelTag,
      familiaId: c.familiaId,
      verificationStatus: c.verificationStatus,
      lastVerifiedAt: c.lastVerifiedAt,
      officialUrl: c.sourceUrl,
      keywords: [c.titleAr, c.titleEs, c.familiaEs, c.level, ...(c.aliases || []), "fp", "formacion profesional", "تكوين مهني", "vocational education"],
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
      location: "تصنيف TodoFP الوطني",
      description: `عائلة مهنية رسمية — الرمز ${f.code}`,
      verificationStatus: "verified",
      lastVerifiedAt: "2026-11-30",
      officialUrl: "https://www.todofp.es/que-estudiar/familias-profesionales.html",
      keywords: [f.nameAr, f.nameEs, f.code, "familia profesional", "عائلة مهنية", "fp"],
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
      location: p.cities,
      description: `بوابة قبول حكومية · ${p.tuition}`,
      sector: "public",
      region: cal?.regionEs || p.regionId,
      city: p.cities,
      modality: "Presencial",
      admissionStatus: cal?.nextCycle2027Status || "awaiting_publication",
      verificationStatus: p.verificationStatus,
      lastVerifiedAt: p.lastVerifiedAt,
      officialUrl: p.url,
      keywords: [p.nameAr, p.nameEs, p.cities, p.regionId, "تكوين مهني حكومي", "fp publica"],
      meta: { portal: p, calendar: cal },
    });
  });

  // 7. Private FP Providers
  FP_PRIVATE_CENTERS.forEach((p) => {
    records.push({
      id: `fp_priv_${p.id}`,
      type: "private_fp",
      categoryGroup: "fp",
      categoryLabel: RECORD_CATEGORIES.private_fp.labelAr,
      titleAr: p.nameAr,
      titleEs: p.nameEs,
      location: p.cities,
      description: `${p.modality} · ${p.tuitionRange}`,
      sector: "private",
      region: (p.regions || []).join(" / "),
      city: p.cities,
      modality: p.modality,
      admissionStatus: "open",
      verificationStatus: p.verificationStatus,
      lastVerifiedAt: p.lastVerifiedAt,
      officialUrl: p.url,
      keywords: [p.nameAr, p.nameEs, p.cities, p.modality, ...(p.regions || []), "تكوين مهني خاص", "fp privada"],
      meta: { provider: p },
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
      location: c.regionGroup,
      description: `${c.legalizationLabel}${c.inPdf ? ` · مرسوم PDF ص ${c.pdfPage}` : ""}`,
      region: c.regionGroup,
      legalizationType: c.legalizationType,
      inPdf: c.inPdf,
      translationRequired: c.translationRequired,
      verificationStatus: c.verificationStatus,
      lastVerifiedAt: c.lastVerifiedAt,
      officialUrl: c.legalizationSource || c.sources?.[0]?.url || "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41",
      keywords: [
        c.nameAr,
        c.nameEs,
        c.regionGroup,
        c.legalizationLabel,
        c.legalizationType === "apostille" ? "apostille apostilla أبوستيل لاهاي" : c.legalizationType === "eu_exempt" ? "eu exempt اتحاد اوروبي معفى" : "diplomatic دبلوماسي قنصلي سفارة",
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
      location: cal.portalName,
      description: cal.nextCycleNote,
      region: cal.nameEs,
      admissionStatus: cal.nextCycle2027Status,
      verificationStatus: cal.verificationStatus,
      lastVerifiedAt: cal.lastVerifiedAt,
      officialUrl: cal.portalUrl,
      keywords: [cal.nameAr, cal.nameEs, cal.portalName, "preinscripcion", "مواعيد الجامعات", "قبول جامعي", "calendar"],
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
      location: cal.regionEs,
      description: cal.nextCycleNote,
      region: cal.regionEs,
      admissionStatus: cal.nextCycle2027Status,
      verificationStatus: cal.verificationStatus,
      lastVerifiedAt: cal.lastVerifiedAt,
      officialUrl: cal.portalUrl,
      keywords: [cal.regionAr, cal.regionEs, "fp calendar", "مواعيد التكوين المهني", "تكوين مهني"],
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
        location: group.group,
        description: "مهنة منظمة في إسبانيا (RD 889/2022) — تتطلب Homologación أو لقب مؤهِّل",
        isRegulated: true,
        verificationStatus: "verified",
        lastVerifiedAt: "2026-11-30",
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
      location: "ملحق RD 1074/2026 (يسري 17 يناير 2027)",
      description: upd.note,
      isRegulated: true,
      verificationStatus: "verified",
      lastVerifiedAt: "2026-11-30",
      officialUrl: upd.sourceUrl,
      keywords: [upd.professionAr, upd.professionEs, upd.degreeEs, "actuario", "اكتواري", "1074/2026", "مهنة منظمة"],
      meta: { profession: upd.professionAr, group: "إضافات RD 1074/2026", isFutureUpdate: true, detail: upd },
    });
  });

  // Precompute normalized search blob for zero-lag search (<2ms across ~300 records)
  records.forEach((r) => {
    r._normTitle = normalizeText(`${r.titleAr} ${r.titleEs}`);
    r._normBlob = normalizeText(
      [r.titleAr, r.titleEs, r.location, r.description, ...(r.keywords || [])].filter(Boolean).join(" ")
    );
  });

  return records;
}

export const SEARCH_INDEX = buildSearchIndex();

const RECORD_BY_ID = Object.fromEntries(SEARCH_INDEX.map((r) => [r.id, r]));

export function findRecordById(id) {
  return RECORD_BY_ID[id] || null;
}

// ─── Dynamic Filter Facets & Matching ──────────────────────────────────────────

export function searchAndFilterRecords({
  query = "",
  categoryGroup = "all", // 'all' | 'universities' | 'fp' | 'equivalency' | 'admissions' | 'professions'
  filters = {},
}) {
  const { normQ, variants } = expandQueryTokens(query);

  const filtered = SEARCH_INDEX.filter((r) => {
    if (categoryGroup !== "all" && r.categoryGroup !== categoryGroup) return false;

    // Contextual filters
    if (filters.sector && filters.sector !== "all") {
      if (r.sector && r.sector !== "both" && r.sector !== filters.sector) return false;
      if (!r.sector && categoryGroup === "universities") return false;
    }
    if (filters.region && filters.region !== "all") {
      if (!r.region || !normalizeText(r.region).includes(normalizeText(filters.region))) return false;
    }
    if (filters.regulated && filters.regulated !== "all") {
      if (filters.regulated === "regulated" && !r.isRegulated) return false;
      if (filters.regulated === "unregulated" && r.isRegulated !== false) return false;
    }
    if (filters.legalizationType && filters.legalizationType !== "all") {
      if (r.legalizationType !== filters.legalizationType) return false;
    }
    if (filters.level && filters.level !== "all") {
      if (r.levelTag && !r.levelTag.includes(filters.level)) return false;
    }
    if (filters.modality && filters.modality !== "all") {
      if (!r.modality || !normalizeText(r.modality).includes(normalizeText(filters.modality))) return false;
    }
    if (filters.verificationStatus && filters.verificationStatus !== "all") {
      if (r.verificationStatus !== filters.verificationStatus) return false;
    }
    if (filters.admissionStatus && filters.admissionStatus !== "all") {
      if (r.admissionStatus !== filters.admissionStatus) return false;
    }

    return true;
  });

  if (!normQ) {
    return filtered.map((r) => ({ ...r, _score: 1 }));
  }

  return filtered
    .map((r) => {
      let score = 0;
      if (r._normTitle.startsWith(normQ)) score += 30;
      else if (r._normTitle.includes(normQ)) score += 20;
      else if (r._normBlob.includes(normQ)) score += 10;

      // Cross-language synonym boost
      variants.forEach((v) => {
        if (v !== normQ && v.length >= 2) {
          if (r._normTitle.includes(v)) score += 14;
          else if (r._normBlob.includes(v)) score += 6;
        }
      });

      // Partial multi-word token match
      const words = normQ.split(" ").filter((w) => w.length >= 2);
      if (words.length > 1 && words.every((w) => r._normBlob.includes(w))) {
        score += 8;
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
  "fp_familia",
  "public_fp_portal",
  "private_fp",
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
