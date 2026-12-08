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

export const UNIVERSITY_BRANCH_EN_MAP = {
  salud: "Health Sciences",
  ingenieria: "Engineering & Architecture",
  sociales: "Social Sciences & Law",
  ciencias: "Natural & Exact Sciences",
  artes: "Arts & Humanities",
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
  biomedicina: { titleEn: "Biomedicine / Biomedical Sciences", regulatedEn: "Non-regulated research & laboratory degree (Does not grant MIR medical practice)" },
  logopedia: { titleEn: "Speech Therapy (Logopedia)", regulatedEn: "Regulated Healthcare Profession (Logopeda — RD 889/2022)" },
  optica_optometria: { titleEn: "Optics & Optometry", regulatedEn: "Regulated Healthcare Profession (Óptico-Optometrista)" },
  podologia: { titleEn: "Podiatry (Podología)", regulatedEn: "Regulated Healthcare Profession (Podólogo/a)" },
  terapia_ocupacional: { titleEn: "Occupational Therapy", regulatedEn: "Regulated Healthcare Profession (Terapeuta Ocupacional)" },
  arquitectura: { titleEn: "Architecture (+ Qualifying Master)", regulatedEn: "Regulated: Architect (Requires Grado + Máster Habilitante)" },
  arquitectura_tecnica: { titleEn: "Technical Architecture / Building Engineering", regulatedEn: "Regulated: Technical Architect (Arquitecto/a Técnico/a — Direct access)" },
  ingenieria_informatica: { titleEn: "Computer Engineering / Computer Science", regulatedEn: "Non-regulated profession (Direct access without Homologación)" },
  ingenieria_industrial: { titleEn: "Industrial Technologies Engineering", regulatedEn: "Regulated: Industrial Engineer (Requires Máster Habilitante)" },
  ingenieria_mecanica: { titleEn: "Mechanical Engineering", regulatedEn: "Regulated: Industrial Technical Engineer — Mechanics (Direct access)" },
  ingenieria_electrica: { titleEn: "Electrical & Industrial Electronics Engineering", regulatedEn: "Regulated: Industrial Technical Engineer — Electrical/Electronics (Direct access)" },
  ingenieria_quimica: { titleEn: "Chemical Engineering", regulatedEn: "Regulated: Industrial Technical Engineer — Industrial Chemistry (Direct access)" },
  ingenieria_civil_caminos: { titleEn: "Civil Engineering / Public Works", regulatedEn: "Regulated: Civil Engineer (Caminos / Obras Públicas)" },
  ingenieria_telecomunicacion: { titleEn: "Telecommunications Engineering", regulatedEn: "Regulated: Telecom Engineer" },
  ingenieria_aeroespacial: { titleEn: "Aerospace Engineering", regulatedEn: "Regulated: Aeronautical Engineer" },
  ingenieria_software_ciber: { titleEn: "Software Engineering & Cybersecurity", regulatedEn: "Non-regulated official technology degree (Verify RUCT)" },
  ingenieria_agronoma: { titleEn: "Agricultural, Food & Forestry Engineering", regulatedEn: "Regulated: Agricultural/Forestry Technical Engineer (Higher tier via Master)" },
  ingenieria_minas_energia_naval: { titleEn: "Energy, Mining & Naval Engineering", regulatedEn: "Regulated: Mining / Naval Technical Engineer (Higher tier via Master)" },
  data_ai_master: { titleEn: "Data Science & Artificial Intelligence", regulatedEn: "Non-regulated official university degree (Verify RUCT vs Título Propio)" },
  derecho: { titleEn: "Law (Derecho)", regulatedEn: "Regulated: Lawyer (Abogado/a — Requires Máster de Acceso + State Exam)" },
  ade_negocios: { titleEn: "Business Administration & Management (ADE / BBA)", regulatedEn: "Non-regulated profession" },
  economia: { titleEn: "Economics", regulatedEn: "Non-regulated profession" },
  finanzas_contabilidad: { titleEn: "Finance & Accounting", regulatedEn: "Non-regulated (Actuary Master regulated via RD 1074/2026 update)" },
  marketing_publicidad: { titleEn: "Marketing, Advertising & PR", regulatedEn: "Non-regulated profession" },
  relaciones_internacionales: { titleEn: "International Relations & Political Science", regulatedEn: "Non-regulated profession" },
  comunicacion_periodismo: { titleEn: "Audiovisual Communication & Journalism", regulatedEn: "Non-regulated profession" },
  turismo_hoteleria: { titleEn: "Tourism & Hospitality Management", regulatedEn: "Non-regulated profession" },
  educacion_maestro: { titleEn: "Early Childhood / Primary Education", regulatedEn: "Regulated: Teacher (Maestro/a)" },
  master_profesorado: { titleEn: "Secondary Teaching Master (MAES)", regulatedEn: "Mandatory Qualifying Master for ESO / Bachillerato / FP Teachers" },
  cafyd_deporte: { titleEn: "Sports & Physical Activity Sciences (CAFYD)", regulatedEn: "Non-regulated nationally (Regional sport-coach & MAES rules apply)" },
  matematicas: { titleEn: "Mathematics & Statistics", regulatedEn: "Non-regulated profession (High demand in AI, Finance & Actuarial tracks)" },
  fisica: { titleEn: "Physics", regulatedEn: "Non-regulated profession (Medical Physics specialty via RFIR)" },
  quimica: { titleEn: "Chemistry", regulatedEn: "Non-regulated profession (Clinical Chemistry specialty via QIR)" },
  biologia: { titleEn: "Biology", regulatedEn: "Non-regulated profession (Clinical Lab specialty via BIR)" },
  biotecnologia: { titleEn: "Biotechnology", regulatedEn: "Non-regulated high-demand bioscience profession" },
  traduccion_interpretacion: { titleEn: "Translation & Interpreting", regulatedEn: "Non-regulated (Pathway to MAEC Sworn Translator exam)" },
  diseno_bellas_artes: { titleEn: "Design & Fine Arts", regulatedEn: "Non-regulated profession" },
  filologia_estudios: { titleEn: "English Studies / Hispanic Philology & Modern Languages", regulatedEn: "Non-regulated (Secondary teaching access via MAES)" },
  historia_patrimonio: { titleEn: "History, Geography & Cultural Heritage", regulatedEn: "Non-regulated profession" },
};

export const FP_CYCLE_EN_MAP = {
  // IFC
  daw: "Web Application Development (DAW — Higher Technician)",
  dam: "Multiplatform App Development (DAM — Higher Technician)",
  asir: "Networked Computer Systems Admin (ASIR — Higher Technician)",
  // SAN
  higiene_bucodental: "Oral Hygiene (Higher Technician — Regulated Healthcare)",
  imagen_diagnostico: "Diagnostic Imaging & Nuclear Medicine (Higher Technician — Regulated)",
  laboratorio_clinico: "Clinical & Biomedical Laboratory (Higher Technician — Regulated)",
  anatomia_patologica: "Anatomical Pathology & Cytodiagnosis (Higher Technician — Regulated)",
  dietetica: "Dietetics & Clinical Nutrition (Higher Technician — Regulated)",
  documentacion_sanitaria: "Health Documentation & Hospital Admin (Higher Technician)",
  radioterapia: "Radiotherapy & Dosimetry (Higher Technician — Regulated)",
  protesis_dentales: "Dental Prosthetics (Higher Technician — Regulated)",
  audiologia_protesica: "Prosthetic Audiology (Higher Technician — Regulated)",
  ortoprotesis: "Orthoprosthetics & Support Products (Higher Technician — Regulated)",
  // ADG
  administracion_finanzas: "Administration & Finance (Higher Technician)",
  asistencia_direccion: "Executive Management Assistance (Higher Technician)",
  // COM
  comercio_internacional: "International Trade & Logistics (Higher Technician)",
  marketing_publicidad: "Marketing & Advertising (Higher Technician)",
  transporte_logistica: "Transport & Logistics Management (Higher Technician)",
  gestion_ventas: "Sales & Retail Spaces Management (Higher Technician)",
  // SSC
  educacion_infantil_fp: "Early Childhood Education FP (Higher Technician — Regulated)",
  integracion_social: "Social Integration (Higher Technician)",
  animacion_sociocultural: "Sociocultural & Tourist Animation (Higher Technician)",
  mediacion_comunicativa: "Communicative Mediation & Sign Language (Higher Technician)",
  igualdad_genero: "Gender Equality Promotion (Higher Technician)",
  movilidad_segura: "Safe & Sustainable Mobility Training (Higher Technician — Regulated)",
  // HOT
  direccion_cocina: "Culinary Arts & Kitchen Management (Higher Technician)",
  direccion_restauracion: "Restaurant Services Management (Higher Technician)",
  alojamientos_turisticos: "Tourist Accommodation & Hotel Management (Higher Technician)",
  agencias_viajes_eventos: "Travel Agencies & Event Management (Higher Technician)",
  guia_turistico: "Tourist Guiding, Information & Assistance (Higher Technician — Regulated)",
  // ELE
  sistemas_electrotecnicos: "Electrotechnical & Automated Systems (Higher Technician — Regulated)",
  automatizacion_robotica: "Automation & Industrial Robotics (Higher Technician)",
  sistemas_telecomunicaciones: "Telecommunications & Computer Systems (Higher Technician)",
  mantenimiento_electronico: "Electronic Maintenance (Higher Technician)",
  electromedicina_clinica: "Clinical Electromedicine (Higher Technician)",
  // IMA
  mecatronica_industrial: "Industrial Mechatronics (Higher Technician — Regulated)",
  mantenimiento_termicas: "Thermal & Fluid Installations Maintenance (Higher Technician — Regulated)",
  proyectos_termicas: "Thermal & Fluid Installations Project Development (Higher Technician)",
  // ENA
  energias_renovables: "Renewable Energies (Higher Technician)",
  eficiencia_energetica: "Energy Efficiency & Solar Thermal Energy (Higher Technician)",
  centrales_electricas: "Power Plants Operation & Maintenance (Higher Technician)",
  gestion_agua: "Water Management & Treatment (Higher Technician)",
  // EOC
  proyectos_edificacion: "Building & Architecture Projects (Higher Technician)",
  proyectos_obra_civil: "Civil Works Engineering Projects (Higher Technician)",
  control_obras: "Construction Works Organization & Control (Higher Technician)",
  // FME
  programacion_fabricacion_mecanica: "Mechanical Manufacturing Production Programming (Higher Technician)",
  diseno_fabricacion_mecanica: "Mechanical Manufacturing Design CAD/CAM (Higher Technician)",
  construcciones_metalicas: "Metal Constructions (Higher Technician)",
  moldeo_metales_polimeros: "Metal & Polymer Moulding Production (Higher Technician)",
  optica_anteojeria: "Eyewear & Optical Technology (Higher Technician)",
  // TMV
  automocion: "Automotive Engineering & Technology (Higher Technician)",
  aeromecanica_aviones_turbina: "Turbine Aeroplane Aeromechanical Maintenance (Higher Technician — Regulated)",
  aeromecanica_helicopteros: "Turbine Helicopter Aeromechanical Maintenance (Higher Technician — Regulated)",
  avionica: "Aircraft Avionics & Electronic Systems Maintenance (Higher Technician — Regulated)",
  // AFM
  acondicionamiento_fisico: "Physical Conditioning & Fitness Coaching (Higher Technician — Regulated)",
  animacion_sociodeportiva: "Sports Teaching & Sociosport Animation (Higher Technician — Regulated)",
  // IMS
  animaciones_3d_juegos: "3D Animation, Games & Interactive Environments (Higher Technician)",
  produccion_audiovisuales: "Audiovisual & Live Events Production (Higher Technician)",
  realizacion_audiovisuales: "Audiovisual & Show Directing (Higher Technician)",
  sonido_audiovisuales: "Sound Engineering for Audiovisuals & Events (Higher Technician)",
  iluminacion_imagen: "Lighting, Camera & Image Processing (Higher Technician)",
  // IMP
  estetica_integral: "Integral Aesthetics & Wellness (Higher Technician)",
  caracterizacion_maquillaje: "Characterization & Professional Makeup (Higher Technician)",
  estilismo_peluqueria: "Hair Styling & Salon Direction (Higher Technician)",
  asesoria_imagen: "Personal & Corporate Image Consulting (Higher Technician)",
  termalismo_bienestar: "Thermal Spa & Hydrotherapy Wellness (Higher Technician)",
  // ARG
  diseno_edicion_multimedia: "Print & Multimedia Publications Design & Editing (Higher Technician)",
  diseno_produccion_grafica: "Graphic Production Design & Management (Higher Technician)",
  // QUI
  laboratorio_analisis_calidad: "Analysis & Quality Control Laboratory (Higher Technician)",
  quimica_industrial: "Industrial Chemistry (Higher Technician)",
  fabricacion_farmaceutica: "Pharmaceutical & Biotech Manufacturing (Higher Technician)",
  quimica_salud_ambiental: "Chemistry & Environmental Health (Higher Technician — Regulated)",
  // SEA
  educacion_control_ambiental: "Environmental Education & Control (Higher Technician)",
  coordinacion_emergencias: "Emergencies & Civil Protection Coordination (Higher Technician)",
  // AGA
  ganaderia_sanidad_animal: "Livestock & Animal Health Assistance (Higher Technician)",
  gestion_forestal: "Forestry & Natural Environment Management (Higher Technician)",
  paisajismo_medio_rural: "Landscaping & Rural Environment (Higher Technician)",
  // INA
  calidad_industria_alimentaria: "Food Industry Processes & Quality (Higher Technician)",
  vitivinicultura: "Viticulture & Winemaking (Higher Technician)",
  // TCP
  patronaje_moda: "Fashion Design & Pattern Making (Higher Technician)",
  diseno_tecnico_textil: "Technical Textile & Leather Design (Higher Technician)",
  calzado_complementos: "Footwear & Accessories Design & Production (Higher Technician)",
  vestuario_espectaculos: "Bespoke & Stage Costume Design (Higher Technician)",
  // MAM
  diseno_amueblamiento: "Furniture & Woodworking Design (Higher Technician)",
  // MAP
  transporte_maritimo: "Maritime Transport & Deep-Sea Fishing (Higher Technician — Regulated)",
  maquinaria_buques: "Ship & Vessel Machinery Maintenance Organization (Higher Technician — Regulated)",
  acuicultura: "Aquaculture & Marine Farming (Higher Technician)",
  // ART
  artista_fallero_escenografias: "Sculpture Arts & Stage Scenography Construction (Higher Technician)",
  // VIC
  productos_ceramicos: "Ceramic Products Development & Manufacturing (Higher Technician)",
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
