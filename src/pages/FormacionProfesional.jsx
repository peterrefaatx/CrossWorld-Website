import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Globe,
  Award,
  AlertTriangle,
  FileCheck2,
  Calendar,
  DollarSign,
  Clock,
  Briefcase,
  ChevronDown,
  CheckCircle2,
  MessageCircle,
  Mail,
  MapPin,
  HelpCircle,
  ArrowUpRight,
  Lightbulb,
  Wrench,
  Sparkles,
  Building2,
  School,
  Hourglass,
  BadgeCheck,
  TrendingUp,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Sidebar matching brand architectural design
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.formacionProfesional ||
      "مرحباً، أود الاستفسار عن دراسة التكوين المهني في إسبانيا وخدمات القبول والمعادلة والتأشيرة"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: isRTL ? "ما هو التكوين المهني (FP)؟" : "What is Vocational Training (FP)?" },
    { id: "our-services", label: isRTL ? "خدمات CrossWorld (معادلة، قبول، تأشيرة)" : "CrossWorld Services (Homologation, Admission, Visa)" },
    { id: "timeline-alert", label: isRTL ? "الجدول الزمني (البدء قبل 8 أشهر)" : "Recommended 8-Month Timeline" },
    { id: "facts", label: isRTL ? "نظرة سريعة ومعايير ٢٠٢٦" : "Quick Facts & 2026 Standards" },
    { id: "specialties", label: isRTL ? "التخصصات الأكثر طلباً للتوظيف" : "High-Demand Job Specialties" },
    { id: "public-vs-private", label: isRTL ? "مقارنة FP الحكومي مقابل الخاص" : "Public vs Private FP Comparison" },
    { id: "guides", label: isRTL ? "أدلة ومقالات التكوين المهني" : "FP In-Depth Guides" },
    { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions" },
  ];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* Primary Action Card */}
      <div className="bg-[#032C48] text-white p-7 rounded-2xl border-0 shadow-xl relative overflow-hidden">
        {/* Subtle Stencil Watermark */}
        <div
          className="absolute -bottom-10 -right-10 rtl:-left-10 rtl:right-auto w-40 h-40 opacity-10 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/images/logostencil.svg"
            alt=""
            className="w-full h-full object-contain"
          />
        </div>

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-[#F15F22] text-white tracking-wide mb-4">
            {isRTL ? "تقييم أكاديمي وقانوني شامل" : "Free Academic & Legal Evaluation"}
          </span>

          <h3 className="text-xl font-bold text-white mb-2 leading-snug">
            {isRTL ? "هل تخطط لدراسة FP في إسبانيا؟" : "Planning to Study FP in Spain?"}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {isRTL
              ? "فريقنا القانوني والأكاديمي في مدريد يتولى معادلة شهادتك، تأمين قبولك المعتمد، واستخراج تأشيرتك وإقامتك مع حق العمل القانوني."
              : "Our bilingual team in Madrid handles your degree homologation, certified institute admission, and complete student visa file with work rights."}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=fp`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span>{isRTL ? "احجز استشارتك الأكاديمية" : "Book Free Consultation"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>{isRTL ? "تواصل عبر واتساب" : "Chat on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className="text-sm font-bold text-[#032C48] mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <span>{isRTL ? "محتويات الدليل" : "Guide Contents"}</span>
          <span className="w-2 h-2 rounded-full bg-[#F15F22]" />
        </h4>
        <ul className="space-y-2">
          {tocItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-[13px] text-[#032C48]/75 hover:text-[#F15F22] hover:bg-[#EEF4F8] transition-colors rounded-xl font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#032C48]/30 shrink-0" />
                <span className="truncate">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Madrid Headquarters Contacts */}
      <div className="bg-[#F8FAFC] p-6 rounded-2xl border border-slate-200/80 shadow-xs text-xs space-y-3.5">
        <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-3 border-b border-slate-200/60">
          <MapPin className="w-4 h-4 text-[#F15F22]" />
          <span>{isRTL ? "مكتب مدريد الرسمي" : "Madrid Headquarters"}</span>
        </div>
        <p className="text-[#032C48]/75 leading-relaxed">
          {CONTACT.address}
        </p>
        <div className="flex items-center gap-2 text-[#032C48]/80">
          <Clock className="w-3.5 h-3.5 text-[#F15F22]" />
          <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
        </div>
        <div className="flex items-center gap-2 text-[#032C48]/80">
          <Mail className="w-3.5 h-3.5 text-[#F15F22]" />
          <a href={`mailto:${CONTACT.email}`} className="hover:text-[#F15F22] transition-colors">
            {CONTACT.email}
          </a>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

function FormacionProfesional() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.formacionProfesional ||
      "مرحباً، أود الاستفسار عن دراسة التكوين المهني في إسبانيا وخدمات القبول والمعادلة والتأشيرة"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  // 4 Key Metrics Bar
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "سنتان (٢٠٠٠ ساعة)" : "2 Years (2000h)",
        label: isRTL ? "برامج Grado Superior" : "Grado Superior Programs",
      },
      {
        value: isRTL ? "رسوم رمزية" : "Nominal Fees",
        label: isRTL ? "في المعاهد الحكومية" : "Public FP Institutes",
      },
      {
        value: isRTL ? "٣٠ ساعة / أسبوع" : "30h / Week",
        label: isRTL ? "حق العمل القانوني" : "Legal Work Rights",
      },
      {
        value: isRTL ? "٤٠٠ ساعة تدريب" : "400h Practical FCT",
        label: isRTL ? "تدريب عملي إلزامي FCT" : "Mandatory Company Training",
      },
    ],
    [isRTL]
  );

  // Core Pillars / FP Benefits Bento Cards
  const pillars = useMemo(
    () => [
      {
        icon: Award,
        title: isRTL ? "شهادة فنية أوروبية رسمية" : "Official European Technical Degree",
        desc: isRTL
          ? "تمنحك برامج FP شهادة رسمية صادرة ومعتمدة من وزارة التعليم الإسبانية (Título de Técnico أو Técnico Superior) معترف بها عبر كافة دول الاتحاد الأوروبي وسوق العمل العالمي."
          : "Official state diplomas accredited by Spain's Ministry of Education, recognized throughout the EU and global technical labor markets.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل المباشر ٣٠ ساعة" : "Direct 30h/Week Work Permission",
        desc: isRTL
          ? "تمنحك بطاقة إقامة الطالب (TIE) لحاملي برامج التكوين المهني ترخيصاً تلقائياً لممارسة العمل القانوني بما يصل إلى ٣٠ ساعة أسبوعياً بعقد عمل متزامن مع دراستك."
          : "Your student residence card (TIE) includes automatic legal authorization to work up to 30 hours per week under official employment contracts.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Wrench,
        title: isRTL ? "تدريب عملي إلزامي FCT في شركات إسبانية" : "Mandatory Company Training (FCT)",
        desc: isRTL
          ? "يشتمل كل برنامج FP على ما بين ٣٥٠ إلى ٤٠٠ ساعة تدريب ميداني إلزامي في شركات رائدة في إسبانيا، مما يمنحك خبرة أوروبية حقيقية وفرصة مباشرة للحصول على عقد عمل رسمي."
          : "Every curriculum integrates 350-400 mandatory hours at Spanish companies, providing verified real-world European work experience and direct hiring channels.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: TrendingUp,
        title: isRTL ? "التحويل المباشر لإقامة عمل بعد التخرج" : "Direct Work Permit Modification",
        desc: isRTL
          ? "بموجب إصلاحات قانون الهجرة الإسباني، يمكنك تعديل إقامة الطالب فور التخرج والحصول على عقد عمل إلى إقامة وعمل نظامية دون الحاجة للانتظار ٣ سنوات السابقة."
          : "Under Spain's latest immigration reforms, graduates can modify directly to full employment residency (Cuenta Ajena) upon securing a contract, with zero waiting years.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: School,
        title: isRTL ? "بوابة مباشرة للجامعة بدون Selectividad" : "Direct University Path Without Selectividad",
        desc: isRTL
          ? "خريجو Grado Superior مؤهلون للالتحاق المباشر بالجامعات الإسبانية لدراسة البكالوريوس بدون خوض اختبارات القبول المعقدة (Selectividad)، مع معادلة ساعات دراسية معتمدة."
          : "Grado Superior graduates enter Spanish university Bachelor degrees directly without taking entrance examinations (Selectividad), transferring credit hours.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية التنقل عبر ٢٩ دولة شنغن" : "Schengen Area Free Mobility",
        desc: isRTL
          ? "تتيح لك بطاقة الإقامة الدراسية الإسبانية السفر والتنقل بحرية تامة دون تأشيرة عبر ٢٩ دولة في منطقة الشنغن طوال فترة دراستك وتدريبك المهني."
          : "Enjoy full visa-free travel throughout 29 European Schengen member states for the entire validity of your Spanish academic stay.",
        bg: "bg-[#EAEFF5]",
      },
    ],
    [isRTL]
  );

  // Quick Facts Grid
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "المدة الإجمالية للبرنامج" : "Total Program Duration",
        value: isRTL ? "سنتان أكاديميتان (٢٠٠٠ ساعة إجمالية)" : "2 Academic Years (2000 total hours)",
        icon: Calendar,
      },
      {
        label: isRTL ? "تكلفة FP الحكومي" : "Public FP Tuition",
        value: isRTL ? "رسوم تسجيل رمزية ومنخفضة" : "Nominal / low registration fees",
        icon: DollarSign,
      },
      {
        label: isRTL ? "تكلفة FP الخاص المعتمد" : "Private Authorized FP Tuition",
        value: isRTL ? "رسوم دراسية معقولة تختلف حسب التخصص والمركز (مع خطط سداد ميسرة)" : "Moderate tuition fees varying by program & center (flexible plans)",
        icon: Building2,
      },
      {
        label: isRTL ? "ساعات العمل القانونية المسموحة" : "Permitted Work Hours",
        value: isRTL ? "حتى ٣٠ ساعة أسبوعياً بتصريح تلقائي" : "Up to 30h/week automatic work rights",
        icon: Briefcase,
      },
      {
        label: isRTL ? "ساعات التدريب العملي FCT" : "Internship Hours (FCT)",
        value: isRTL ? "٤٠٠ ساعة إلزامية داخل شركات إسبانية" : "400 mandatory hours at Spanish companies",
        icon: Wrench,
      },
      {
        label: isRTL ? "معادلة الشهادة (Homologación)" : "Diploma Homologation",
        value: isRTL ? "إلزامية للثانوية العامة عبر وزارة التعليم" : "Mandatory via Ministry of Education",
        icon: BookOpen,
      },
      {
        label: isRTL ? "مستوى اللغة الإسبانية المطلوب" : "Spanish Language Standard",
        value: isRTL ? "مستوى B1 إلى B2 للدراسة والاندماج" : "B1 to B2 for classes and workplace",
        icon: Globe,
      },
      {
        label: isRTL ? "التأمين الصحي الإسباني" : "Spanish Health Insurance",
        value: isRTL ? "تأمين خاص شامل بدون مدفوعات مشتركة (Sin Copago)" : "Full private insurance with no copay",
        icon: ShieldCheck,
      },
    ],
    [isRTL]
  );

  // In-Demand FP Specialties
  const specialties = useMemo(
    () => [
      {
        category: isRTL ? "تكنولوجيا المعلومات والبرمجيات" : "IT & Software Development",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "تطوير تطبيقات الويب (DAW - Desarrollo de Aplicaciones Web)",
              "تطوير التطبيقات متعددة المنصات (DAM - Desarrollo de Aplicaciones Multiplataforma)",
              "إدارة نظم الشبكات الحاسوبية (ASIR)",
            ]
          : [
              "Web Application Development (DAW)",
              "Multi-Platform Application Development (DAM)",
              "Network Systems Administration (ASIR)",
            ],
        rate: isRTL ? "نسبة التوظيف: ٩٢٪" : "Employment Rate: 92%",
        highlight: true,
      },
      {
        category: isRTL ? "الرعاية الصحية والتحاليل الطبية" : "Healthcare & Clinical Sciences",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "المختبرات والتشخيص السريري (Laboratorio Clínico y Biomédico)",
              "التصوير التشخيصي والطب النووي (Imagen para el Diagnóstico)",
              "النظافة الصحية للفم والأسنان (Higiene Bucodental)",
            ]
          : [
              "Clinical & Biomedical Laboratory (Grado Superior)",
              "Diagnostic Imaging & Nuclear Medicine (Grado Superior)",
              "Dental Hygiene & Oral Health (Grado Superior)",
            ],
        rate: isRTL ? "نسبة التوظيف: ٩٠٪" : "Employment Rate: 90%",
        highlight: false,
      },
      {
        category: isRTL ? "إدارة الأعمال والمالية" : "Business & Finance",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "الإدارة والمالية (Administración y Finanzas)",
              "المساعدة في إدارة الأعمال (Asistencia a la Dirección)",
            ]
          : [
              "Administration & Corporate Finance",
              "Executive Management Assistance",
            ],
        rate: isRTL ? "نسبة التوظيف: ٨٥٪" : "Employment Rate: 85%",
        highlight: false,
      },
      {
        category: isRTL ? "التجارة الدولية واللوجستيك" : "International Trade & Logistics",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "التجارة الدولية (Comercio Internacional)",
              "النقل واللوجستيك وسلاسل الإمداد (Transporte y Logística)",
            ]
          : [
              "International Trade & Global Logistics",
              "Freight Forwarding & Supply Chain Management",
            ],
        rate: isRTL ? "نسبة التوظيف: ٨٨٪" : "Employment Rate: 88%",
        highlight: false,
      },
      {
        category: isRTL ? "الطاقات المتجددة والأنظمة الكهرتقنية" : "Renewable Energy & Electrotechnics",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "الطاقة المتجددة وكفاءة الطاقة (Energías Renovables)",
              "الأنظمة الكهرتقنية والآلية (Sistemas Electrotécnicos y Automatizados)",
              "صيانة المنشآت الحرارية والتحكم (Mantenimiento de Instalaciones Térmicas)",
            ]
          : [
              "Renewable Energy & Energy Efficiency (Grado Superior)",
              "Electrotechnical & Automated Systems (Grado Superior)",
              "Thermal Systems Maintenance & Automation (Grado Superior)",
            ],
        rate: isRTL ? "نسبة التوظيف: ٨٧٪" : "Employment Rate: 87%",
        highlight: false,
      },
      {
        category: isRTL ? "إدارة السياحة والضيافة الدولية" : "International Tourism & Hospitality",
        grade: isRTL ? "Grado Superior" : "Grado Superior",
        programs: isRTL
          ? [
              "إدارة الفنادق والإيواء السياحي (Gestión de Alojamientos Turísticos)",
              "وكالات السفر وإدارة الفعاليات والمؤتمرات (Agencias de Viajes y Gestión de Eventos)",
              "الإرشاد والتوجيه السياحي (Guía, Información y Asistencias Turísticas)",
            ]
          : [
              "Hotel & Accommodation Management (Grado Superior)",
              "Travel Agencies & Events Management (Grado Superior)",
              "Tourism Guidance & Assistance (Grado Superior)",
            ],
        rate: isRTL ? "نسبة التوظيف: ٨٤٪" : "Employment Rate: 84%",
        highlight: false,
      },
    ],
    [isRTL]
  );

  // FAQs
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
        "name": isRTL ? "دراسة التكوين المهني في إسبانيا (Formación Profesional)" : "Vocational Training in Spain (Formación Profesional)",
        "serviceType": "Vocational Training, Homologation & Student Visa Services",
        "provider": {
          "@type": "Organization",
          "name": "CrossWorld",
          "url": "https://www.crossworldspain.com",
        },
        "areaServed": {
          "@type": "Country",
          "name": "Spain",
        },
        "description": isRTL
          ? "خدمات متكاملة لدراسة التكوين المهني الحكومي والخاص في إسبانيا: معادلة الشهادة، القبول الدراسي المعتمد، وتأشيرة الطالب مع حق العمل ٣٠ ساعة."
          : "Comprehensive legal and educational guidance for Spanish Vocational Training (FP): diploma homologation, certified admission, and student visa with 30-hour work rights.",
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.a,
          },
        })),
      },
    ],
    [faqs, isRTL]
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
        image="/images/services/formacion-profesional.webp"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/formacion-profesional.webp"
            alt="Formación Profesional Spain Vocational Training"
            className="w-full h-full object-cover object-[center_45%] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/20" />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Title & Description Section (Navy Blue Background)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#032C48] text-white py-6 sm:py-7 lg:py-8 relative overflow-hidden shadow-md">
        <div
          className="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto w-24 h-24 sm:w-32 sm:h-32 opacity-10 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/images/logostencil.svg"
            alt=""
            className="w-full h-full object-contain"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="w-full text-center mx-auto space-y-2">
            <h1
              className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight  ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL
                ? "التكوين المهني (Formación Profesional)"
                : "Vocational Training (Formación Profesional - FP)"}
            </h1>
            <p className="text-sm sm:text-base text-white/85 max-w-3xl mx-auto font-medium">
              {isRTL
                ? "دليلك الكامل لدراسة FP الحكومي والخاص: تخصصات سوق العمل، شروط القبول، معادلة الشهادة، تأشيرة الطالب، وحق العمل القانوني حتى 30 ساعة أسبوعياً."
                : "Your complete roadmap to accredited public and private vocational colleges in Spain: degrees, job sectors, diploma homologation, and student work rights."}
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Key Highlights Bar (4 Columns)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#E6EFF6] text-[#032C48] py-3 sm:py-5 lg:py-6 border-t border-slate-200/80 relative z-20 shadow-2xs">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="grid grid-cols-4 gap-1 sm:gap-4 lg:gap-8 divide-x divide-slate-200/80 rtl:divide-x-reverse items-center">
            {keyStats.map((st, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center text-center px-1 sm:px-3 lg:px-6 min-w-0"
              >
                <div className="text-xs sm:text-lg lg:text-xl xl:text-[24px] font-black text-[#032C48] tracking-tight text-center truncate w-full">
                  {st.value}
                </div>
                <div className="text-[9px] sm:text-xs lg:text-sm text-[#032C48]/80 font-semibold mt-0.5 sm:mt-1 leading-tight text-center break-words">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. Main Content & Sticky Sidebar Grid
         ───────────────────────────────────────────────────────────── */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFB] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-start">
            
            {/* Main Content Column (8 cols) */}
            <div className="lg:col-span-8 space-y-12 sm:space-y-16">

              {/* ─── SECTION: What is Formación Profesional? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL
                      ? "ما هو نظام التكوين المهني (Formación Profesional) في إسبانيا؟"
                      : "What is Vocational Training (Formación Profesional) in Spain?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {isRTL
                      ? "التكوين المهني في إسبانيا، المعروف اختصاراً بـ (FP)، هو المنظومة التعليمية الرسمية الأكثر نجاحاً وتطوراً في النظام التعليمي الإسباني والأوروبي، وتخضع لإشراف مباشر من وزارة التعليم والتكوين المهني والرياضة (Ministerio de Educación, Formación Profesional y Deportes) بموجب القانون العضوي Ley Orgánica 3/2022."
                      : "Vocational Training in Spain (Formación Profesional - FP) is the most sought-after practical education model in Spain and Europe, supervised directly by Spain's Ministry of Education under Ley Orgánica 3/2022."}
                  </p>
                  <p className="text-[#032C48]/85">
                    {isRTL
                      ? "يتميز التكوين المهني بتركيزه التطبيقي المباشر على احتياجات سوق العمل الفعلية وسرعة توظيف خريجيه مقارنة بالشهادات الأكاديمية التقليدية؛ حيث يقضي الطالب 2000 ساعة دراسية تتضمن 400 ساعة تدريب عملي إلزامي (FCT) داخل شركات ومؤسسات إسبانية حقيقية، مما يمنحه خبرة أوروبية مباشرة تؤهله للحصول على عقد عمل وإقامة قانونية."
                      : "FP stands out for its high employment rate and hands-on curriculum tailored to modern industry demands. Across 2,000 academic hours, students complete 400 mandatory on-the-job training hours (FCT) in Spanish companies, opening a direct bridge to full employment residency."}
                  </p>
                </div>

                {/* Grado Superior Exclusive Spotlight (Minimal & Clean) */}
                <div className="p-6 sm:p-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200/60 uppercase tracking-wider">
                      {isRTL ? "المستوى الأعلى والأكثر طلباً: Grado Superior" : "Higher Vocational Education: Grado Superior"}
                    </span>
                    <span className="text-xs text-[#032C48]/70 font-semibold">
                      {isRTL ? "سنتان أكاديميتان (٢٠٠٠ ساعة معتمدة)" : "2 Academic Years (2000 Hours)"}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#032C48] leading-snug">
                    {isRTL
                      ? "ما هو نظام Grado Superior (التكوين المهني العالي) ولماذا هو خيارك الأفضل في إسبانيا؟"
                      : "What is Grado Superior (Higher FP) and Why is it the Best Option in Spain?"}
                  </h3>

                  <div className="text-xs sm:text-sm text-[#032C48]/85 leading-relaxed space-y-2.5">
                    <p>
                      {isRTL
                        ? "برامج Grado Superior هي المستوى المهني والتقني المتقدم في المنظومة التعليمية الإسبانية، والمخصص للطلاب الحاصلين على شهادة الثانوية العامة (أو ما يعادلها دولياً عبر إجراءات المعادلة Homologación). يمنح البرنامج خريجيه اللقب الفني الرسمي المعتمد أوروبياً (Título de Técnico Superior)."
                        : "Grado Superior represents the advanced vocational and technical tier in Spain's education system, designed for students holding a high school diploma (or international equivalent via Homologación). Graduates receive the official European degree (Título de Técnico Superior)."}
                    </p>
                    <p>
                      {isRTL
                        ? "يتميز Grado Superior بتركيزه الكامل على التدريب العملي والتطبيقي المباشر مع نسب توظيف تتجاوز ٩٠٪ في كبرى الشركات الإسبانية، كما يمنح الخريج حق التحويل المباشر للالتحاق بالجامعات الإسبانية لدراسة البكالوريوس دون الحاجة لاجتياز اختبارات القدرات (Selectividad)، مع احتساب ومعادلة ساعات دراسية معتمدة من دبلوم الـ FP."
                        : "Grado Superior focuses on direct practical industry readiness with over 90% employment rates at leading Spanish enterprises. It also provides a direct pathway into Spanish university Bachelor degrees without entrance exams (Selectividad), transferring accredited university credits."}
                    </p>
                  </div>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-[#F15F22] block text-xs">✓ {isRTL ? "شرط القبول" : "Admission Rule"}</span>
                      <span className="text-[#032C48]/80 text-xs block leading-relaxed">{isRTL ? "معادلة شهادة الثانوية العامة (Homologación)" : "High school Bachillerato homologation"}</span>
                    </div>
                    <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-[#F15F22] block text-xs">★ {isRTL ? "حق العمل المباشر" : "Legal Work Rights"}</span>
                      <span className="text-[#032C48]/80 text-xs block leading-relaxed">{isRTL ? "٣٠ ساعة أسبوعياً بتصريح تلقائي على بطاقة TIE" : "30h/week automatic permission on TIE"}</span>
                    </div>
                    <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-[#F15F22] block text-xs">🎓 {isRTL ? "العبور للجامعة" : "Direct University"}</span>
                      <span className="text-[#032C48]/80 text-xs block leading-relaxed">{isRTL ? "دخول البكالوريوس بدون Selectividad" : "Bachelor entry without Selectividad exams"}</span>
                    </div>
                  </div>
                </div>

                {/* Pillars Bento Cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-3">
                  {pillars.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3 sm:p-5 ${pillar.bg} rounded-2xl border-0 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300`}
                      >
                        <div>
                          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white text-[#F15F22] flex items-center justify-center mb-2 sm:mb-3 shadow-xs">
                            <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                          </div>
                          <h3 className="text-xs sm:text-base font-bold text-[#032C48] mb-1 leading-snug">
                            {pillar.title}
                          </h3>
                          <p className="text-[11px] sm:text-xs text-[#032C48]/75 leading-relaxed">
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Our Dedicated Services (خدماتنا) ─── */}
              <div id="our-services" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight mt-1 ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL ? "خدمات CrossWorld لدراسة التكوين المهني" : "CrossWorld Services for Vocational Studies"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "نقدم لك في CrossWorld باقة دعم شاملة من البداية حتى وصولك واستقرارك في إسبانيا، تشمل 3 خدمات رئيسية متكاملة تضمن قبولك وتأشيرتك:"
                    : "At CrossWorld, our legal and academic teams in Madrid provide an end-to-end service across 3 essential pillars:"}
                </p>

                {/* 3 Core Services Cards (Horizontal on Mobile, Grid on Tablet/Desktop) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                  {/* Service 1: Homologation */}
                  <div className="p-4 sm:p-6 bg-white rounded-2xl border-t-0 sm:border-t-4 border-l-4 sm:border-l rtl:border-l-0 rtl:border-r-4 rtl:sm:border-r border-[#032C48] sm:border-[#032C48]/10 sm:border-t-[#032C48] shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3.5 sm:flex-col sm:gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-5 h-5 text-[#F15F22]" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
                        <h3 className="text-base sm:text-lg font-bold text-[#032C48] leading-snug">
                          {isRTL ? "معادلة الشهادة (Homologación)" : "Diploma Homologation"}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed">
                          {isRTL
                            ? "معادلة شهادة الثانوية العامة أو الفنية لدى وزارة التعليم الإسبانية، مراجعة تصديقات الأبوستيل، الترجمة المحلفة الرسمية، واستخراج وثيقة (Volante Condicional) التي تتيح لك التسجيل الفوري."
                            : "Official diploma recognition via Spain's Ministry of Education, Hague Apostille audit, certified sworn Spanish translation, and fast-track Volante issuance."}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 text-xs font-semibold text-[#032C48]">
                      ✓ {isRTL ? "إلزامية للتسجيل والحصول على المقعد" : "Essential for official registration"}
                    </div>
                  </div>

                  {/* Service 2: Academic Admission */}
                  <div className="p-4 sm:p-6 bg-white rounded-2xl border-t-0 sm:border-t-4 border-l-4 sm:border-l rtl:border-l-0 rtl:border-r-4 rtl:sm:border-r border-[#F15F22] sm:border-[#032C48]/10 sm:border-t-[#F15F22] shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3.5 sm:flex-col sm:gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5 text-[#F15F22]" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
                        <h3 className="text-base sm:text-lg font-bold text-[#032C48] leading-snug">
                          {isRTL ? "القبول الدراسي (Admisión)" : "Academic Admission"}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed">
                          {isRTL
                            ? "مساعدتك في اختيار تخصص Grado Superior الأكثر طلباً، التقديم عبر المنصات الإقليمية للمراكز الحكومية، أو تأمين القبول الفوري في المعاهد الخاصة المعتمدة رسمياً، واستخراج خطاب القبول (Carta de Admisión)."
                            : "Selecting high-demand vocational programs, submitting files through regional public admission portals, or securing guaranteed placement at certified private institutes."}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 text-xs font-semibold text-[#F15F22]">
                      ★ {isRTL ? "خطاب قبول رسمي معتمد للسفارة" : "Official visa-ready acceptance letter"}
                    </div>
                  </div>

                  {/* Service 3: Visa File */}
                  <div className="p-4 sm:p-6 bg-white rounded-2xl border-t-0 sm:border-t-4 border-l-4 sm:border-l rtl:border-l-0 rtl:border-r-4 rtl:sm:border-r border-[#032C48] sm:border-[#032C48]/10 sm:border-t-[#032C48] shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3.5 sm:flex-col sm:gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5 text-[#F15F22]" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
                        <h3 className="text-base sm:text-lg font-bold text-[#032C48] leading-snug">
                          {isRTL ? "التأشيرة وإقامة الطالب" : "Student Visa & Residency"}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed">
                          {isRTL
                            ? "تجهيز ملف التأشيرة كاملاً للسفارة الإسبانية في بلدك (الملاءة المالية IPREM، التأمين الطبي الإسباني Sin Copago، الفحص الطبي والسوابق)، أو التقديم الإلكتروني المباشر من داخل إسبانيا خلال أول 60 يوماً."
                            : "Full visa file compilation for the Spanish Embassy (financial solvency IPREM, compliant health insurance Sin Copago, background clearances), or direct in-Spain 60-day filing."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ─── TIMELINE ALERT: 8 MONTHS RECOMMENDATION ─── */}
                <div
                  id="timeline-alert"
                  className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-2xl shadow-xs border border-orange-200/60 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <Hourglass className="w-6 h-6 text-[#F15F22] shrink-0 animate-pulse" />
                    <h3 className="text-base sm:text-lg font-bold text-[#032C48]">
                      {isRTL
                        ? "توصية حاسمة: ينصح بالبدء قبل 8 شهور من موعد الدراسة"
                        : "Critical Timeline Advice: Start 8 Months Prior to Intake"}
                    </h3>
                  </div>
                  <div className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed space-y-2">
                    <p>
                      {isRTL
                        ? "تبدأ الدراسة في المعاهد الإسبانية (الحكومية والخاصة) سنوياً في منتصف شهر سبتمبر. نظراً لأن إجراءات معادلة الشهادة الأجنبية وتوثيق الأوراق بالقنصليات تتطلب ما بين 3 إلى 5 أشهر لاستخراج وثيقة الـ Volante، تليها فترة المفاضلة وحجز المقاعد (مايو - يوليو)، ثم إجراءات حجز موعد واستخراج تأشيرة السفارة الإسبانية (شهر إلى شهرين):"
                        : "Spanish FP programs start annually in mid-September. High school homologation and certified translations take 3-5 months to produce the registration Volante, followed by seat allocation windows (May-July) and consular visa appointments (1-2 months):"}
                    </p>
                    <div className="p-3.5 bg-white/80 rounded-xl border border-[#F15F22]/20 font-semibold text-xs sm:text-sm text-[#032C48] flex items-center gap-2">
                      <BadgeCheck className="w-4 h-4 text-[#F15F22] shrink-0" />
                      <span>
                        {isRTL
                          ? "التوقيت المثالي للبدء: من شهر نوفمبر في السنة السابقة لضمان إنهاء ملفك مبكراً وحجز مقعدك دون أي مخاطرة بتفويت العام الدراسي."
                          : "Recommended Start Window: Starting from November of the previous year to secure guaranteed seats, complete homologation, and avoid intake delays."}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Quick Facts Grid ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL
                      ? "نظرة سريعة ومعايير أساسية في التكوين المهني ٢٠٢٦"
                      : "Quick Facts & Core Standards — FP 2026"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start gap-2 sm:gap-3.5 hover:border-[#032C48]/25 transition-colors"
                      >
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 text-[#F15F22]" />
                        </div>
                        <div className="min-w-0 flex-1 w-full">
                          <div className="text-[10px] sm:text-xs font-semibold text-[#032C48]/70 uppercase tracking-wider break-words leading-tight">
                            {fact.label}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-[#032C48] mt-0.5 leading-snug">
                            {fact.value}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: In-Demand Specialties ─── */}
              <div id="specialties" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL
                      ? "التخصصات الأكثر طلباً في سوق العمل الإسباني ٢٠٢٦"
                      : "Highest-Demand FP Specialties in Spain 2026"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "وفقاً لتقارير مرصد الوظائف التابع لوزارة العمل الإسبانية (SEPE)، تحقق التخصصات الفنية التالية أعلى معدلات توظيف فوري برواتب تنافسية:"
                    : "Based on official labor market data from Spain's State Public Employment Service (SEPE), the following vocational families boast the highest hiring rates:"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {specialties.map((spec, idx) => (
                    <div
                      key={idx}
                      className={`p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between ${
                        spec.highlight
                          ? "bg-[#EEF4F8] border-[#032C48]/25 ring-1 ring-[#032C48]/10"
                          : "bg-white border-[#032C48]/10"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#032C48] bg-white px-2.5 py-0.5 rounded-md border border-slate-200/60">
                            {spec.grade}
                          </span>
                          <span className="text-xs font-bold text-[#F15F22]">
                            {spec.rate}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-[#032C48]">
                          {spec.category}
                        </h3>
                        <ul className="space-y-2 text-xs text-[#032C48]/85 leading-relaxed">
                          {spec.programs.map((prog, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22] mt-1.5 shrink-0" />
                              <span className="break-words flex-1 leading-snug">{prog}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Public vs Private FP Comparison ─── */}
              <div id="public-vs-private" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL
                      ? "مقارنة شاملة: التكوين المهني الحكومي مقابل الخاص"
                      : "Comprehensive Comparison: Public vs. Private FP"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
                  <div className="grid grid-cols-3 bg-[#032C48] text-white p-3.5 text-xs sm:text-sm font-bold text-center">
                    <div>{isRTL ? "وجه المقارنة" : "Feature"}</div>
                    <div>{isRTL ? "FP الحكومي (Público)" : "Public FP"}</div>
                    <div>{isRTL ? "FP الخاص المعتمد (Privado)" : "Private FP"}</div>
                  </div>

                  {[
                    {
                      aspect: isRTL ? "الشهادة والاعتماد" : "Diploma Status",
                      publicVal: isRTL ? "شهادة رسمية صادرة من الوزارة" : "Official Ministry Degree",
                      privateVal: isRTL ? "نفس الشهادة الرسمية تماماً" : "Identical Official Degree",
                    },
                    {
                      aspect: isRTL ? "التكلفة والرسوم الدراسية" : "Tuition & Fees",
                      publicVal: isRTL ? "رسوم تسجيل رمزية ومنخفضة" : "Nominal / low registration fees",
                      privateVal: isRTL ? "رسوم دراسية تختلف باختلاف التخصص والمركز (مع خطط سداد ميسرة)" : "Tuition varies by specialty & center (flexible installments)",
                    },
                    {
                      aspect: isRTL ? "ضمان القبول والمقاعد" : "Seat Guarantee",
                      publicVal: isRTL ? "مفاضلة ومقاعد محدودة جداً" : "Competitive quota system",
                      privateVal: isRTL ? "قبول مؤكد ومقعد محجوز فورياً" : "Guaranteed seat placement",
                    },
                    {
                      aspect: isRTL ? "مواعيد التقديم" : "Application Timing",
                      publicVal: isRTL ? "فترة محددة وصارمة (يونيو-يوليو)" : "Strict window (June-July)",
                      privateVal: isRTL ? "مرونة على مدار العام" : "Flexible throughout the year",
                    },
                    {
                      aspect: isRTL ? "أنماط الدراسة المتاحة" : "Study Formats",
                      publicVal: isRTL ? "حضوري إلزامي بدوام كامل" : "Mandatory on-campus",
                      privateVal: isRTL ? "حضوري أو مدمج أو عن بُعد (Online)" : "On-campus, hybrid or online",
                    },
                    {
                      aspect: isRTL ? "سرعة إنجاز خطاب التأشيرة" : "Visa Letter Speed",
                      publicVal: isRTL ? "يتأخر حتى نهاية يوليو/سبتمبر" : "Late (end of July/September)",
                      privateVal: isRTL ? "فوري وسريع لتقديم السفارة" : "Fast & early for consulate",
                    },
                  ].map((row, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-3 p-3.5 text-center text-xs sm:text-sm border-t border-slate-100 items-center ${
                        i % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="font-semibold text-[#032C48] text-right rtl:text-right ltr:text-left ps-2">
                        {row.aspect}
                      </div>
                      <div className="text-[#032C48]/85 text-xs sm:text-[13px]">{row.publicVal}</div>
                      <div className="text-[#032C48]/85 text-xs sm:text-[13px]">{row.privateVal}</div>
                    </div>
                  ))}
                </div>

                <div className="p-4 sm:p-5 bg-[#EEF4F8] rounded-xl border border-slate-200/80 text-xs sm:text-sm text-[#032C48]/85 font-medium flex items-start gap-3">
                  <span className="p-1.5 rounded-lg bg-[#F15F22]/10 text-[#F15F22] shrink-0 mt-0.5 inline-flex items-center justify-center">
                    <Lightbulb className="w-4 h-4" />
                  </span>
                  <p className="leading-relaxed">
                    {isRTL
                      ? "تحذير هام لطلابنا: يحرص فريق CrossWorld على تسجيلك حصرياً في المراكز الخاصة المعتمدة رسمياً (Centros Autorizados Homologados) المسجلة في سجل وزارة التعليم برقم مركز رسمي (Código de Centro)، وتجنب الأكاديميات التجارية غير المعتمدة التي تمنح شهادات حضور غير مؤهلة للإقامة أو التوظيف."
                      : "Important Warning: CrossWorld enrolls candidates exclusively in certified private centers holding an official Ministry Center Code (Código de Centro), safeguarding you against non-accredited academies."}
                  </p>
                </div>
              </div>

              {/* ─── SECTION: In-depth Articles / Guides ─── */}
              <div id="guides" className="scroll-mt-28 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                      {isRTL ? "أدلة وإرشادات التكوين المهني في إسبانيا" : "Comprehensive FP In-Depth Guides"}
                    </h2>
                    <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                  </div>
                  <Link
                    to={`/${currentLang}/articles/`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors"
                  >
                    <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {[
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
                        ? "دليل الطلاب الدوليين القادمين من الخارج: تأشيرة الطالب، حق العمل القانوني 30 ساعة، وتعديل الإقامة لعقد عمل فور التخرج."
                        : "Roadmap for international students from abroad: student visa, 30h legal work rights, and direct work permit conversion upon graduation.",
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
                  ].map((guide, idx) => (
                    <Link
                      key={idx}
                      to={`/${currentLang}/article/${guide.slug}/`}
                      className="group flex flex-col justify-between p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 hover:border-[#F15F22] shadow-xs hover:shadow-md transition-all duration-200"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#EEF4F8] text-[#032C48] group-hover:bg-[#F15F22] group-hover:text-white transition-colors">
                            {guide.tag}
                          </span>
                          <span className="text-xs text-[#032C48]/40 group-hover:text-[#F15F22] transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug font-cairo">
                          {guide.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#032C48]/75 leading-relaxed">
                          {guide.desc}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-[#F15F22]">
                        <span>{isRTL ? "اقرأ الدليل الكامل" : "Read Full Guide"}</span>
                        <span>←</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : ""}`}>
                    {isRTL
                      ? "الأسئلة الشائعة حول دراسة التكوين المهني في إسبانيا"
                      : "Frequently Asked Questions About Spanish FP"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => toggleFaq(idx)}
                          className="w-full p-5 sm:p-6 text-right rtl:text-right ltr:text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-[#032C48] hover:text-[#F15F22] transition-colors focus:outline-none"
                        >
                          <div className="flex items-center gap-3">
                            <HelpCircle className="w-5 h-5 text-[#F15F22] shrink-0" />
                            <span>{faq.q}</span>
                          </div>
                          <ChevronDown
                            className={`w-5 h-5 text-[#032C48]/40 shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-[#F15F22]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#032C48]/80 leading-relaxed border-t border-slate-100">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Sticky Sidebar Column (4 cols) */}
            <div className="lg:col-span-4">
              <Sidebar />
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(FormacionProfesional);
