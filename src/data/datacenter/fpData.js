// Official Formación Profesional (FP) Dataset in Spain (Audited 2026-11-30)
// Grounded in TodoFP (Ministerio de Educación, Formación Profesional y Deportes), Ley Orgánica 3/2022, RD 659/2023, RCD, RD 1155/2024, and Regional Consejerías Portals.
import { VERIFICATION_STATUS, makeClaim, makeSource, computeNextReviewDate } from "./schema.js";

export const FP_METADATA = {
  academicCycle: "2027-2028 (مقارنة بدورة 2026-2027 المغلقة)",
  lastVerifiedAt: "2026-11-30",
  verificationStatus: "verified",
  coverageDisclosure: {
    publicPortalsCount: 9,
    publicPortalsNote: "تُمثل البوابات الإقليمية الـ 9 قنوات القبول الرسمية الحكومية لكل مجتمع ذاتي الحكم، وليست حصراً للمعاهد الحكومية الفردية التي تتجاوز 3,000 معهد في السجل الرسمي (RCD).",
    privateProvidersCount: 8,
    privateProvidersNote: "تُمثل الـ 8 شبكات مزودين رئيسيين للتعليم المهني الخاص المعتمد؛ اعتماد الشبكة أمّاً لا يعفي من التحقق من ترخيص الفرع المحدد ونظام الدراسة في السجل الرسمي RCD.",
    cyclesCatalogNote: "يضم الدليل 13 تخصصاً هي الأكثر طلباً للعملاء الدوليين من أصل نحو 184 دورة رسمية من Grado D و38 تخصصاً من Grado E في كتالوج TodoFP الوطني.",
  },
  primarySources: [
    { name: "TodoFP — Ministerio de Educación, FP y Deportes", url: "https://www.todofp.es/", publisher: "MEFPD", sourceType: "government" },
    { name: "Registro Estatal de Centros Docentes (RCD)", url: "https://www.educacion.gob.es/centros/", publisher: "MEFPD", sourceType: "government" },
    { name: "Ley Orgánica 3/2022 de Ordenación e Integración de la FP", url: "https://www.boe.es/eli/es/lo/2022/03/31/3", publisher: "BOE", sourceType: "government" },
    { name: "Real Decreto 1155/2024 (Reglamento de Extranjería — Estancia por Estudios)", url: "https://www.boe.es/eli/es/rd/2024/11/19/1155", publisher: "BOE", sourceType: "government" },
  ],
};

// New Spanish FP Architecture (Ley Orgánica 3/2022 & Real Decreto 659/2023)
export const FP_SYSTEM_OVERVIEW = {
  lawRef: "Ley Orgánica 3/2022 + Real Decreto 659/2023",
  sourceUrl: "https://www.todofp.es/",
  verificationStatus: "verified",
  lastVerifiedAt: "2026-11-30",
  summary: "نظم القانون الأساسي 3/2022 والمرسوم الملكي 659/2023 كامل التعليم المهني في إسبانيا في هيكل تراكمي موحّد من 5 درجات تصاعدية (A إلى E)، مع إلزامية الطابع المزدوج (FP Dual) في جميع دورات الدرجة D.",
  grades: [
    {
      grade: "Grado A",
      titleEs: "Acreditación parcial de competencia",
      titleAr: "اعتماد جزئي للكفاءة المهنية (ميكرو-تكوين)",
      scaleNote: "آلاف الوحدات الجزئية القصيرة للتأهيل السريع داخل الوحدات المهنية.",
      access: "مفتوحة للبالغين وللترقية المهنية السريعة.",
    },
    {
      grade: "Grado B",
      titleEs: "Certificado de competencia",
      titleAr: "شهادة كفاءة مهنية (وحدة مهنية كاملة)",
      scaleNote: "تُمنح عند اجتياز وحدة مهنية (Módulo profesional) كاملة من الكتالوج الوطني.",
      access: "تتراكم تدريجياً للحصول على Grado C.",
    },
    {
      grade: "Grado C",
      titleEs: "Certificado profesional",
      titleAr: "شهادة مهنية (المكافئ الحديث لـ Certificado de Profesionalidad)",
      scaleNote: "قرابة 976 شهادة مهنية نشطة بالمستويات 1 و2 و3.",
      access: "مطلوبة بكثرة في سوق العمل ومسارات التأهيل المهني.",
    },
    {
      grade: "Grado D",
      titleEs: "Ciclos Formativos (Básico / Medio / Superior)",
      titleAr: "الدورات التكوينية الرسمية (تمنح لقب Técnico)",
      scaleNote: "قرابة 184 دورة رسمية (حوالي 28 Básico + 64 Medio + 92 Superior) بدوام 2,000 ساعة ونمط Dual إجباري.",
      access: "Grado Medio (يتطلب 4º ESO أو امتحان 17+) و Grado Superior (يتطلب Bachillerato أو GM أو امتحان 19+).",
    },
    {
      grade: "Grado E",
      titleEs: "Cursos de Especialización",
      titleAr: "دورات التخصص العليا (تُعرف بـ ماستر FP)",
      scaleNote: "قرابة 38 دورة تخصصية عالية التقنية (أمن سيبراني، ذكاء اصطناعي، BIM، إلخ).",
      access: "يتطلب الحصول المسبق على لقب Grado Medio أو Grado Superior مرتبط.",
    },
  ],
  immigrationNoteRD1155_2024: {
    title: "شروط إقامة الدراسة للتكوين المهني — Real Decreto 1155/2024",
    sourceUrl: "https://www.boe.es/eli/es/rd/2024/11/19/1155",
    rules: [
      "يشترط القانون أن يكون المركز مسجلاً ورسمياً في السجلات التعليمية الإسبانية (RCD / سجل الإقليم) وأن يكون البرنامج بدوام كامل ومؤدياً لشهادة رسمية.",
      "المسموح بها قانوناً لإقامة الدراسة: التعليم الحضوري الكامل (Presencial)، أو الهجين (Semipresencial) بشرط أن تكون نسبة 50% على الأقل من البرنامج حضورية فعلياً داخل المركز.",
      "البرامج الأونلاين 100% أو عن بُعد (A distancia) مستبعدة تماماً ولا تمنح تأشيرة أو إقامة دراسة.",
      "اعتماد المزود التعليمي كعلامة تجارية لا يضمن تلقائياً أهلية كل فرع أو تخصص؛ يجب التحقق دائماً من الرمز الرسمي للمركز ونسبة الحضور في عقد التسجيل قبل التقديم القنصلي.",
    ],
  },
};

// All 26 Official Familias Profesionales in Spain (TodoFP)
export const FP_FAMILIAS_26 = [
  { id: "adg", code: "ADG", nameEs: "Administración y Gestión", nameAr: "الإدارة والمحاسبة والمالية" },
  { id: "afm", code: "AFD", nameEs: "Actividades Físicas y Deportivas", nameAr: "الأنشطة البدنية والرياضة" },
  { id: "aga", code: "AGA", nameEs: "Agraria", nameAr: "الزراعة والبيئة الريفية" },
  { id: "arg", code: "ARG", nameEs: "Artes Gráficas", nameAr: "الفنون الغرافية والطباعة" },
  { id: "art", code: "ART", nameEs: "Artes y Artesanías", nameAr: "الفنون والحرف اليدوية" },
  { id: "com", code: "COM", nameEs: "Comercio y Marketing", nameAr: "التجارة والتسويق واللوجستيات" },
  { id: "ele", code: "ELE", nameEs: "Electricidad y Electrónica", nameAr: "الكهرباء والإلكترونيات" },
  { id: "ena", code: "ENA", nameEs: "Energía y Agua", nameAr: "الطاقة والمياه والطاقات المتجددة" },
  { id: "eoc", code: "EOC", nameEs: "Edificación y Obra Civil", nameAr: "البناء والأشغال المدنية" },
  { id: "fme", code: "FME", nameEs: "Fabricación Mecánica", nameAr: "التصنيع الميكانيكي" },
  { id: "hot", code: "HOT", nameEs: "Hostelería y Turismo", nameAr: "الضيافة والسياحة وفنون الطهي" },
  { id: "imp", code: "IMP", nameEs: "Imagen Personal", nameAr: "التجميل والعناية الشخصية" },
  { id: "ims", code: "IMS", nameEs: "Imagen y Sonido", nameAr: "الصوتيات والمرئيات والإعلام" },
  { id: "ina", code: "INA", nameEs: "Industrias Alimentarias", nameAr: "الصناعات الغذائية" },
  { id: "ifc", code: "IFC", nameEs: "Informática y Comunicaciones", nameAr: "المعلوماتية والبرمجة والشبكات" },
  { id: "ima", code: "IMA", nameEs: "Instalación y Mantenimiento", nameAr: "التركيب والصيانة والميكاترونيك" },
  { id: "mam", code: "MAM", nameEs: "Madera, Mueble y Corcho", nameAr: "الأخشاب والأثاث" },
  { id: "map", code: "MAP", nameEs: "Marítimo-Pesquera", nameAr: "البحرية والصيد البحري" },
  { id: "qui", code: "QUI", nameEs: "Química", nameAr: "الكيمياء والمختبرات الصناعية" },
  { id: "san", code: "SAN", nameEs: "Sanidad", nameAr: "الصحة والتمريض والمختبرات الطبية" },
  { id: "sea", code: "SEA", nameEs: "Seguridad y Medio Ambiente", nameAr: "الأمن والبيئة" },
  { id: "ssc", code: "SSC", nameEs: "Servicios Socioculturales y a la Comunidad", nameAr: "الخدمات الاجتماعية ورياض الأطفال" },
  { id: "tcp", code: "TCP", nameEs: "Textil, Confección y Piel", nameAr: "النسيج والأزياء" },
  { id: "tmv", code: "TMV", nameEs: "Transporte y Mantenimiento de Vehículos", nameAr: "النقل وصيانة المركبات" },
  { id: "vic", code: "VIC", nameEs: "Vidrio y Cerámica", nameAr: "الزجاج والسيراميك" },
  { id: "iex", code: "IEX", nameEs: "Industrias Extractivas", nameAr: "الصناعات الاستخراجية" },
];

// Verified 2026-2027 Regional FP Admission Calendars (Public + Concertada)
export const FP_REGIONAL_CALENDARS_2026 = {
  madrid: {
    id: "madrid",
    regionEs: "Comunidad de Madrid",
    regionAr: "إقليم مدريد",
    basico: "19 – 26 يونيو 2026",
    medio: "22 يونيو – 3 يوليو 2026",
    superior: "25 يونيو – 2 يوليو 2026",
    distancia: "1 – 7 سبتمبر 2026",
    extraordinaria: "تخصيص الشواغر خلال سبتمبر 2026",
    publicFeeNote: "مجاني تقريباً (رسوم حكومية رمزية ~400 €/سنة أحياناً للـ Grado Superior حسب المرسوم الإقليمي)",
    portalUrl: "https://www.comunidad.madrid/servicios/educacion/formacion-profesional",
  },
  cataluna: {
    id: "cataluna",
    regionEs: "Cataluña",
    regionAr: "كتالونيا (برشلونة)",
    basico: "4 – 13 مايو 2026",
    medio: "12 – 19 مايو 2026",
    superior: "26 مايو – 3 يونيو 2026",
    distancia: "3 – 16 يونيو 2026 (IOC / الفصل 1)",
    extraordinaria: "فترة إضافية في سبتمبر 2026",
    publicFeeNote: "حكومي مجاني/رمزي (~360 €/سنة للـ Superior في بعض المراكز)",
    portalUrl: "https://preinscripcio.gencat.cat/",
  },
  andalucia: {
    id: "andalucia",
    regionEs: "Andalucía",
    regionAr: "الأندلس",
    basico: "15 – 30 يونيو 2026",
    medio: "15 – 30 يونيو 2026 (الفرز 1: 9 يوليو | الفرز 2: 20 يوليو)",
    superior: "15 – 30 يونيو 2026 (الفرز 1: 9 يوليو | الفرز 2: 20 يوليو)",
    distancia: "بالتوازي في يونيو + شواغر سبتمبر",
    extraordinaria: "قوائم انتظار ونتائج خلال الصيف وسبتمبر",
    publicFeeNote: "مجاني في المراكز الحكومية (رسوم رمزية للتأمين فقط)",
    portalUrl: "https://www.juntadeandalucia.es/educacion/secretariavirtual/",
  },
  valencia: {
    id: "valencia",
    regionEs: "Comunitat Valenciana",
    regionAr: "إقليم فالنسيا",
    basico: "25 مايو – 2 يونيو 2026 (AdmiNOVA)",
    medio: "20 – 28 مايو 2026 (شواغر من 13 يوليو)",
    superior: "20 – 28 مايو 2026 (شواغر من 13 يوليو)",
    distancia: "حسب تقويم AdmiNOVA",
    extraordinaria: "سبتمبر – مطلع أكتوبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://portal.edu.gva.es/adminova/",
  },
  pais_vasco: {
    id: "pais_vasco",
    regionEs: "País Vasco",
    regionAr: "إقليم الباسك",
    basico: "4 – 22 مايو 2026",
    medio: "4 – 22 مايو 2026 (القوائم النهائية: 13 يوليو)",
    superior: "4 – 22 مايو 2026 (التسجيل: 13–22 يوليو)",
    distancia: "عبر Ikaslang / BIRT",
    extraordinaria: "23–24 يوليو و1 سبتمبر – 16 أكتوبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.euskadi.eus/formacion-profesional/",
  },
  galicia: {
    id: "galicia",
    regionEs: "Galicia",
    regionAr: "غاليسيا",
    basico: "15 – 30 يونيو 2026",
    medio: "15 – 30 يونيو 2026 (09:00 – 13:00)",
    superior: "15 – 30 يونيو 2026",
    distancia: "نفس الفترة الموحدة في يونيو",
    extraordinaria: "فتح الشواغر حتى نهاية سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.edu.xunta.gal/fp/",
  },
  castilla_leon: {
    id: "castilla_leon",
    regionEs: "Castilla y León",
    regionAr: "قشتالة وليون",
    basico: "17 يونيو – 7 يوليو 2026",
    medio: "17 يونيو – 7 يوليو 2026 (التسجيل: 20–23 يوليو)",
    superior: "17 يونيو – 7 يوليو 2026",
    distancia: "حسب الإعلان الإقليمي",
    extraordinaria: "2 – 4 سبتمبر 2026 (التسجيل: 15–18 سبتمبر) | المعياري: 1–5 أكتوبر",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.educa.jcyl.es/fp/es",
  },
  murcia: {
    id: "murcia",
    regionEs: "Región de Murcia",
    regionAr: "مورسيا",
    basico: "27 أبريل – 13 مايو 2026",
    medio: "2 – 24 يونيو 2026 (التسجيل: 15–21 يوليو)",
    superior: "2 – 24 يونيو 2026 (التسجيل: 15–21 يوليو)",
    distancia: "وفق جدول الإقليم",
    extraordinaria: "قوائم انتظار 7 سبتمبر (Medio) و10 سبتمبر (Superior)",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.carm.es/",
  },
  canarias: {
    id: "canarias",
    regionEs: "Canarias",
    regionAr: "جزر الكناري",
    basico: "9 – 24 أبريل 2026",
    medio: "9 – 24 أبريل 2026 (التسجيل: 2–9 يوليو)",
    superior: "9 – 24 أبريل 2026 (التسجيل: 2–9 يوليو)",
    distancia: "وفق تقويم جزر الكناري",
    extraordinaria: "شواغر الصيف / سبتمبر",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.gobiernodecanarias.org/educacion/web/formacion_profesional/",
  },
  aragon: {
    id: "aragon",
    regionEs: "Aragón",
    regionAr: "أراغون",
    basico: "2 – 7 يوليو 2026",
    medio: "2 – 7 يوليو 2026 (التسجيل: 24–27 يوليو)",
    superior: "2 – 7 يوليو 2026 (التسجيل: 24–27 يوليو)",
    distancia: "تخصيص سبتمبر",
    extraordinaria: "2 و7 سبتمبر + التقديم المتأخر من منتصف سبتمبر",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://educa.aragon.es/",
  },
  asturias: {
    id: "asturias",
    regionEs: "Principado de Asturias",
    regionAr: "أستورياس",
    basico: "مطلع يوليو وسبتمبر",
    medio: "18 يونيو – 3 يوليو 2026",
    superior: "18 يونيو – 3 يوليو 2026",
    distancia: "مطلع يوليو",
    extraordinaria: "4 – 11 سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.educastur.es/",
  },
  baleares: {
    id: "baleares",
    regionEs: "Illes Balears",
    regionAr: "جزر البليار",
    basico: "16 – 30 يونيو 2026",
    medio: "16 – 30 يونيو 2026",
    superior: "16 – 30 يونيو 2026",
    distancia: "سبتمبر 2026",
    extraordinaria: "سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.caib.es/sites/fp/",
  },
  cantabria: {
    id: "cantabria",
    regionEs: "Cantabria",
    regionAr: "كانتابريا",
    basico: "1 – 7 يوليو 2026",
    medio: "1 – 7 يوليو 2026",
    superior: "1 – 7 يوليو 2026",
    distancia: "يمتد إلى سبتمبر للشواغر",
    extraordinaria: "سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.educantabria.es/",
  },
  la_rioja: {
    id: "la_rioja",
    regionEs: "La Rioja",
    regionAr: "لا ريوخا",
    basico: "15 – 26 يونيو 2026",
    medio: "15 – 26 يونيو 2026",
    superior: "15 – 26 يونيو 2026",
    distancia: "وفق تقويم الإقليم",
    extraordinaria: "سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.larioja.org/educacion/es",
  },
  castilla_mancha: {
    id: "castilla_mancha",
    regionEs: "Castilla-La Mancha",
    regionAr: "قشتالة لا مانتشا",
    basico: "يونيو – يوليو 2026",
    medio: "يونيو – يوليو 2026",
    superior: "يونيو – يوليو 2026",
    distancia: "13 – 31 يوليو 2026 (الفرز النهائي: 17 سبتمبر)",
    extraordinaria: "سبتمبر 2026",
    publicFeeNote: "مجاني في المراكز الحكومية",
    portalUrl: "https://www.educa.jccm.es/",
  },
};

// Annotate every regional FP calendar with temporal status as of 2026-11-30
Object.values(FP_REGIONAL_CALENDARS_2026).forEach((cal) => {
  cal.cycle2026Status = "closed";
  cal.academicYearCurrent = "2027-2028";
  cal.academicYearReference = "2026-2027";
  cal.nextCycle2027Status = "awaiting_publication";
  cal.nextCycleNote = "تواريخ 2026-2027 المذكورة مغلقة (مرجع تاريخي). مواعيد 2027-2028 بانتظار النشر الرسمي في ربيع 2027.";
  cal.createdAt = "2026-06-01";
  cal.updatedAt = "2026-11-30";
  cal.verificationStatus = VERIFICATION_STATUS.VERIFIED;
  cal.lastVerifiedAt = "2026-11-30";
  cal.nextReviewAt = "2027-03-01";
  cal.sources = [
    makeSource({
      title: `Portal FP — ${cal.regionEs}`,
      url: cal.portalUrl,
      publisher: cal.regionEs,
      sourceType: "government",
      sourceCategory: "regional_gov",
    }),
  ];
  cal.claims = [
    makeClaim({ key: "reference_2026", labelAr: "تواريخ 2026-2027 المغلقة", value: `Medio: ${cal.medio} | Superior: ${cal.superior}`, status: VERIFICATION_STATUS.OUTDATED, sourceTitle: cal.regionEs, sourceUrl: cal.portalUrl }),
    makeClaim({ key: "dates_2027", labelAr: "مواعيد 2027-2028", value: "بانتظار النشر الرسمي في الإقليم", status: VERIFICATION_STATUS.AWAITING_PUBLICATION, sourceTitle: cal.regionEs, sourceUrl: cal.portalUrl }),
  ];
});

// Public FP Regional Admission Portals (Note: These represent regional admission portals covering 3,000+ public IES/CIFP institutes nationwide, not individual school branches)
export const FP_PUBLIC_CENTERS = [
  { id: "pub_fp_madrid", entityKind: "regional_portal", nameEs: "Red de IES y CIFP Públicos — Comunidad de Madrid", nameAr: "المعاهد والمراكز الحكومية للتكوين المهني — مدريد (بوابة القبول)", regionId: "madrid", cities: "Madrid, Alcalá, Getafe, Leganés, Móstoles, Fuenlabrada", url: "https://www.comunidad.madrid/servicios/educacion/formacion-profesional", admissionModel: "مفاضلة تنافسية حسب المعدل والأولوية الإقليمية (مقاعد محدودة جداً للتخصصات الصحية والتقنية)", languageReq: "B1/B2 إسباني (يتطلب إثبات اللغة أو مقابلة بالمركز)", tuition: "مجاني أو رسوم رمزية (~400 €/سنة لبعض الدرجات العليا)" },
  { id: "pub_fp_cataluna", entityKind: "regional_portal", nameEs: "Instituts Públics de FP — Generalitat de Catalunya", nameAr: "معاهد التكوين المهني الحكومية — كتالونيا (بوابة القبول)", regionId: "cataluna", cities: "Barcelona, Hospitalet, Badalona, Sabadell, Girona, Lleida, Tarragona", url: "https://triaeducativa.gencat.cat/", admissionModel: "حجز مبكر عبر Preinscripció في مايو/يونيو", languageReq: "B1/B2 إسباني أو كتالاني", tuition: "رسوم عامة منخفضة (~360 €/سنة)" },
  { id: "pub_fp_andalucia", entityKind: "regional_portal", nameEs: "Red de IES y CPIFP Públicos — Junta de Andalucía", nameAr: "مراكز التكوين المهني الحكومية — الأندلس (بوابة القبول)", regionId: "andalucia", cities: "Sevilla, Málaga, Granada, Córdoba, Cádiz, Almería, Huelva, Jaén", url: "https://www.juntadeandalucia.es/educacion/portals/web/formacion-profesional-andaluza", admissionModel: "التقديم في النصف الثاني من يونيو عبر Secretaría Virtual", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل (تأمين مدرسي رمزي)" },
  { id: "pub_fp_valencia", entityKind: "regional_portal", nameEs: "Centres Públics CIPFP / IES — Comunitat Valenciana", nameAr: "مراكز التكوين المهني الحكومية — فالنسيا وأليكانتي (بوابة القبول)", regionId: "valencia", cities: "Valencia, Alicante, Elche, Castellón", url: "https://portal.edu.gva.es/fp/", admissionModel: "بوابة AdmiNOVA في مايو", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل" },
  { id: "pub_fp_euskadi", entityKind: "regional_portal", nameEs: "Red Tknika / CIFP Públicos — País Vasco", nameAr: "شبكة مراكز التكوين المهني الحكومية — الباسك (بوابة القبول)", regionId: "pais_vasco", cities: "Bilbao, San Sebastián, Vitoria-Gasteiz", url: "https://www.euskadi.eus/formacion-profesional/", admissionModel: "التقديم المبكر في مايو (معدل توظيف مرتفع وDual قوية)", languageReq: "B1/B2 إسباني (مسارات A/B/D)", tuition: "مجاني بالكامل" },
  { id: "pub_fp_galicia", entityKind: "regional_portal", nameEs: "CIFP e IES Públicos — Xunta de Galicia", nameAr: "مراكز التكوين المهني الحكومية — غاليسيا (بوابة القبول)", regionId: "galicia", cities: "A Coruña, Vigo, Santiago, Lugo, Ourense", url: "https://www.edu.xunta.gal/fp/", admissionModel: "النصف الثاني من يونيو", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل" },
  { id: "pub_fp_cyl", entityKind: "regional_portal", nameEs: "Centros Públicos de FP — Castilla y León", nameAr: "مراكز التكوين المهني الحكومية — قشتالة وليون (بوابة القبول)", regionId: "castilla_leon", cities: "Salamanca, Valladolid, León, Burgos", url: "https://www.educa.jcyl.es/fp/es", admissionModel: "عادةً يونيو – يوليو عبر الإقليم", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل" },
  { id: "pub_fp_murcia", entityKind: "regional_portal", nameEs: "CIFP Públicos — Región de Murcia", nameAr: "مراكز التكوين المهني الحكومية — مورسيا (بوابة القبول)", regionId: "murcia", cities: "Murcia, Cartagena, Lorca", url: "https://www.llegarasalto.com/", admissionModel: "يونيو عبر الإقليم", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل" },
  { id: "pub_fp_canarias", entityKind: "regional_portal", nameEs: "CIFP Públicos — Canarias", nameAr: "مراكز التكوين المهني الحكومية — جزر الكناري (بوابة القبول)", regionId: "canarias", cities: "Las Palmas, Tenerife", url: "https://www.gobiernodecanarias.org/educacion/web/formacion_profesional/", admissionModel: "عادةً مبكر في أبريل – مايو", languageReq: "B1/B2 إسباني", tuition: "مجاني بالكامل" },
];

// Major Authorized Private FP Provider Networks in Spain
// Note under RD 1155/2024: visa/residence eligibility requires verifying each specific campus code in RCD and ensuring >=50% presencial attendance on full-time official Grado Medio/Superior programs.
export const FP_PRIVATE_CENTERS = [
  { id: "ilerna", entityKind: "private_provider_network", nameEs: "iLERNA FP", nameAr: "شبكة إيليرنا للتكوين المهني (ILERNA)", regions: ["Madrid", "Cataluña", "Andalucía", "Comunidad Valenciana", "Online"], cities: "Madrid, Barcelona, Lleida, Sevilla, Córdoba, Cádiz, Valencia + Online", modality: "Presencial & Online", officialStatus: "شبكة تضم مراكز معتمدة إقليمياً (تحقق من ترخيص الفرع والنمط في RCD)", admissionCycle: "مفتوح (موسم سبتمبر وفبراير — تحقق من المقاعد الحضورية لكل فرع)", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~1,800 – 4,500 €/سنة (يتفاوت حسب التخصص والمدينة — راجع الموقع)", visaCompatible: "يتطلب فرعاً معتمداً بنظام Presencial أو هجين >=50% حضوري وفق RD 1155/2024 (الأونلاين لا يمنح فيزا دراسة)", url: "https://www.ilerna.es/" },
  { id: "cesur", entityKind: "private_provider_network", nameEs: "CESUR Formación", nameAr: "شبكة سيسور للتكوين المهني (CESUR)", regions: ["Madrid", "Andalucía", "Cataluña", "Murcia", "Aragón", "País Vasco", "Canarias"], cities: "Madrid, Sevilla, Málaga, Granada, Murcia, Zaragoza, Barcelona, Bilbao, Tenerife", modality: "Presencial & Online", officialStatus: "شبكة مراكز معتمدة رسمياً (تحقق من رقم المركز المحدد في RCD)", admissionCycle: "قبول مستمر من يناير حتى اكتمال المقاعد", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~2,500 – 5,500 €/سنة (راجع عرض السعر الرسمي)", visaCompatible: "مشروط بأن يكون المسار المختار Presencial أو هجين >=50% حضوري بفرع معتمد في RCD (RD 1155/2024)", url: "https://www.cesurformacion.com/" },
  { id: "medac", entityKind: "private_provider_network", nameEs: "MEDAC / Davante", nameAr: "شبكة ميداك (MEDAC / Davante)", regions: ["Andalucía", "Madrid", "Comunidad Valenciana", "Cataluña", "Aragón", "Castilla-La Mancha"], cities: "Málaga, Sevilla, Córdoba, Granada, Madrid, Valencia, Alicante, Zaragoza, Barcelona", modality: "Presencial & Online", officialStatus: "شبكة مراكز معتمدة رسمياً (تحقق من الفرع والتخصص في RCD)", admissionCycle: "قبول مستمر طوال العام", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~2,600 – 5,800 €/سنة", visaCompatible: "مشروط بالتسجيل الحضوري الكامل أو >=50% حضوري في مركز مرخص بـ RCD (RD 1155/2024)", url: "https://medac.es/" },
  { id: "universae", entityKind: "private_provider_network", nameEs: "UNIVERSAE", nameAr: "معاهد يونيفيرساي (UNIVERSAE)", regions: ["Madrid", "Cataluña", "Andalucía", "Murcia", "Online"], cities: "Madrid, Barcelona, Sevilla, Murcia", modality: "Presencial & Online", officialStatus: "شبكة خاصة (يجب التحقق الدقيق من ترخيص المركز والمادة الحضورية لكل مسار في RCD)", admissionCycle: "قبول مستمر", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~2,400 – 5,200 €/سنة", visaCompatible: "يتطلب التحقق الصارم من نسبة الحضور الفعلي (>=50% داخل المركز) وترخيص الفرع قبل طلب فيزا الدراسة", url: "https://universae.com/" },
  { id: "linkia", entityKind: "private_provider_network", nameEs: "LINKIA FP", nameAr: "شبكة لينكيا (LINKIA FP)", regions: ["Cataluña", "Madrid", "Online"], cities: "Barcelona, Madrid + Online", modality: "Online & Semipresencial", officialStatus: "شبكة تعليم عن بُعد ومشترك (تحقق من مركز الاختبارات والحضور الفعلي)", admissionCycle: "مفتوح (موسم سبتمبر وفبراير)", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~1,900 – 3,500 €/سنة", visaCompatible: "تنبيه: الأغلبية أونلاين؛ لا يمنح إقامة دراسة إلا في مسار معتمد بـ >=50% حضور فعلي وفق RD 1155/2024", url: "https://linkiafp.es/" },
  { id: "ceu_fp", entityKind: "private_provider_network", nameEs: "CEU FP (Instituto Superior de Estudios Profesionales CEU)", nameAr: "معاهد التكوين المهني لمؤسسة CEU", regions: ["Madrid", "Comunidad Valenciana", "Andalucía"], cities: "Madrid, Valencia, Sevilla", modality: "Presencial", officialStatus: "مراكز معتمدة رسمياً تابعة لمؤسسة CEU", admissionCycle: "قبول مستمر (يناير – سبتمبر)", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~3,800 – 6,500 €/سنة", visaCompatible: "برامج حضورية كاملة تؤهل مبدئياً لإقامة الدراسة عند استيفاء شروط القبول والإقامة في RD 1155/2024", url: "https://www.iseceu.es/" },
  { id: "ue_fp", entityKind: "private_provider_network", nameEs: "Centro de FP Universidad Europea", nameAr: "مراكز التكوين المهني للجامعة الأوروبية", regions: ["Madrid", "Comunidad Valenciana", "Canarias"], cities: "Madrid, Valencia, Tenerife", modality: "Presencial & Online", officialStatus: "مراكز معتمدة رسمياً مرتبطة بمجموعة الجامعة الأوروبية", admissionCycle: "قبول مستمر", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~4,000 – 6,800 €/سنة", visaCompatible: "مشروط باختيار النمط الحضوري أو هجين >=50% حضوري في مركز مرخص (RD 1155/2024)", url: "https://universidadeuropea.com/formacion-profesional/" },
  { id: "campus_fp", entityKind: "private_provider_network", nameEs: "CampusFP", nameAr: "شبكة كامبوس FP (مدريد)", regions: ["Madrid"], cities: "Madrid, Alcalá, Getafe, Leganés, Humanes", modality: "Presencial", officialStatus: "مراكز معتمدة رسمياً في إقليم مدريد", admissionCycle: "قبول مستمر", languageReq: "B1/B2 إسباني", tuitionRange: "تقديري ~2,800 – 4,900 €/سنة", visaCompatible: "برامج حضورية تؤهل مبدئياً لإقامة الدراسة عند استيفاء شروط RD 1155/2024 والتحقق في RCD", url: "https://www.campusfp.es/" },
];

// High-Demand Official Ciclos Formativos (TodoFP)
export const FP_CYCLES_CATALOG = [
  {
    id: "daw",
    titleEs: "Técnico Superior en Desarrollo de Aplicaciones Web (DAW)",
    titleAr: "تطوير تطبيقات الويب (درجة عليا)",
    aliases: ["برمجة", "ويب", "تطوير مواقع", "daw", "web", "informatica"],
    familiaId: "ifc",
    familiaEs: "Informática y Comunicaciones",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "مهنة تقنية غير منظمة؛ أعلى طلب توظيف في السوق الإسباني + يتيح استكمال البكالوريوس بمعادلة مواد.",
    tracks: [
      "مسار الدخول: شهادة Bachillerato (أو ثانوية عامة معادلة) أو شهادة FP Grado Medio أو امتحان القبول (19+ عاماً).",
      "النمط: Presencial (عام أو Dual مع تدريب مدفوع بالشركات) أو A distancia.",
    ],
    languageReq: "B1/B2 إسباني (مفضل B2 لفهم المصطلحات والتدريب بالشركات)",
    requiredDocs: [
      "جواز السفر / NIE",
      "الثانوية العامة مصدقة ومترجمة + طلب/قرار معادلة Bachillerato الإسبانية",
      "إثبات المستوى اللغوي (حسب متطلبات المركز أو التأشيرة)",
    ],
    arraigoCompatible: "نعم — مؤهل لإقامة الدراسة (Estancia por Estudios) بشرط الحضور الكامل، ومؤهل لـ Arraigo Socioformativo عند استيفاء الشروط.",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias", "aragon"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "dam",
    titleEs: "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)",
    titleAr: "تطوير تطبيقات الموبايل والأنظمة (درجة عليا)",
    aliases: ["تطبيقات", "موبايل", "برمجة", "dam", "android", "ios", "software"],
    familiaId: "ifc",
    familiaEs: "Informática y Comunicaciones",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "غير منظم؛ مثالي للعمل كمطور تطبيقات أو استكمال هندسة البرمجيات.",
    tracks: ["Bachillerato معادلة، أو FP Grado Medio، أو امتحان قبول (+19 سنة)"],
    languageReq: "B1/B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato (أو إيصال التقديم إذا يقبل المركز الإقليمي ذلك مؤقتاً)", "شهادة اللغة"],
    arraigoCompatible: "نعم (إذا كان حضورياً في مركز معتمد)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "asir",
    titleEs: "Técnico Superior en Administración de Sistemas Informáticos en Red (ASIR)",
    titleAr: "إدارة الشبكات والأنظمة والأمن السيبراني (درجة عليا)",
    aliases: ["شبكات", "امن سيبراني", "سيرفرات", "asir", "redes", "sysadmin", "cybersecurity"],
    familiaId: "ifc",
    familiaEs: "Informática y Comunicaciones",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "غير منظم؛ يؤهل بعدها لدورة التخصص في الأمن السيبراني (Curso de Especialización en Ciberseguridad).",
    tracks: ["Bachillerato معادلة، أو FP Grado Medio (SMR)، أو امتحان قبول (+19 سنة)"],
    languageReq: "B1/B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "شهادة اللغة"],
    arraigoCompatible: "نعم (الحضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "smr",
    titleEs: "Técnico en Sistemas Microinformáticos y Redes (SMR)",
    titleAr: "النظم الحاسوبية والشبكات (درجة متوسطة)",
    aliases: ["كمبيوتر متوسط", "دعم فني", "صيانة كمبيوتر", "smr"],
    familiaId: "ifc",
    familiaEs: "Informática y Comunicaciones",
    level: "Grado Medio (CFGM · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "مناسب لمن لديه شهادة الإعدادية/التاسع/الثالث الإعدادي (معادلة 4º ESO) أو أتم عاماً بالثانوية.",
    tracks: ["معادلة 4º ESO (GESO) أو إثبات امتحان قبول (17+ سنة)"],
    languageReq: "B1 إسباني",
    requiredDocs: ["جواز السفر", "شهادة معادلة 4º ESO مصدقة ومترجمة", "شهادة اللغة B1"],
    arraigoCompatible: "نعم (مطلوب بشدة في مسار Arraigo Socioformativo لمن لم يكمل الثانوية)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "tcae",
    titleEs: "Técnico en Cuidados Auxiliares de Enfermería (TCAE)",
    titleAr: "مساعد التمريض والرعاية الصحية (درجة متوسطة)",
    aliases: ["مساعد تمريض", "تمريض مهني", "tcae", "enfermeria auxiliar"],
    familiaId: "san",
    familiaEs: "Sanidad",
    level: "Grado Medio (CFGM · 1,400 ساعة)",
    isRegulated: true,
    regulatedNote: "تخصص صحي منظم يتطلب تدريب مستشفيات (FCT) وخلو سجل الجرائم الجنسية عند العمل مع القُصّر.",
    tracks: ["معادلة 4º ESO أو امتحان قبول (17+ سنة)"],
    languageReq: "B1/B2 إسباني (ضروري للتعامل مع المرضى والمستشفيات)",
    requiredDocs: ["جواز السفر", "معادلة 4º ESO", "شهادة اللغة", "شهادة خلو سوابق/أمراض معدية عند التدريب السريري"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "higiene_bucodental",
    titleEs: "Técnico Superior en Higiene Bucodental",
    titleAr: "صحة الفم والأسنان (درجة عليا)",
    aliases: ["اسنان مهني", "صحة فم", "higiene bucodental", "dental"],
    familiaId: "san",
    familiaEs: "Sanidad",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: true,
    regulatedNote: "مهنة صحية منظمة (Higienista Dental) ذات توظيف عالٍ جداً في عيادات الأسنان، وتتيح أيضاً المنافسة على مقعد جامعي في طب الأسنان.",
    tracks: ["معادلة Bachillerato أو امتحان قبول (+19 سنة)"],
    languageReq: "B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "DELE/SIELE B1-B2"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "ceu_fp", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "imagen_diagnostico",
    titleEs: "Técnico Superior en Imagen para el Diagnóstico y Medicina Nuclear",
    titleAr: "الأشعة والتصوير الطبي التشخيصي (درجة عليا)",
    aliases: ["اشعة", "تصوير طبي", "radiologia", "imagen diagnostico"],
    familiaId: "san",
    familiaEs: "Sanidad",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: true,
    regulatedNote: "مهنة صحية منظمة في المستشفيات ومراكز الأشعة (يتطلب رخصة مشغل منشآت إشعاعية عند العمل).",
    tracks: ["معادلة Bachillerato أو امتحان قبول (+19 سنة)"],
    languageReq: "B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "DELE/SIELE B2"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "ceu_fp", "ue_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "laboratorio_clinico",
    titleEs: "Técnico Superior en Laboratorio Clínico y Biomédico",
    titleAr: "المختبرات والتحاليل الطبية (درجة عليا)",
    aliases: ["تحاليل", "مختبرات", "laboratorio", "biomedico"],
    familiaId: "san",
    familiaEs: "Sanidad",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: true,
    regulatedNote: "مهنة صحية منظمة في مختبرات التحاليل والمستشفيات والأبحاث.",
    tracks: ["معادلة Bachillerato أو امتحان قبول (+19 سنة)"],
    languageReq: "B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "DELE/SIELE B2"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "ceu_fp", "ue_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "administracion_finanzas",
    titleEs: "Técnico Superior en Administración y Finanzas",
    titleAr: "الإدارة والمحاسبة والمالية (درجة عليا)",
    aliases: ["محاسبة", "ادارة", "مالية", "administracion y finanzas", "accounting"],
    familiaId: "adg",
    familiaEs: "Administración y Gestión",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "غير منظم؛ من أكثر الشهادات طلباً في كل الشركات الإسبانية.",
    tracks: ["معادلة Bachillerato أو Grado Medio أو امتحان قبول (+19 سنة)"],
    languageReq: "B1/B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "شهادة اللغة"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "ue_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias", "aragon"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "comercio_internacional",
    titleEs: "Técnico Superior en Comercio Internacional",
    titleAr: "التجارة الدولية والاستيراد والتصدير (درجة عليا)",
    aliases: ["تجارة دولية", "استيراد وتصدير", "لوجستيات", "comercio internacional"],
    familiaId: "com",
    familiaEs: "Comercio y Marketing",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: false,
    regulatedNote: "غير منظم؛ مطلوب جداً في برشلونة وفالنسيا ومدريد للعمل مع الشركات الدولية.",
    tracks: ["معادلة Bachillerato أو امتحان قبول (+19 سنة)"],
    languageReq: "B1/B2 إسباني + إنجليزي أساسي",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "شهادة اللغة"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "ue_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "educacion_infantil_fp",
    titleEs: "Técnico Superior en Educación Infantil",
    titleAr: "تربية الطفولة المبكرة (درجة عليا)",
    aliases: ["رياض اطفال", "حضانة", "طفولة", "educacion infantil"],
    familiaId: "ssc",
    familiaEs: "Servicios Socioculturales y a la Comunidad",
    level: "Grado Superior (CFGS · 2,000 ساعة · سنتان)",
    isRegulated: true,
    regulatedNote: "مؤهل مهني منظم للعمل كمربي أطفال (0–6 سنوات) في الحضانات.",
    tracks: ["معادلة Bachillerato أو امتحان قبول (+19 سنة)"],
    languageReq: "B2 إسباني",
    requiredDocs: ["جواز السفر", "معادلة Bachillerato", "خلو سجل الجرائم الجنسية عند التدريب", "DELE/SIELE B2"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["ilerna", "cesur", "medac", "universae", "linkia", "ceu_fp", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "instalaciones_electricas",
    titleEs: "Técnico en Instalaciones Eléctricas y Automáticas / Mecatrónica Industrial",
    titleAr: "التركيبات الكهربائية والميكاترونيك (متوسطة / عليا)",
    aliases: ["كهرباء", "ميكاترونيك", "طاقة شمسية", "electricidad", "mecatronica"],
    familiaId: "ele",
    familiaEs: "Electricidad y Electrónica",
    level: "Grado Medio أو Superior (2,000 ساعة · سنتان)",
    isRegulated: true,
    regulatedNote: "من المهن التقنية المطلوبة بشدة وبها تأهيل مهني (Carnet de Instalador) وفق لوائح الجهد المنخفض.",
    tracks: ["4º ESO (للمتوسط) أو Bachillerato (للعليا) أو امتحان قبول"],
    languageReq: "B1 إسباني",
    requiredDocs: ["جواز السفر", "معادلة ESO أو Bachillerato", "شهادة اللغة B1"],
    arraigoCompatible: "نعم (من أعلى المسارات قبولاً في الإقامات المهنية وسوق العمل)",
    privateProviderIds: ["cesur", "medac", "universae", "campus_fp"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "castilla_leon", "murcia", "aragon"],
    sourceUrl: "https://www.todofp.es/",
  },
  {
    id: "cocina_gastronomia",
    titleEs: "Técnico en Cocina y Gastronomía / Dirección de Cocina",
    titleAr: "فنون الطهي وإدارة المطابخ (متوسطة / عليا)",
    aliases: ["طبخ", "طهي", "شيف", "فنادق", "cocina", "gastronomia", "hosteleria"],
    familiaId: "hot",
    familiaEs: "Hostelería y Turismo",
    level: "Grado Medio أو Superior (2,000 ساعة)",
    isRegulated: false,
    regulatedNote: "غير منظم (يتطلب فقط شهادة Manipulador de Alimentos للتدريب بالمطابخ).",
    tracks: ["4º ESO (للمتوسط) أو Bachillerato (للعليا)"],
    languageReq: "B1 إسباني",
    requiredDocs: ["جواز السفر", "معادلة ESO أو Bachillerato", "شهادة اللغة B1"],
    arraigoCompatible: "نعم (حضوري)",
    privateProviderIds: ["cesur", "medac", "universae"],
    publicRegions: ["madrid", "cataluna", "andalucia", "valencia", "pais_vasco", "galicia", "baleares", "canarias"],
    sourceUrl: "https://www.todofp.es/",
  },
];

// Attach consistent audit metadata across all FP entities
FP_PUBLIC_CENTERS.forEach((p) => {
  p.createdAt = "2026-06-01";
  p.updatedAt = "2026-11-30";
  p.verificationStatus = VERIFICATION_STATUS.VERIFIED;
  p.lastVerifiedAt = "2026-11-30";
  p.nextReviewAt = computeNextReviewDate("2026-11-30", 120);
  p.internalNotes = "تمثل قناة التقديم الإقليمية؛ يلزم مراجعة كود المعهد الحكومي IES/CIFP الفعلي في RCD وتوفر المقاعد لكل مدينة.";
  p.sources = [
    makeSource({ title: p.nameEs, url: p.url, publisher: p.regionId, sourceType: "government", sourceCategory: "regional_gov" }),
    makeSource({ title: "Registro Estatal de Centros Docentes (RCD)", url: "https://www.educacion.gob.es/centros/", publisher: "MEFPD", sourceType: "government", sourceCategory: "rcd" }),
  ];
  p.claims = [
    makeClaim({ key: "portal", labelAr: "بوابة القبول الرسمية", value: p.admissionModel, status: VERIFICATION_STATUS.VERIFIED, sourceTitle: p.regionId, sourceUrl: p.url }),
    makeClaim({ key: "tuition", labelAr: "الرسوم الحكومية", value: p.tuition, status: VERIFICATION_STATUS.PARTIALLY_VERIFIED, sourceTitle: p.regionId, sourceUrl: p.url }),
  ];
});

FP_PRIVATE_CENTERS.forEach((p) => {
  p.createdAt = "2026-06-01";
  p.updatedAt = "2026-11-30";
  p.verificationStatus = VERIFICATION_STATUS.PARTIALLY_VERIFIED;
  p.lastVerifiedAt = "2026-11-30";
  p.nextReviewAt = computeNextReviewDate("2026-11-30", 90);
  p.internalNotes = "شبكة خاصة — لا يجوز الجزم بصلاحية كل فرع أو تخصص لإقامة الدراسة دون فحص الرمز الرسمي للفرع في RCD ونسبة الحضور (>= 50%).";
  p.sources = [
    makeSource({ title: p.nameEs, url: p.url, publisher: p.nameEs, sourceType: "official_institution", sourceCategory: "provider" }),
    makeSource({ title: "Registro Estatal de Centros Docentes (RCD)", url: "https://www.educacion.gob.es/centros/", publisher: "MEFPD", sourceType: "government", sourceCategory: "rcd" }),
  ];
  p.claims = [
    makeClaim({ key: "brand", labelAr: "وجود الشبكة التعليمية", value: p.officialStatus, status: VERIFICATION_STATUS.PARTIALLY_VERIFIED, sourceTitle: p.nameEs, sourceUrl: p.url }),
    makeClaim({ key: "campus_rcd", labelAr: "اعتماد الفرع الفردي في RCD", value: "يتطلب فحص كود المركز المختار في RCD", status: VERIFICATION_STATUS.UNVERIFIED, sourceTitle: "RCD", sourceUrl: "https://www.educacion.gob.es/centros/", notes: "اعتماد العلامة الأم لا يثبت آلياً أهلية كل فرع." }),
    makeClaim({ key: "tuition", labelAr: "نطاق الرسوم التقديرية", value: p.tuitionRange, status: VERIFICATION_STATUS.OUTDATED, sourceTitle: p.nameEs, sourceUrl: p.url }),
    makeClaim({ key: "visa", labelAr: "توافق تأشيرة الدراسة (RD 1155/2024)", value: p.visaCompatible, status: VERIFICATION_STATUS.PARTIALLY_VERIFIED, sourceTitle: "BOE RD 1155/2024", sourceUrl: "https://www.boe.es/eli/es/rd/2024/11/19/1155" }),
  ];
});

FP_CYCLES_CATALOG.forEach((c) => {
  c.createdAt = "2026-06-01";
  c.updatedAt = "2026-11-30";
  c.verificationStatus = VERIFICATION_STATUS.VERIFIED;
  c.lastVerifiedAt = "2026-11-30";
  c.nextReviewAt = computeNextReviewDate("2026-11-30", 150);
  c.sources = [
    makeSource({ title: `${c.titleEs} — TodoFP`, url: c.sourceUrl, publisher: "MEFPD — TodoFP", sourceType: "government", sourceCategory: "todofp" }),
  ];
  c.claims = [
    makeClaim({ key: "curriculum", labelAr: "المسمى والمنهج الرسمي (TodoFP)", value: `${c.titleEs} · ${c.level}`, status: VERIFICATION_STATUS.VERIFIED, sourceTitle: "TodoFP", sourceUrl: c.sourceUrl }),
    makeClaim({ key: "visa", labelAr: "أهلية إقامة الدراسة", value: c.arraigoCompatible, status: VERIFICATION_STATUS.PARTIALLY_VERIFIED, sourceTitle: "BOE RD 1155/2024", sourceUrl: "https://www.boe.es/eli/es/rd/2024/11/19/1155", notes: "مشروطة بحضور >= 50% وبإدراج المركز في RCD." }),
  ];
});
