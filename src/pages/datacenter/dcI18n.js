/**
 * CrossWorld Data Center — Bilingual English/Arabic Helpers & Dataset Dictionaries
 * Ensures seamless switching between Arabic (RTL workspace) and English (LTR workspace)
 * across all UI panels, search categories, record titles, and structured summaries.
 */

import { ALL_COUNTRIES_EN, trEn } from "./dcDataTranslations";

export const CATEGORY_LABELS_EN = {
  degree: "University Degrees",
  public_university: "Public Universities",
  private_university: "Private Universities",
  fp_program: "FP Programmes",
  fp_familia: "FP Professional Families",
  public_fp_portal: "Public FP Portals",
  private_fp: "Private FP Networks",
  fp_campus: "FP Campuses (RCD Check)",
  country: "Country Equivalency & Legalization",
  procedure: "Legal & Recognition Procedures",
  admission_calendar: "Admission Calendars",
  profession: "Regulated Professions",
};

export const DEGREE_EN_MAP = {
  medicina: { titleEn: "Medicine", regulatedEn: "Regulated: Physician (Médico/a — MIR exam & Colegio de Médicos required)" },
  enfermeria: { titleEn: "Nursing", regulatedEn: "Regulated: Nurse (Enfermero/a)" },
  odontologia: { titleEn: "Dentistry", regulatedEn: "Regulated: Dentist (Dentista / Odontólogo/a)" },
  farmacia: { titleEn: "Pharmacy", regulatedEn: "Regulated: Pharmacist (Farmacéutico/a)" },
  veterinaria: { titleEn: "Veterinary Medicine", regulatedEn: "Regulated: Veterinarian (Veterinario/a)" },
  fisioterapia: { titleEn: "Physiotherapy", regulatedEn: "Regulated: Physiotherapist (Fisioterapeuta)" },
  psicologia: { titleEn: "Psychology", regulatedEn: "Partially Regulated (Clinical role requires Máster en Psicología General Sanitaria)" },
  nutricion: { titleEn: "Human Nutrition & Dietetics", regulatedEn: "Regulated Healthcare Profession" },
  arquitectura: { titleEn: "Architecture (+ Qualifying Master)", regulatedEn: "Regulated: Architect (Requires Grado + Máster Habilitante)" },
  ingenieria_informatica: { titleEn: "Computer Engineering / Computer Science", regulatedEn: "Non-regulated profession (Direct access without Homologación)" },
  ingenieria_industrial: { titleEn: "Industrial Technologies Engineering", regulatedEn: "Regulated: Industrial Engineer (Requires Máster Habilitante)" },
  ingenieria_civil_caminos: { titleEn: "Civil Engineering / Public Works", regulatedEn: "Regulated: Civil Engineer (Caminos / Obras Públicas)" },
  ingenieria_telecomunicacion: { titleEn: "Telecommunications Engineering", regulatedEn: "Regulated: Telecom Engineer" },
  ingenieria_aeroespacial: { titleEn: "Aerospace Engineering", regulatedEn: "Regulated: Aeronautical Engineer" },
  derecho: { titleEn: "Law (Derecho)", regulatedEn: "Regulated: Lawyer (Abogado/a — Requires Máster de Acceso + State Exam)" },
  ade_negocios: { titleEn: "Business Administration & Management (ADE / BBA)", regulatedEn: "Non-regulated profession" },
  educacion_maestro: { titleEn: "Early Childhood / Primary Education", regulatedEn: "Regulated: Teacher (Maestro/a)" },
  master_profesorado: { titleEn: "Secondary Teaching Master (MAES)", regulatedEn: "Mandatory Qualifying Master for ESO / Bachillerato / FP Teachers" },
  data_ai_master: { titleEn: "Data Science & Artificial Intelligence", regulatedEn: "Non-regulated official university degree (Verify RUCT vs Título Propio)" },
  turismo_hoteleria: { titleEn: "Tourism & Hospitality Management", regulatedEn: "Non-regulated profession" },
};

export const FP_CYCLE_EN_MAP = {
  daw: "Web Application Development (DAW — Higher Technician)",
  dam: "Multiplatform App Development (DAM — Higher Technician)",
  asir: "Networked Computer Systems Admin (ASIR — Higher Technician)",
  smr: "Microcomputer Systems & Networks (SMR — Intermediate)",
  tcae: "Auxiliary Nursing Care (TCAE — Intermediate Regulated)",
  higiene_bucodental: "Oral Hygiene (Higher Technician — Regulated Healthcare)",
  imagen_diagnostico: "Diagnostic Imaging & Nuclear Medicine (Higher Technician — Regulated)",
  laboratorio_clinico: "Clinical & Biomedical Laboratory (Higher Technician — Regulated)",
  administracion_finanzas: "Administration & Finance (Higher Technician)",
  comercio_internacional: "International Trade & Logistics (Higher Technician)",
  educacion_infantil_fp: "Early Childhood Education FP (Higher Technician — Regulated)",
  instalaciones_electricas: "Electrical Installations / Industrial Mechatronics (Regulated)",
  cocina_gastronomia: "Culinary Arts & Kitchen Management",
};

export const FP_FAMILIA_EN_MAP = {
  adg: "Administration & Management",
  afm: "Physical & Sports Activities",
  aga: "Agriculture & Environment",
  arg: "Graphic Arts",
  art: "Arts & Crafts",
  com: "Commerce & Marketing",
  ele: "Electricity & Electronics",
  ena: "Energy & Water",
  eoc: "Building & Civil Works",
  fme: "Mechanical Manufacturing",
  hot: "Hospitality & Tourism",
  imp: "Personal Image",
  ims: "Sound & Image Media",
  ina: "Food Industries",
  ifc: "IT & Communications",
  ima: "Installation & Maintenance",
  mam: "Wood & Furniture",
  map: "Maritime & Fisheries",
  qui: "Chemistry",
  san: "Healthcare",
  sea: "Safety & Environment",
  ssc: "Sociocultural & Community Services",
  tcp: "Textile & Apparel",
  tmv: "Transport & Vehicle Maintenance",
  vic: "Glass & Ceramics",
  iex: "Extractive Industries",
};

export const REGION_GROUP_EN_MAP = {
  "الشرق الأوسط وشمال أفريقيا": "Middle East & North Africa (MENA)",
  "أمريكا الشمالية": "North America",
  "أوروبا": "Europe (Non-EU)",
  "آسيا": "Asia",
  "أوروبا (الاتحاد الأوروبي)": "European Union / EEA",
  "أوقيانوسيا": "Oceania",
  "أمريكا اللاتينية": "Latin America",
  "الشرق الأوسط وآسيا": "Middle East & Asia",
  "الشرق الأوسط": "Middle East",
  "أفريقيا": "Africa",
  "أفريقيا / الشرق الأوسط": "Africa / Middle East",
  "جنوب آسيا": "South Asia",
  "جنوب شرق آسيا": "Southeast Asia",
  "آسيا الوسطى": "Central Asia",
  "آسيا الوسطى / القوقاز": "Central Asia & Caucasus",
  "أوروبا الشرقية": "Eastern Europe",
};

export const LEGALIZATION_EN_MAP = {
  apostille: "Hague Apostille (Country is a Hague 1961 Convention member)",
  diplomatic: "Diplomatic Legalization Chain (Education -> Foreign Affairs -> Spanish Embassy in origin country)",
  eu_exempt: "EU Public Document Exemption (Regulation EU 2016/1191 — verify academic documents separately)",
};

export const COUNTRY_EN_OVERRIDES = {
  ...ALL_COUNTRIES_EN,
};

export function getCountryNameEn(c) {
  if (!c) return "";
  return COUNTRY_EN_OVERRIDES[c.id] || c.nameEs || c.nameAr;
}

export function getRecordDisplayTitle(record, lang = "ar") {
  if (!record) return "";
  if (lang !== "en") return record.titleAr;
  const m = record.meta || {};
  if (record.type === "degree" && m.degree) {
    return DEGREE_EN_MAP[m.degree.id]?.titleEn || m.degree.titleEs || record.titleEs;
  }
  if (record.type === "fp_program" && m.cycle) {
    return FP_CYCLE_EN_MAP[m.cycle.id] || m.cycle.titleEs || record.titleEs;
  }
  if (record.type === "fp_familia" && m.familia) {
    return FP_FAMILIA_EN_MAP[m.familia.id] || m.familia.nameEs || record.titleEs;
  }
  if (record.type === "country" && m.country) {
    return getCountryNameEn(m.country);
  }
  if (record.type === "admission_calendar" && m.calendar) {
    return m.kind === "university"
      ? `Public Universities Calendar — ${m.calendar.nameEs}`
      : `Public FP Calendar — ${m.calendar.regionEs}`;
  }
  if (record.type === "public_university" || record.type === "private_university") {
    return record.titleEs || record.titleAr;
  }
  if (record.type === "private_fp" || record.type === "public_fp_portal" || record.type === "fp_campus") {
    return record.titleEs || record.titleAr;
  }
  if (record.type === "procedure") {
    return record.titleEs || record.titleAr;
  }
  return record.titleEs || record.titleAr;
}

export function getRecordDisplaySubtitle(record, lang = "ar") {
  if (!record) return "";
  if (lang !== "en") {
    return record.titleEs && record.titleEs !== record.titleAr ? record.titleEs : "";
  }
  return record.titleEs && record.titleEs !== getRecordDisplayTitle(record, "en") ? record.titleEs : "";
}

export function getRecordLocationLabel(record, lang = "ar") {
  if (!record) return "";
  if (lang !== "en") return record.location || "";
  const m = record.meta || {};
  if (record.type === "degree" && m.degree) {
    return `${m.pubUnis?.length || 0} Public · ${m.privUnis?.length || 0} Private universities`;
  }
  if (record.type === "fp_program" && m.cycle) {
    return `${m.cycle.publicRegions.length} Public regions · ${m.cycle.privateProviderIds.length} Private networks`;
  }
  if (record.type === "country" && m.country) {
    return REGION_GROUP_EN_MAP[m.country.regionGroup] || m.country.regionGroup;
  }
  if (record.type === "fp_familia") return "TodoFP National Classification";
  if (record.type === "procedure") return record.country || "Spain";
  return record.location || "";
}

export function getRecordDescriptionLabel(record, lang = "ar") {
  if (!record) return "";
  if (lang !== "en") return record.description || "";
  const m = record.meta || {};
  if (record.type === "degree" && m.degree) {
    return `${m.degree.isRegulated ? "Regulated Profession" : "Non-Regulated Degree"} · ${m.degree.branch}`;
  }
  if (record.type === "public_university") return `Public Spanish University · ${record.modality || "Presencial"}`;
  if (record.type === "private_university") return `Private Spanish University · ${record.modality || "Presencial"}`;
  if (record.type === "fp_program" && m.cycle) {
    return `${m.cycle.familiaEs} · ${m.cycle.isRegulated ? "Regulated" : "Non-Regulated"}`;
  }
  if (record.type === "country" && m.country) {
    return `${LEGALIZATION_EN_MAP[m.country.legalizationType] || "Legalization"} · ${m.country.inPdf ? `MOE Decree p. ${m.country.pdfPage}` : "General Ministry Rules"}`;
  }
  if (record.type === "fp_campus" && m.campus) {
    const camp = m.campus;
    return `${camp.modality} · ${
      camp.visaEligibility === "ineligible"
        ? "Ineligible for Student Visa (Online)"
        : camp.rcdCode
        ? `RCD ${camp.rcdCode}`
        : "Pending Individual RCD Check"
    }`;
  }
  if (record.type === "admission_calendar") {
    return record.admissionStatus === "upcoming"
      ? "Upcoming cycle (2026 dates are closed reference only)"
      : "2027-2028 Awaiting Official Publication (2026 dates closed)";
  }
  return trEn(record.description || "", true);
}
