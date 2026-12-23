import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Globe,
  Award,
  Briefcase,
  ArrowUpRight,
  Lightbulb,
  Wrench,
  School,
  BadgeCheck,
  TrendingUp,
  Check,
} from "lucide-react";
import SEO from "../components/SEO";
import ServiceHero from "../components/services/ServiceHero";
import ServiceStatsBar from "../components/services/ServiceStatsBar";
import {
  ServiceDossierShell,
  EditorialHeading,
  SnapshotLedger,
  OpenBenefitsList,
  CalmNotice,
  DossierStepsList,
  ServiceMobileCta,
  HairlineFaq,
  GuidesShelf,
  CheckBullet,
} from "../components/services/ServiceDossier";
import { getWhatsAppUrl } from "@/config/constants";

function FormacionProfesional() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("formacionProfesional", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=fp`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "ما هو التكوين المهني؟" : "What is FP?" },
      { id: "our-services", label: isRTL ? "خدماتنا والجدول الزمني" : "Services & timeline" },
      { id: "facts", label: isRTL ? "الأرقام والمعايير" : "Key terms" },
      { id: "specialties", label: isRTL ? "التخصصات المطلوبة" : "Top specialties" },
      { id: "public-vs-private", label: isRTL ? "الحكومي مقابل الخاص" : "Public vs Private" },
      { id: "guides", label: isRTL ? "أدلة FP" : "FP guides" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Metrics Bar
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "عامان دراسيان" : "2 Years" },
      { value: isRTL ? "رسوم رمزية" : "Low Tuition" },
      { value: isRTL ? "٣٠ ساعة" : "30h Weekly" },
      { value: isRTL ? "تدريب عملي" : "400h Internship" },
    ],
    [isRTL]
  );

  // Core Pillars / FP Benefits (open-canvas hairline list)
  const pillars = useMemo(
    () => [
      {
        icon: Award,
        title: isRTL ? "شهادة فنية أوروبية رسمية" : "Official European Technical Degree",
        desc: isRTL ? (
          <>
            تمنحك برامج <bdi dir="ltr">FP</bdi> شهادة رسمية صادرة ومعتمدة من وزارة التعليم الإسبانية (
            <bdi dir="ltr">Título de Técnico</bdi> أو <bdi dir="ltr">Técnico Superior</bdi>) معترف بها
            عبر كافة دول الاتحاد الأوروبي وسوق العمل العالمي.
          </>
        ) : (
          "Official state diplomas accredited by Spain's Ministry of Education, recognized throughout the EU and global technical labor markets."
        ),
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل المباشر ٣٠ ساعة" : "Direct 30h/Week Work Permission",
        desc: isRTL ? (
          <>
            تمنحك بطاقة إقامة الطالب (<bdi dir="ltr">TIE</bdi>) لحاملي برامج التكوين المهني ترخيصاً
            تلقائياً لممارسة العمل القانوني بما يصل إلى <span className="tabular-nums">30</span> ساعة
            أسبوعياً بعقد عمل متزامن مع دراستك.
          </>
        ) : (
          "Your student residence card (TIE) includes automatic legal authorization to work up to 30 hours per week under official employment contracts."
        ),
      },
      {
        icon: Wrench,
        title: isRTL ? "تدريب عملي إلزامي FCT في شركات إسبانية" : "Mandatory Company Training (FCT)",
        desc: isRTL ? (
          <>
            يشتمل كل برنامج <bdi dir="ltr">FP</bdi> على ما بين{" "}
            <span className="tabular-nums">350</span> إلى <span className="tabular-nums">400</span>{" "}
            ساعة تدريب ميداني إلزامي في شركات رائدة في إسبانيا، مما يمنحك خبرة أوروبية حقيقية وفرصة
            مباشرة للحصول على عقد عمل رسمي.
          </>
        ) : (
          "Every curriculum integrates 350-400 mandatory hours at Spanish companies, providing verified real-world European work experience and direct hiring channels."
        ),
      },
      {
        icon: TrendingUp,
        title: isRTL ? "التحويل المباشر لإقامة عمل بعد التخرج" : "Direct Work Permit Modification",
        desc: isRTL
          ? "بموجب إصلاحات قانون الهجرة الإسباني، يمكنك تعديل إقامة الطالب فور التخرج والحصول على عقد عمل إلى إقامة وعمل نظامية دون الحاجة للانتظار ٣ سنوات السابقة."
          : "Under Spain's latest immigration reforms, graduates can modify directly to full employment residency (Cuenta Ajena) upon securing a contract, with zero waiting years.",
      },
      {
        icon: School,
        title: isRTL ? "بوابة مباشرة للجامعة بدون Selectividad" : "Direct University Path Without Selectividad",
        desc: isRTL ? (
          <>
            خريجو <bdi dir="ltr">Grado Superior</bdi> مؤهلون للالتحاق المباشر بالجامعات الإسبانية
            لدراسة البكالوريوس بدون خوض اختبارات القبول المعقدة (
            <bdi dir="ltr">Selectividad</bdi>)، مع معادلة ساعات دراسية معتمدة.
          </>
        ) : (
          "Grado Superior graduates enter Spanish university Bachelor degrees directly without taking entrance examinations (Selectividad), transferring credit hours."
        ),
      },
      {
        icon: Globe,
        title: isRTL ? "حرية التنقل عبر ٢٩ دولة شنغن" : "Schengen Area Free Mobility",
        desc: isRTL
          ? "تتيح لك بطاقة الإقامة الدراسية الإسبانية السفر والتنقل بحرية تامة دون تأشيرة عبر ٢٩ دولة في منطقة الشنغن طوال فترة دراستك وتدريبك المهني."
          : "Enjoy full visa-free travel throughout 29 European Schengen member states for the entire validity of your Spanish academic stay.",
      },
    ],
    [isRTL]
  );

  // 3 Sequential CrossWorld Services
  const serviceSteps = useMemo(
    () => [
      {
        title: isRTL ? "معادلة الشهادة (Homologación)" : "Diploma Homologation",
        desc: isRTL
          ? "معادلة شهادة الثانوية العامة أو الفنية لدى وزارة التعليم الإسبانية، مراجعة تصديقات الأبوستيل، الترجمة المحلفة الرسمية، واستخراج وثيقة (Volante Condicional) التي تتيح لك التسجيل الفوري — إلزامية للتسجيل والحصول على المقعد."
          : "Official diploma recognition via Spain's Ministry of Education, Hague Apostille audit, certified sworn Spanish translation, and fast-track Volante issuance — essential for official registration.",
      },
      {
        title: isRTL ? "القبول الدراسي (Admisión)" : "Academic Admission",
        desc: isRTL
          ? "مساعدتك في اختيار تخصص Grado Superior الأكثر طلباً، التقديم عبر المنصات الإقليمية للمراكز الحكومية، أو تأمين القبول الفوري في المعاهد الخاصة المعتمدة رسمياً، واستخراج خطاب القبول (Carta de Admisión) المعتمد للسفارة."
          : "Selecting high-demand vocational programs, submitting files through regional public admission portals, or securing guaranteed placement at certified private institutes with a visa-ready acceptance letter.",
      },
      {
        title: isRTL ? "التأشيرة وإقامة الطالب" : "Student Visa & Residency",
        desc: isRTL
          ? "تجهيز ملف التأشيرة كاملاً للسفارة الإسبانية في بلدك (الملاءة المالية IPREM، التأمين الطبي الإسباني Sin Copago، الفحص الطبي والسوابق)، أو التقديم الإلكتروني المباشر من داخل إسبانيا خلال أول 60 يوماً."
          : "Full visa file compilation for the Spanish Embassy (financial solvency IPREM, compliant health insurance Sin Copago, background clearances), or direct in-Spain 60-day filing.",
      },
    ],
    [isRTL]
  );

  // Quick Facts Ledger (6 balanced 3x2 items; remaining 2 rendered cleanly below)
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "المدة الإجمالية للبرنامج" : "Total Program Duration",
        value: isRTL ? "سنتان أكاديميتان" : "2 Academic Years",
        note: isRTL ? "2,000 ساعة دراسية إجمالية" : "2,000 total hours",
      },
      {
        label: isRTL ? "تكلفة FP الحكومي" : "Public FP Tuition",
        value: isRTL ? "رسوم رمزية" : "Nominal fees",
        note: isRTL ? "رسوم تسجيل رمزية ومنخفضة" : "Low registration fees",
      },
      {
        label: isRTL ? "تكلفة FP الخاص المعتمد" : "Private Authorized FP Tuition",
        value: isRTL ? "رسوم معقولة" : "Moderate tuition",
        note: isRTL
          ? "تختلف حسب التخصص والمركز مع خطط سداد ميسرة"
          : "Varies by program & center (flexible plans)",
      },
      {
        label: isRTL ? "ساعات العمل القانونية المسموحة" : "Permitted Work Hours",
        value: isRTL ? "حتى 30 ساعة" : "Up to 30h/week",
        note: isRTL ? "أسبوعياً بتصريح تلقائي" : "Automatic work rights",
      },
      {
        label: isRTL ? "ساعات التدريب العملي (FCT)" : "Internship Hours (FCT)",
        value: isRTL ? "400 ساعة" : "400 hours",
        note: isRTL
          ? "إلزامية داخل شركات إسبانية"
          : "Mandatory at Spanish companies",
      },
      {
        label: isRTL ? "معادلة الشهادة" : "Diploma Homologation",
        value: isRTL ? "إلزامية للثانوية" : "Mandatory",
        note: isRTL ? (
          <>
            عبر وزارة التعليم (<bdi dir="ltr">Homologación</bdi>)
          </>
        ) : (
          "Via Ministry of Education"
        ),
      },
    ],
    [isRTL]
  );

  // In-Demand FP Specialties (all 6 groups preserved)
  const specialties = useMemo(
    () => [
      {
        key: "it",
        category: isRTL ? "تكنولوجيا المعلومات والبرمجيات" : "IT & Software Development",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "تطوير تطبيقات الويب", es: "DAW - Desarrollo de Aplicaciones Web" },
              { ar: "تطوير التطبيقات متعددة المنصات", es: "DAM - Desarrollo de Aplicaciones Multiplataforma" },
              { ar: "إدارة نظم الشبكات الحاسوبية", es: "ASIR" },
            ]
          : [
              { text: "Web Application Development (DAW)" },
              { text: "Multi-Platform Application Development (DAM)" },
              { text: "Network Systems Administration (ASIR)" },
            ],
        rate: isRTL ? "نسبة التوظيف: 92%" : "Employment Rate: 92%",
        highlight: true,
      },
      {
        key: "health",
        category: isRTL ? "الرعاية الصحية والتحاليل الطبية" : "Healthcare & Clinical Sciences",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "المختبرات والتشخيص السريري", es: "Laboratorio Clínico y Biomédico" },
              { ar: "التصوير التشخيصي والطب النووي", es: "Imagen para el Diagnóstico" },
              { ar: "النظافة الصحية للفم والأسنان", es: "Higiene Bucodental" },
            ]
          : [
              { text: "Clinical & Biomedical Laboratory (Grado Superior)" },
              { text: "Diagnostic Imaging & Nuclear Medicine (Grado Superior)" },
              { text: "Dental Hygiene & Oral Health (Grado Superior)" },
            ],
        rate: isRTL ? "نسبة التوظيف: 90%" : "Employment Rate: 90%",
        highlight: false,
      },
      {
        key: "business",
        category: isRTL ? "إدارة الأعمال والمالية" : "Business & Finance",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "الإدارة والمالية", es: "Administración y Finanzas" },
              { ar: "المساعدة في إدارة الأعمال", es: "Asistencia a la Dirección" },
            ]
          : [
              { text: "Administration & Corporate Finance" },
              { text: "Executive Management Assistance" },
            ],
        rate: isRTL ? "نسبة التوظيف: 85%" : "Employment Rate: 85%",
        highlight: false,
      },
      {
        key: "trade",
        category: isRTL ? "التجارة الدولية واللوجستيك" : "International Trade & Logistics",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "التجارة الدولية", es: "Comercio Internacional" },
              { ar: "النقل واللوجستيك وسلاسل الإمداد", es: "Transporte y Logística" },
            ]
          : [
              { text: "International Trade & Global Logistics" },
              { text: "Freight Forwarding & Supply Chain Management" },
            ],
        rate: isRTL ? "نسبة التوظيف: 88%" : "Employment Rate: 88%",
        highlight: false,
      },
      {
        key: "energy",
        category: isRTL ? "الطاقات المتجددة والأنظمة الكهرتقنية" : "Renewable Energy & Electrotechnics",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "الطاقة المتجددة وكفاءة الطاقة", es: "Energías Renovables" },
              { ar: "الأنظمة الكهرتقنية والآلية", es: "Sistemas Electrotécnicos y Automatizados" },
              { ar: "صيانة المنشآت الحرارية والتحكم", es: "Mantenimiento de Instalaciones Térmicas" },
            ]
          : [
              { text: "Renewable Energy & Energy Efficiency (Grado Superior)" },
              { text: "Electrotechnical & Automated Systems (Grado Superior)" },
              { text: "Thermal Systems Maintenance & Automation (Grado Superior)" },
            ],
        rate: isRTL ? "نسبة التوظيف: 87%" : "Employment Rate: 87%",
        highlight: false,
      },
      {
        key: "tourism",
        category: isRTL ? "إدارة السياحة والضيافة الدولية" : "International Tourism & Hospitality",
        grade: "Grado Superior",
        programs: isRTL
          ? [
              { ar: "إدارة الفنادق والإيواء السياحي", es: "Gestión de Alojamientos Turísticos" },
              { ar: "وكالات السفر وإدارة الفعاليات والمؤتمرات", es: "Agencias de Viajes y Gestión de Eventos" },
              { ar: "الإرشاد والتوجيه السياحي", es: "Guía, Información y Asistencias Turísticas" },
            ]
          : [
              { text: "Hotel & Accommodation Management (Grado Superior)" },
              { text: "Travel Agencies & Events Management (Grado Superior)" },
              { text: "Tourism Guidance & Assistance (Grado Superior)" },
            ],
        rate: isRTL ? "نسبة التوظيف: 84%" : "Employment Rate: 84%",
        highlight: false,
      },
    ],
    [isRTL]
  );

  // Public vs Private FP Comparison Rows
  const comparisonRows = useMemo(
    () => [
      {
        key: "diploma",
        aspect: isRTL ? "الشهادة والاعتماد" : "Diploma Status",
        publicVal: isRTL ? "شهادة رسمية صادرة من الوزارة" : "Official Ministry Degree",
        privateVal: isRTL ? "نفس الشهادة الرسمية تماماً" : "Identical Official Degree",
      },
      {
        key: "fees",
        aspect: isRTL ? "التكلفة والرسوم الدراسية" : "Tuition & Fees",
        publicVal: isRTL ? "رسوم تسجيل رمزية ومنخفضة" : "Nominal / low registration fees",
        privateVal: isRTL
          ? "رسوم دراسية تختلف باختلاف التخصص والمركز (مع خطط سداد ميسرة)"
          : "Tuition varies by specialty & center (flexible installments)",
      },
      {
        key: "seat",
        aspect: isRTL ? "ضمان القبول والمقاعد" : "Seat Guarantee",
        publicVal: isRTL ? "مفاضلة ومقاعد محدودة جداً" : "Competitive quota system",
        privateVal: isRTL ? "قبول مؤكد ومقعد محجوز فورياً" : "Guaranteed seat placement",
      },
      {
        key: "timing",
        aspect: isRTL ? "مواعيد التقديم" : "Application Timing",
        publicVal: isRTL ? "فترة محددة وصارمة (يونيو-يوليو)" : "Strict window (June-July)",
        privateVal: isRTL ? "مرونة على مدار العام" : "Flexible throughout the year",
      },
      {
        key: "format",
        aspect: isRTL ? "أنماط الدراسة المتاحة" : "Study Formats",
        publicVal: isRTL ? "حضوري إلزامي بدوام كامل" : "Mandatory on-campus",
        privateVal: isRTL
          ? "حضوري أو مدمج أو عن بُعد (Online)"
          : "On-campus, hybrid or online",
      },
      {
        key: "visa",
        aspect: isRTL ? "سرعة إنجاز خطاب التأشيرة" : "Visa Letter Speed",
        publicVal: isRTL ? "يتأخر حتى نهاية يوليو/سبتمبر" : "Late (end of July/September)",
        privateVal: isRTL ? "فوري وسريع لتقديم السفارة" : "Fast & early for consulate",
      },
    ],
    [isRTL]
  );

  // In-depth Guides (all 5 preserved; shadowed duplicate desc key removed)
  const guides = useMemo(
    () => [
      {
        slug: "formacion-profesional-publica-espana-guia-completa-2026",
        tag: isRTL ? "FP الحكومي" : "Public FP",
        title: isRTL
          ? "دليل التكوين المهني الحكومي في إسبانيا 2026: التخصصات، التسجيل، والتكاليف للطلاب الأجانب"
          : "Public Vocational Training in Spain 2026: Degrees, Admissions & Costs",
        desc: isRTL
          ? "شروط التسجيل المجاني، المستويات الثلاثة، نسب التوظيف SEPE، ومواعيد التقديم الإقليمية."
          : "Free public enrollment rules, SEPE job metrics, and regional admission calendars.",
      },
      {
        slug: "formacion-profesional-privada-espana-centros-autorizados-costes",
        tag: isRTL ? "FP الخاص المعتمد" : "Private FP",
        title: isRTL
          ? "التكوين المهني الخاص في إسبانيا: المراكز المعتمدة، التكاليف، وكيف تختار البرنامج المناسب"
          : "Private Vocational Training in Spain: Certified Centers, Costs & Selection",
        desc: isRTL
          ? "الفرق بين المراكز المعتمدة وغير المعتمدة، متوسط الرسوم في مدريد وبرشلونة، وضمان القبول."
          : "Official center verification (Código de Centro), tuition rates, and guaranteed seats.",
      },
      {
        slug: "formacion-profesional-residencia-trabajo-estudiantes-espana",
        tag: isRTL ? "الإقامة والعمل" : "Residency & Work",
        title: isRTL
          ? "من التكوين المهني إلى الإقامة والعمل في إسبانيا للطلاب الدوليين: حق العمل 30 ساعة والتحويل المباشر بعد التخرج"
          : "From Vocational Training to Residency & Work in Spain for International Students",
        desc: isRTL
          ? "شروط Arraigo Socioformativo، العمل 30 ساعة، وتعديل إقامة الطالب لعقد عمل بعد التخرج."
          : "Arraigo Socioformativo rules, 30h student work permissions, and post-grad transition.",
      },
      {
        slug: "homologacion-titulos-universitarios-bachillerato-espana",
        tag: isRTL ? "معادلة الشهادات" : "Homologation",
        title: isRTL
          ? "دليل معادلة الشهادات الثانوية والجامعية في إسبانيا: الخطوات، الأبوستيل، والمترجم المحلف"
          : "Degree Homologation Guide in Spain: High School & University Qualifications",
        desc: isRTL
          ? "خطوات استخراج وثيقة Volante Condicional للتسجيل الفوري في معاهد التكوين المهني."
          : "Provisional Volante documentation for immediate vocational enrollment.",
      },
      {
        slug: "student-work-rights-spain-30-hours-law",
        tag: isRTL ? "عمل الطلاب" : "Student Work",
        title: isRTL
          ? "حقوق عمل الطلاب في إسبانيا: كيف تعمل 30 ساعة أسبوعياً وفق التعديل الجديد؟"
          : "Student Work Rights in Spain: Working 30 Hours Weekly Under the New Law",
        desc: isRTL
          ? "التصريح التلقائي للعمل على بطاقة TIE للطلاب ومتوسط دخل الطالب في إسبانيا."
          : "Automatic work permissions on student TIE and typical student wages in Spain.",
      },
    ],
    [isRTL]
  );

  // FAQs (all 7 preserved verbatim for FAQPage schema parity)
  const faqs = useMemo(
    () => [
      {
        q: isRTL
          ? "ما الفرق الجوهري بين التكوين المهني الحكومي (Público) والخاص (Privado)؟"
          : "What is the key difference between Public and Private FP in Spain?",
        a: isRTL
          ? "كلا المسارين يمنح نفس الشهادة الرسمية المعتمدة من وزارة التعليم الإسبانية (Título Oficial). الفرق يكمن في: المعاهد الحكومية شبه مجانية وتخضع لنظام مفاضلة إقليمي ومقاعد محدودة بمواعيد تقديم صارمة (يونيو/يوليو). بينما المعاهد الخاصة المعتمدة تتقاضى رسوماً دراسية تختلف بحسب التخصص والمركز مع خطط سداد ميسرة شهرياً لكنها تضمن قبولاً سريعاً ومقاعد مؤكدة ومرونة في التقديم على مدار العام وإمكانية دراسة بعض التخصصات بنظام التعلم الهجين أو عن بُعد."
          : "Both award the exact same official state diploma issued by Spain's Ministry of Education (Título Oficial). Public institutes charge minimal fees but operate under strict regional quotas and tight application windows (June/July). Private authorized centers charge moderate tuition fees varying by specialty with monthly installment options, offering guaranteed admissions, flexible enrollment schedules, and accelerated processing.",
      },
      {
        q: isRTL
          ? "لماذا ينصح فريق CrossWorld بالبدء في الإجراءات قبل 8 أشهر من موعد الدراسة؟"
          : "Why does CrossWorld recommend starting the process 8 months before classes begin?",
        a: isRTL
          ? "لأن مسار التكوين المهني يتطلب 3 مراحل مترابطة تأخذ وقتاً زمنياً محسوباً: المرحلة الأولى هي معادلة شهادة الثانوية العامة لدى وزارة التعليم الإسبانية وتصديق الأبوستيل والترجمة المحلفة (تستغرق من 3 إلى 5 أشهر لاستخراج وثيقة Volante Condicional). المرحلة الثانية هي التقديم وحجز المقعد في المعهد واستخراج خطاب القبول الرسمي (مايو إلى يوليو). المرحلة الثالثة هي حجز موعد السفارة الإسبانية واستخراج تأشيرة الطالب (تستغرق من شهر إلى شهرين). البدء المبكر (من شهر نوفمبر في السنة السابقة للالتحاق بدفعة سبتمبر) يضمن جاهزية ملفك وتفادي إغلاق التسجيل."
          : "Because the FP pathway involves 3 sequential legal phases: 1) Secondary school diploma homologation with Hague Apostille and sworn Spanish translation (takes 3-5 months to obtain the conditional registration certificate Volante). 2) Institute admission and seat reservation (May to July). 3) Spanish Embassy visa appointment and consular processing (1-2 months). Starting early from November of the previous year (for the September intake) guarantees zero missed deadlines.",
      },
      {
        q: isRTL
          ? "هل يمكنني التسجيل في معهد FP قبل صدور القرار النهائي لمعادلة الشهادة؟"
          : "Can I enroll in an FP institute before the final homologation decision is issued?",
        a: isRTL
          ? "نعم بالتأكيد! يتيح القانون الإسباني ما يسمى بوثيقة (Volante de Inscripción Condicional). بمجرد إيداع ملف المعادلة وسداد الرسوم الرسمية (Tasa 790-079)، تمنحك وزارة التعليم وثيقة رسمية مؤقتة صالحة تتيح لك التسجيل الفوري في أي معهد FP حكومي أو خاص والتقديم بها على تأشيرة الطالب دون انتظار صدور القرار النهائي الذي قد يستغرق أشهراً طويلة."
          : "Yes! Spanish education regulations provide for the 'Volante de Inscripción Condicional'. Once your homologation file is officially registered and the official tax fee (Tasa 790-079) is paid, the Ministry issues a valid provisional credential allowing immediate enrollment in any FP center and visa application processing.",
      },
      {
        q: isRTL
          ? "هل يحق لي العمل قانونياً في إسبانيا أثناء دراسة التكوين المهني؟"
          : "Am I legally authorized to work in Spain while studying Vocational Training?",
        a: isRTL
          ? "نعم، بموجب اللائحة التنفيذية المحدثة لقانون الهجرة الإسباني، يحصل حاملو إقامة الطالب للدراسات العليا والتكوين المهني على تصريح عمل تلقائي مسجل في بطاقة الإقامة (TIE) يسمح بالعمل حتى 30 ساعة أسبوعياً، بشرط عدم تعارض مواعيد العمل مع ساعات الحضور والتدريب في المعهد."
          : "Yes! Modern Spanish immigration provisions grant students enrolled in vocational programs automatic authorization to work up to 30 hours per week under an official employment contract, provided work hours do not conflict with scheduled classes and training.",
      },
      {
        q: isRTL
          ? "كيف يتم تحويل إقامة التكوين المهني إلى إقامة وعمل دائمة بعد التخرج؟"
          : "How do I transition from an FP student permit to a full work residency upon graduation?",
        a: isRTL
          ? "تم إلغاء شرط الانتظار القديم لـ 3 سنوات بالكامل. بمجرد تخرجك بنجاح من برنامج Grado Superior وحصولك على عقد عمل رسمي (Cuenta Ajena) أو تأسيس نشاط مهني (Cuenta Propia)، يمكنك التقديم مباشرة على تعديل الإقامة (Modificación) إلى إقامة وعمل نظامية لمدة سنتين قابلة للتجديد من داخل إسبانيا دون مغادرتها."
          : "The historic 3-year stay requirement has been abolished. Once you successfully graduate and obtain a job offer or set up self-employment, you can file directly in Spain for a 2-year renewable work residency (Modificación a Residencia y Trabajo) without exiting the country.",
      },
      {
        q: isRTL
          ? "هل يمكنني التقديم على التكوين المهني وتأشيرة الطالب إذا كنت مقيماً خارج إسبانيا؟"
          : "Can I apply for FP and a student visa if I live outside Spain?",
        a: isRTL
          ? "نعم بالتأكيد، هذه هي خدمتنا الأساسية في CrossWorld للطلاب المقيمين خارج إسبانيا. نتولى مراجعة وتصديق شهادتك الثانوية، إيداع ملف المعادلة (Homologación) لدى وزارة التعليم الإسبانية واستخراج وثيقة Volante Condicional، حجز مقعدك في برنامج Grado Superior واستخراج خطاب القبول المعتمد، وتجهيز ملف التأشيرة كاملاً لتقديمه في قنصلية إسبانيا في بلدك أو التقديم الإلكتروني المباشر داخل إسبانيا خلال أول 60 يوماً من دخولك."
          : "Yes! CrossWorld specializes in assisting students residing outside Spain: verifying your diploma, obtaining the homologation Volante from the Ministry of Education, securing your Grado Superior placement, and preparing your complete visa file for the Spanish consulate or direct 60-day in-Spain submission.",
      },
      {
        q: isRTL
          ? "هل يمكن لخريج Grado Superior الالتحاق بالجامعة الإسبانية دون امتحان Selectividad؟"
          : "Can a Grado Superior graduate enter a Spanish university without the Selectividad exam?",
        a: isRTL
          ? "نعم، يتيح القانون الإسباني لخريجي Grado Superior الدخول المباشر إلى مرحلة البكالوريوس الجامعي (Grado Universitario) في التخصصات المرتبطة دون الحاجة لخوض اختبار القدرات والقبول العام (Selectividad/EvAU)، بل ويتم احتساب ومعادلة جزء كبير من الساعات الدراسية المعتمدة (ECTS) التي دُرست في المعهد لاختصار مدة البكالوريوس الجامعي."
          : "Yes! Holders of a Grado Superior diploma can access Spanish university bachelor's degrees directly within related fields without taking the general entrance examination (Selectividad/EvAU), and can frequently validate substantial ECTS credits to shorten their university degree.",
      },
    ],
    [isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL
          ? "دراسة التكوين المهني في إسبانيا (Formación Profesional)"
          : "Vocational Training in Spain (Formación Profesional)",
        serviceType: "Vocational Training, Homologation & Student Visa Services",
        provider: {
          "@type": "Organization",
          name: "CrossWorld",
          url: "https://www.crossworldspain.com",
        },
        areaServed: {
          "@type": "Country",
          name: "Spain",
        },
        description: isRTL
          ? "خدمات متكاملة لدراسة التكوين المهني الحكومي والخاص في إسبانيا: معادلة الشهادة، القبول الدراسي المعتمد، وتأشيرة الطالب مع حق العمل ٣٠ ساعة."
          : "Complete legal and educational guidance for Spanish Vocational Training (FP): diploma homologation, certified admission, and student visa with 30-hour work rights.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
    [faqs, isRTL]
  );

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: isRTL
        ? "هل تخطط لدراسة FP في إسبانيا؟"
        : "Planning to Study FP in Spain?",
      ctaDesc: isRTL
        ? "فريقنا القانوني والأكاديمي في مدريد يتولى معادلة شهادتك، تأمين قبولك المعتمد، واستخراج تأشيرتك وإقامتك مع حق العمل القانوني."
        : "Our bilingual team in Madrid handles your degree homologation, certified institute admission, and complete student visa file with work rights.",
      ctaLabel: isRTL ? "احجز استشارتك الأكاديمية" : "Book Free Consultation",
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: isRTL ? "تواصل عبر واتساب" : "Chat on WhatsApp",
      timeframeLabel: isRTL ? "ابدأ قبل 8 أشهر" : "Start 8 months early",
    }),
    [isRTL, contactUrl, whatsappUrl]
  );

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.formacionProfesional.title"
        descriptionKey="seo.formacionProfesional.description"
        canonicalPath={`/${currentLang}/formacion-profesional/`}
        image="/images/services/card-formacion-profesional.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "التكوين المهني (FP)" : "Vocational Training (FP)"}
        title={isRTL ? "التكوين المهني في إسبانيا (FP)" : "Vocational Training in Spain (FP)"}
        subtitle={
          isRTL
            ? "الالتحاق ببرامج FP المعتمدة مع تأشيرة الطالب وتصريح العمل حتى 30 ساعة أسبوعياً."
            : "Enroll in accredited Spanish FP colleges with a student visa and 30-hour work rights."
        }
        imageSrc="/images/services/hero-formacion-profesional.webp"
        imageAlt={isRTL ? "التكوين المهني في إسبانيا" : "Formación Profesional Spain Vocational Training"}
        objectPosition="66% 24%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ═══ 1. WHAT IS FORMACIÓN PROFESIONAL ═══ */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  ما هو نظام التكوين المهني (<bdi dir="ltr">Formación Profesional</bdi>) في إسبانيا؟
                </>
              ) : (
                "What is Vocational Training (Formación Profesional) in Spain?"
              )
            }
            isRTL={isRTL}
          />

          <div
            className="max-w-[66ch] text-base sm:text-[17px] text-[#334155] leading-[1.8] space-y-4"
            style={{ textWrap: "pretty" }}
          >
            <p>
              {isRTL ? (
                <>
                  التكوين المهني في إسبانيا، المعروف اختصاراً بـ (<bdi dir="ltr">FP</bdi>)، هو
                  المنظومة التعليمية الرسمية الأكثر تطوراً في النظام التعليمي الإسباني والأوروبي،
                  وتخضع لإشراف مباشر من وزارة التعليم والتكوين المهني والرياضة{" "}
                  <bdi dir="ltr">
                    (Ministerio de Educación, Formación Profesional y Deportes)
                  </bdi>{" "}
                  بموجب القانون العضوي <bdi dir="ltr">Ley Orgánica 3/2022</bdi>.
                </>
              ) : (
                "Vocational Training in Spain (Formación Profesional - FP) is the most sought-after practical education model in Spain and Europe, supervised directly by Spain's Ministry of Education under Ley Orgánica 3/2022."
              )}
            </p>
            <p>
              {isRTL ? (
                <>
                  يتميز التكوين المهني بتركيزه التطبيقي المباشر على احتياجات سوق العمل الفعلية وسرعة
                  توظيف خريجيه مقارنة بالشهادات الأكاديمية التقليدية؛ إذ يقضي الطالب{" "}
                  <span className="tabular-nums">2,000</span> ساعة دراسية تتضمن{" "}
                  <span className="tabular-nums">400</span> ساعة تدريب عملي إلزامي (
                  <bdi dir="ltr">FCT</bdi>) داخل شركات ومؤسسات إسبانية حقيقية، مما يمنحه خبرة أوروبية
                  مباشرة تؤهله للحصول على عقد عمل وإقامة قانونية.
                </>
              ) : (
                "FP stands out for its high employment rate and hands-on training built around real industry needs. Across 2,000 academic hours, students complete 400 mandatory on-the-job training hours (FCT) in Spanish companies, opening a direct route to full employment residency."
              )}
            </p>
          </div>

          {/* Grado Superior Spotlight (Borderless soft mist well) */}
          <div className="p-6 sm:p-7 bg-[#EEF4F8] rounded-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <span className="text-[#F15F22]">
                {isRTL ? (
                  <>
                    المستوى الأعلى والأكثر طلباً: <bdi dir="ltr">Grado Superior</bdi>
                  </>
                ) : (
                  "Higher Vocational Education: Grado Superior"
                )}
              </span>
              <span className="text-[#475569] tabular-nums">
                {isRTL ? "سنتان أكاديميتان (2,000 ساعة معتمدة)" : "2 Academic Years (2,000 Hours)"}
              </span>
            </div>

            <h3 className={`text-lg sm:text-xl font-bold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? (
                <>
                  ما هو نظام <bdi dir="ltr">Grado Superior</bdi> (التكوين المهني العالي) ولماذا هو خيارك الأفضل في إسبانيا؟
                </>
              ) : (
                "What is Grado Superior (Higher FP) and Why is it the Best Option in Spain?"
              )}
            </h3>

            <div className="text-xs sm:text-sm text-[#334155] leading-relaxed space-y-2.5">
              <p>
                {isRTL ? (
                  <>
                    برامج <bdi dir="ltr">Grado Superior</bdi> هي المستوى المهني والتقني المتقدم في
                    المنظومة التعليمية الإسبانية، والمخصص للطلاب الحاصلين على شهادة الثانوية العامة
                    (أو ما يعادلها دولياً عبر إجراءات المعادلة <bdi dir="ltr">Homologación</bdi>).
                    يمنح البرنامج خريجيه اللقب الفني الرسمي المعتمد أوروبياً (
                    <bdi dir="ltr">Título de Técnico Superior</bdi>).
                  </>
                ) : (
                  "Grado Superior represents the advanced vocational and technical tier in Spain's education system, designed for students holding a high school diploma (or international equivalent via Homologación). Graduates receive the official European degree (Título de Técnico Superior)."
                )}
              </p>
              <p>
                {isRTL ? (
                  <>
                    يتميز <bdi dir="ltr">Grado Superior</bdi> بتركيزه الكامل على التدريب العملي
                    والتطبيقي المباشر مع نسب توظيف تتجاوز <span className="tabular-nums">90%</span>{" "}
                    في كبرى الشركات الإسبانية، كما يمنح الخريج حق التحويل المباشر للالتحاق بالجامعات
                    الإسبانية لدراسة البكالوريوس دون الحاجة لاجتياز اختبارات القدرات (
                    <bdi dir="ltr">Selectividad</bdi>)، مع احتساب ومعادلة ساعات دراسية معتمدة من
                    دبلوم الـ <bdi dir="ltr">FP</bdi>.
                  </>
                ) : (
                  "Grado Superior focuses on direct practical industry readiness with over 90% employment rates at leading Spanish enterprises. It also provides a direct pathway into Spanish university Bachelor degrees without entrance exams (Selectividad), transferring accredited university credits."
                )}
              </p>
            </div>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 bg-white rounded-lg space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#032C48] text-xs">
                  <Check className="w-3.5 h-3.5 text-[#0E6245] shrink-0" aria-hidden="true" />
                  <span>{isRTL ? "شرط القبول" : "Admission Rule"}</span>
                </div>
                <p className="text-[#475569] text-xs leading-relaxed">
                  {isRTL ? (
                    <>
                      معادلة شهادة الثانوية العامة (<bdi dir="ltr">Homologación</bdi>)
                    </>
                  ) : (
                    "High school Bachillerato homologation"
                  )}
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#032C48] text-xs">
                  <Briefcase className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
                  <span>{isRTL ? "حق العمل المباشر" : "Legal Work Rights"}</span>
                </div>
                <p className="text-[#475569] text-xs leading-relaxed">
                  {isRTL ? (
                    <>
                      <span className="tabular-nums">30</span> ساعة أسبوعياً بتصريح تلقائي على بطاقة{" "}
                      <bdi dir="ltr">TIE</bdi>
                    </>
                  ) : (
                    "30h/week automatic permission on TIE"
                  )}
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-[#032C48] text-xs">
                  <GraduationCap className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
                  <span>{isRTL ? "العبور للجامعة" : "Direct University"}</span>
                </div>
                <p className="text-[#475569] text-xs leading-relaxed">
                  {isRTL ? (
                    <>
                      دخول البكالوريوس بدون <bdi dir="ltr">Selectividad</bdi>
                    </>
                  ) : (
                    "Bachelor entry without Selectividad exams"
                  )}
                </p>
              </div>
            </div>
          </div>

          <OpenBenefitsList items={pillars} />
        </div>

        {/* ═══ 2. CROSSWORLD SERVICES & 8-MONTH TIMELINE ═══ */}
        <div id="our-services" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "خدمات CrossWorld لدراسة التكوين المهني"
                : "CrossWorld Services for Vocational Studies"
            }
            subtitle={
              isRTL
                ? "نقدم لك باقة دعم شاملة من البداية حتى وصولك واستقرارك في إسبانيا عبر 3 مراحل رئيسية متكاملة."
                : "Our legal and academic teams in Madrid provide an end-to-end service across 3 essential pillars."
            }
            isRTL={isRTL}
          />

          <DossierStepsList steps={serviceSteps} isRTL={isRTL} />

          <CalmNotice
            id="timeline-alert"
            title={
              isRTL
                ? "توصية حاسمة: ينصح بالبدء قبل 8 شهور من موعد الدراسة:"
                : "Critical Timeline Advice: Start 8 Months Prior to Intake:"
            }
            text={
              isRTL
                ? "تبدأ الدراسة في المعاهد الإسبانية (الحكومية والخاصة) سنوياً في منتصف شهر سبتمبر. نظراً لأن إجراءات معادلة الشهادة الأجنبية وتوثيق الأوراق بالقنصليات تتطلب ما بين 3 إلى 5 أشهر لاستخراج وثيقة الـ Volante، تليها فترة المفاضلة وحجز المقاعد (مايو - يوليو)، ثم إجراءات حجز موعد واستخراج تأشيرة السفارة الإسبانية (شهر إلى شهرين)."
                : "Spanish FP programs start annually in mid-September. High school homologation and certified translations take 3-5 months to produce the registration Volante, followed by seat allocation windows (May-July) and consular visa appointments (1-2 months)."
            }
            isRTL={isRTL}
          >
            <div className="p-3 bg-white rounded-lg border border-orange-200/70 font-semibold text-xs sm:text-[13px] text-[#032C48] flex items-start gap-2">
              <BadgeCheck className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isRTL
                  ? "التوقيت المثالي للبدء: من شهر نوفمبر في السنة السابقة لضمان إنهاء ملفك مبكراً وحجز مقعدك دون أي مخاطرة بتفويت العام الدراسي."
                  : "Recommended Start Window: Starting from November of the previous year to secure guaranteed seats, complete homologation, and avoid intake delays."}
              </span>
            </div>
          </CalmNotice>
        </div>

        {/* ═══ 3. QUICK FACTS LEDGER ═══ */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "نظرة سريعة ومعايير أساسية في التكوين المهني ٢٠٢٦"
                : "Quick Facts & Core Standards (FP 2026)"
            }
            isRTL={isRTL}
          />

          <SnapshotLedger items={quickFacts} />

          {/* Remaining 2 criteria cleanly paired beneath ledger */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <CheckBullet
              title={isRTL ? "مستوى اللغة الإسبانية المطلوب" : "Spanish Language Standard"}
            >
              {isRTL ? (
                <>
                  مستوى <bdi dir="ltr">B1</bdi> إلى <bdi dir="ltr">B2</bdi> للدراسة والاندماج
                </>
              ) : (
                "B1 to B2 for classes and workplace"
              )}
            </CheckBullet>
            <CheckBullet title={isRTL ? "التأمين الصحي الإسباني" : "Spanish Health Insurance"}>
              {isRTL ? (
                <>
                  تأمين خاص شامل بدون مدفوعات مشتركة (<bdi dir="ltr">Sin Copago</bdi>)
                </>
              ) : (
                "Full private insurance with no copay"
              )}
            </CheckBullet>
          </div>
        </div>

        {/* ═══ 4. IN-DEMAND SPECIALTIES ═══ */}
        <div id="specialties" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "التخصصات الأكثر طلباً في سوق العمل الإسباني ٢٠٢٦"
                : "Highest-Demand FP Specialties in Spain 2026"
            }
            subtitle={
              isRTL ? (
                <>
                  وفقاً لتقارير مرصد الوظائف التابع لوزارة العمل الإسبانية (
                  <bdi dir="ltr">SEPE</bdi>)، تحقق التخصصات الفنية التالية أعلى معدلات توظيف فوري
                  برواتب تنافسية.
                </>
              ) : (
                "Based on official labor market data from Spain's State Public Employment Service (SEPE), the following vocational families boast the highest hiring rates."
              )
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {specialties.map((spec) => (
              <div
                key={spec.key}
                className={`p-5 sm:p-6 rounded-lg space-y-3 ${
                  spec.highlight ? "bg-[#EEF4F8]" : "bg-[#F8FAFC]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[#475569]">
                    <bdi dir="ltr">{spec.grade}</bdi>
                  </span>
                  <span className="text-[#F15F22] tabular-nums">{spec.rate}</span>
                </div>
                <h3 className={`font-bold text-base text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {spec.category}
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-[#334155] leading-relaxed">
                  {spec.programs.map((prog) => (
                    <li key={prog.es || prog.text} className="flex items-start gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#F15F22] mt-2 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="break-words flex-1 leading-snug">
                        {prog.ar ? (
                          <>
                            {prog.ar}{" "}
                            <bdi dir="ltr" className="text-[#475569]">
                              ({prog.es})
                            </bdi>
                          </>
                        ) : (
                          prog.text
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ 5. PUBLIC VS PRIVATE FP COMPARISON ═══ */}
        <div id="public-vs-private" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "مقارنة تفصيلية: التكوين المهني الحكومي مقابل الخاص"
                : "Detailed Comparison: Public vs. Private FP"
            }
            isRTL={isRTL}
          />

          <div className="rounded-lg border border-[#E2E8F0] overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#F1F5F9] text-[#475569]">
                  <th scope="col" className="py-3 px-4 sm:px-5 text-start font-semibold">
                    {isRTL ? "وجه المقارنة" : "Feature"}
                  </th>
                  <th scope="col" className="py-3 px-4 text-center font-semibold">
                    {isRTL ? (
                      <>
                        <bdi dir="ltr">FP</bdi> الحكومي (<bdi dir="ltr">Público</bdi>)
                      </>
                    ) : (
                      "Public FP"
                    )}
                  </th>
                  <th scope="col" className="py-3 px-4 sm:px-5 text-center font-semibold">
                    {isRTL ? (
                      <>
                        <bdi dir="ltr">FP</bdi> الخاص المعتمد (<bdi dir="ltr">Privado</bdi>)
                      </>
                    ) : (
                      "Private FP"
                    )}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {comparisonRows.map((row) => (
                  <tr key={row.key} className="bg-white">
                    <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#032C48]">
                      {row.aspect}
                    </td>
                    <td className="py-3.5 px-4 text-center text-[#334155]">
                      {row.publicVal}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-center text-[#334155]">
                      {row.privateVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-3 p-4 sm:p-5 rounded-lg bg-[#FFF8F0] border border-orange-200/80 text-xs sm:text-[13px] text-[#334155]">
            <Lightbulb className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              {isRTL ? (
                <>
                  تحذير هام لطلابنا: يحرص فريق <bdi dir="ltr">CrossWorld</bdi> على تسجيلك حصرياً في
                  المراكز الخاصة المعتمدة رسمياً (<bdi dir="ltr">Centros Autorizados Homologados</bdi>)
                  المسجلة في سجل وزارة التعليم برقم مركز رسمي (<bdi dir="ltr">Código de Centro</bdi>)،
                  وتجنب الأكاديميات التجارية غير المعتمدة التي تمنح شهادات حضور غير مؤهلة للإقامة أو
                  التوظيف.
                </>
              ) : (
                "Important Warning: CrossWorld enrolls candidates exclusively in certified private centers holding an official Ministry Center Code (Código de Centro), safeguarding you against non-accredited academies."
              )}
            </p>
          </div>

          <ServiceMobileCta
            title={
              isRTL
                ? "هل تخطط لدراسة FP في إسبانيا؟"
                : "Planning to Study FP in Spain?"
            }
            desc={
              isRTL
                ? "نتولى المعادلة والقبول المعتمد وتجهيز ملف تأشيرة الطالب."
                : "We handle homologation, certified admission, and your student visa file."
            }
            ctaLabel={isRTL ? "احجز استشارة" : "Book consultation"}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={isRTL ? "واتساب" : "WhatsApp"}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 6. RELATED GUIDES ═══ */}
        <div id="guides" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <EditorialHeading
              title={
                isRTL
                  ? "أدلة وإرشادات التكوين المهني في إسبانيا"
                  : "Practical FP In-Depth Guides"
              }
              isRTL={isRTL}
            />
            <Link
              to={`/${currentLang}/articles/`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors shrink-0"
            >
              <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <GuidesShelf isRTL={isRTL} currentLang={currentLang} guides={guides} />
        </div>

        {/* ═══ 7. FAQ ═══ */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "الأسئلة الشائعة حول دراسة التكوين المهني في إسبانيا"
                : "Frequently Asked Questions About Spanish FP"
            }
            isRTL={isRTL}
          />

          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(FormacionProfesional);
