import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  ShieldCheck,
  Globe,
  Users,
  Award,
  AlertTriangle,
  FileCheck2,
  Calendar,
  Clock,
  ChevronDown,
  MessageCircle,
  Mail,
  MapPin,
  HelpCircle,
  ArrowUpRight,
  Landmark,
  Scale,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar matching NomadasDigitales aesthetic
const Sidebar = memo(({ isRTL, t, currentLang }) => {
  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.arraigoSociolaboral || "مرحباً، أود الاستفسار عن تسوية الوضع عن طريق عقد العمل (Arraigo Sociolaboral)"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: t("arraigoSociolaboralPage.sidebar.toc.whatIs", "ما هو Arraigo Sociolaboral؟") },
    { id: "benefits", label: t("arraigoSociolaboralPage.sidebar.toc.benefits", "المزايا والحقوق المكتسبة") },
    { id: "facts", label: t("arraigoSociolaboralPage.sidebar.toc.facts", "نظرة سريعة ومعايير ٢٠٢٦") },
    { id: "eligibility", label: t("arraigoSociolaboralPage.sidebar.toc.eligibility", "شروط الإقامة وعقد العمل") },
    { id: "checklist", label: t("arraigoSociolaboralPage.sidebar.toc.checklist", "مراحل وخطوات التقديم") },
    { id: "after", label: t("arraigoSociolaboralPage.sidebar.toc.after", "ما بعد الحصول على الإقامة") },
    { id: "comparison", label: t("arraigoSociolaboralPage.sidebar.toc.comparison", "مقارنة بين أنواع الـ Arraigo") },
    { id: "faq", label: t("arraigoSociolaboralPage.sidebar.toc.faq", "الأسئلة الشائعة") },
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md bg-[#F15F22] text-white tracking-wide mb-4 shadow-2xs">
            {isRTL ? "تقييم أولي مجاني" : "Free Assessment"}
          </span>

          <h3 className={`text-xl font-bold text-white mb-2 leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
            {t("arraigoSociolaboralPage.sidebar.cta.title", "هل تريد تسوية وضعك القانوني؟")}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {t(
              "arraigoSociolaboralPage.sidebar.cta.desc",
              "راجع إثباتات إقامتك وسنوات وجودك في إسبانيا وعقد عملك مع خبرائنا ومستشارينا المتخصصين قبل تقديم الطلب لمكتب الهجرة."
            )}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=arraigo-sociolaboral`}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-all duration-200 rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("arraigoSociolaboralPage.sidebar.cta.button", "احجز إستشارتك المجانية")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all duration-200 rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("arraigoSociolaboralPage.sidebar.cta.whatsapp", "تواصل عبر واتساب")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className={`text-sm font-bold text-[#032C48] mb-4 pb-2.5 border-b border-slate-100 flex items-center justify-between ${isRTL ? "font-cairo" : "font-heading"}`}>
          <span>{t("arraigoSociolaboralPage.sidebar.toc.title", "محتويات الدليل")}</span>
          <span className="w-2 h-2 rounded-full bg-[#F15F22]" />
        </h4>
        <ul className="space-y-1.5">
          {tocItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-[13px] text-[#032C48]/75 hover:text-[#F15F22] hover:bg-slate-50 transition-colors rounded-xl font-medium"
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
        <div className={`flex items-center gap-2 font-bold text-sm text-[#032C48] pb-2 border-b border-slate-100 ${isRTL ? "font-cairo" : "font-heading"}`}>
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
          <span dir="ltr">{CONTACT.email}</span>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

function ArraigoSociolaboral() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "١ سنة" : "1 Year",
        label: t("arraigoSociolaboralPage.hero.stats.validity", "صلاحية أولية قابلة للتجديد"),
      },
      {
        value: isRTL ? "عقد عمل رسمي" : "Job Contract",
        label: t("arraigoSociolaboralPage.hero.stats.requirement", "عقد عمل ساري ٣٠ ساعة+ بالأسبوع"),
      },
      {
        value: isRTL ? "سنتان إقامة" : "2 Years Stay",
        label: t("arraigoSociolaboralPage.hero.stats.presence", "إقامة مستمرة داخل إسبانيا"),
      },
      {
        value: isRTL ? "من داخل إسبانيا" : "Inside Spain",
        label: t("arraigoSociolaboralPage.hero.stats.location", "تقديم مباشر دون مغادرة الدولة"),
      },
    ],
    [t, isRTL]
  );

  // Pillars / Benefits
  const pillars = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "تسوية نظامية كاملة" : "Complete Legal Regularization",
        desc: isRTL
          ? "الانتقال القانوني من الوضع غير النظامي إلى حائز رسمي لبطاقة إقامة بيومترية (TIE) ورقم NIE."
          : "Full transition to official legal status with biometric TIE residency card and NIE number.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Briefcase,
        title: isRTL ? "تصريح عمل كامل ومباشر" : "Direct Full Work Permit",
        desc: isRTL
          ? "حق العمل القانوني لحساب الغير في أي قطاع وظيفي، مع التسجيل الفوري بنظام الضمان الاجتماعي الإسباني."
          : "Full legal right to work as an employee with immediate Spanish Social Security registration.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Clock,
        title: isRTL ? "معالجة مباشرة داخل إسبانيا" : "Direct In-Country Processing",
        desc: isRTL
          ? "يتم تقديم وفحص الملف بالكامل عبر مكاتب الهجرة (Oficina de Extranjería) دون الحاجة للعودة لبلدك."
          : "Filing and adjudication executed directly with Spanish immigration without leaving the country.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: Users,
        title: isRTL ? "حقوق الاندماج ولم الشمل" : "Family Integration & Rights",
        desc: isRTL
          ? "الاستفادة الكاملة من الرعاية الصحية العامة، وحق استقدام أفراد الأسرة عند استيفاء شروط التجديد."
          : "Full access to public healthcare and future family reunification rights upon residency renewal.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية السفر عبر الشنغن" : "Schengen Visa-Free Travel",
        desc: isRTL
          ? "بمجرد استلام بطاقة TIE، يمكنك السفر بحرية تامة والتنقل عبر ٢٩ دولة في منطقة الشنغن الأوروبية."
          : "Enjoy unrestrained European mobility across 29 Schengen member states with your valid TIE.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Award,
        title: isRTL ? "طريق الإقامة الدائمة والجنسية" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحتسب مدة الإقامة بالكامل ضمن فترة السنوات الـ ٥ اللازمة للحصول على الإقامة الدائمة الإسبانية."
          : "Residency duration counts fully toward the 5-year requirement for Spanish Permanent Residency.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts
  const quickFacts = useMemo(
    () => [
      {
        label: t("arraigoSociolaboralPage.quickFacts.validity", "صلاحية الإقامة الممنوحة"),
        value: t("arraigoSociolaboralPage.quickFacts.validityValue", "سنة واحدة أولية"),
        icon: Calendar,
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.renewal", "شروط التجديد"),
        value: t("arraigoSociolaboralPage.quickFacts.renewalValue", "التجديد لإقامة عمل لمدة سنتين ثم سنتين حتى الإقامة الدائمة"),
        icon: FileCheck2,
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.presence", "مدة البقاء المطلوبة بإسبانيا"),
        value: t("arraigoSociolaboralPage.quickFacts.presenceValue", "سنتان متواصلتان على الأقل قبل تقديم الطلب"),
        icon: Clock,
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.work", "عقد العمل المشترط"),
        value: t("arraigoSociolaboralPage.quickFacts.workValue", "عقد عمل رسمي بحد أدنى ٣٠ ساعة أسبوعياً براتب يطابق الحد الأدنى للأجور"),
        icon: Briefcase,
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t("arraigoSociolaboralPage.quickFacts.processingValue", "من شهرين إلى ٤ أشهر حسب مقاطعة الهجرة"),
        icon: Scale,
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t("arraigoSociolaboralPage.quickFacts.locationValue", "إلكترونياً أو بمكتب الهجرة الإسباني في مقاطعتك"),
        icon: Landmark,
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t("arraigoSociolaboralPage.steps.step1.title", "إثبات الإقامة المستمرة (Padrón)"),
        desc: t("arraigoSociolaboralPage.steps.step1.desc", "جمع شهادات السكنى (Certificado de Empadronamiento Histórico) وسجلات التعامل الطبي أو المالي لإثبات سنتين في إسبانيا."),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step2.title", "تأمين عقد العمل الرسمي"),
        desc: t("arraigoSociolaboralPage.steps.step2.desc", "الحصول على عقد عمل رسمي موثق من شركة إسبانية مؤهلة وقادرة مالياً، بحد أدنى ٣٠ ساعة أسبوعياً."),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step3.title", "تقرير الاندماج الاجتماعي (Informe de Inserción)"),
        desc: t("arraigoSociolaboralPage.steps.step3.desc", "إجراء المقابلة الرسمية لدى بلدية إقامتك واستخراج تقرير الاندماج (أو إثبات الروابط العائلية مع مقيمين نظاميين)."),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step4.title", "السجل الجنائي الموثق والمترجم"),
        desc: t("arraigoSociolaboralPage.steps.step4.desc", "استخراج شهادة حسن السيرة والسلوك من بلد المنشأ وتصديقها بالأبوستيل والترجمة المحلفة الرسمية."),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step5.title", "إيداع الطلب عبر البوابة الرقمية (Mercurio)"),
        desc: t("arraigoSociolaboralPage.steps.step5.desc", "رفع الملف القانوني رقمياً عبر منصة مكتب الهجرة المركزي ومتابعة دراسة الملف خطوة بخطوة."),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step6.title", "البصمات واستلام بطاقة TIE"),
        desc: t("arraigoSociolaboralPage.steps.step6.desc", "بعد صدور الموافقة (Resolución Favorable)، حجز موعد الشرطة لأخذ البصمات وطباعة بطاقة الإقامة والعمل."),
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("arraigoSociolaboralPage.faq.q1.q", "كم سنة يجب أن أكون قد قضيتها في إسبانيا للتقديم؟"),
        a: t("arraigoSociolaboralPage.faq.q1.a", "يُشترط قضاء سنتين متواصلتين على الأقل في إسبانيا مع عدم مغادرة الدولة لأكثر من ٩٠ يوماً خلال هذه المدة."),
      },
      {
        q: t("arraigoSociolaboralPage.faq.q2.q", "ما هي شروط عقد العمل المطلوب من صاحب العمل؟"),
        a: t("arraigoSociolaboralPage.faq.q2.a", "يجب أن يكون العقد لسنة كاملة على الأقل، بحد أدنى ٣٠ ساعة أسبوعياً، وأن تكون الشركة خالية من ديون الضرائب والضمان الاجتماعي ولديها ملاءة مالية مثبتة."),
      },
      {
        q: t("arraigoSociolaboralPage.faq.q3.q", "هل تقرير الاندماج الاجتماعي (Informe de Inserción) إلزامي للجميع؟"),
        a: t("arraigoSociolaboralPage.faq.q3.a", "يكون التقرير مطلوباً من بلدية إقامتك، إلا إذا كان لديك أفراد عائلة مباشرون (أب، أم، زوج/ة، أبناء) يحملون إقامة قانونية نظامية في إسبانيا، فيُعفى المتقدم من التقرير."),
      },
      {
        q: t("arraigoSociolaboralPage.faq.q4.q", "ماذا أفعل بعد الحصول على الموافقة واستلام بطاقة الإقامة؟"),
        a: t("arraigoSociolaboralPage.faq.q4.a", "يجب على صاحب العمل تسجيلك فوراً في الضمان الاجتماعي (Alta en Seguridad Social) خلال شهر من الموافقة لتفعيل الإقامة واستخراج بطاقة TIE."),
      },
    ],
    [t]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "إقامة العمل (Arraigo Sociolaboral)" : "Arraigo Sociolaboral Residency Spain",
        "serviceType": "Immigration Regularization Services",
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
          ? "خدمات واستشارات تسوية الوضع القانوني في إسبانيا عبر الإقامة الاجتماعية العمالية (Arraigo Sociolaboral)."
          : "Legal services to regularize residence status in Spain through Arraigo Sociolaboral.",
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
        titleKey="seo.arraigoSociolaboral.title"
        descriptionKey="seo.arraigoSociolaboral.description"
        image="/images/services/arraigo-sociolaboral.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Asymmetric Hero Photo */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/arraigo-sociolaboral.jpg"
            alt="Spain Arraigo Sociolaboral"
            className="w-full h-full object-cover object-[center_68%] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Title & Description Section (Navy Blue Background)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#032C48] text-white py-5 sm:py-6 lg:py-7 relative overflow-hidden shadow-md">
        {/* Subtle Stencil Watermark */}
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
          <div className="w-full text-center mx-auto">
            {/* Main Headline with Cairo */}
            <h1
              className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL ? "تسوية الوضع بالعمل" : "Spain Arraigo Sociolaboral Regularization"}
            </h1>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Key Highlights / Bullets Bar (1 Line in Mobile View)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#E6EFF6] text-[#032C48] py-3 sm:py-6 lg:py-7 border-t border-slate-200/80 relative z-20 shadow-2xs">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="grid grid-cols-4 gap-1 sm:gap-4 lg:gap-8 divide-x divide-slate-200/80 rtl:divide-x-reverse items-center">
            {keyStats.map((st, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-center text-center px-1 sm:px-3 lg:px-6 min-w-0"
              >
                <div className="text-xs sm:text-xl lg:text-2xl xl:text-[28px] font-black text-[#032C48] tracking-tight text-center truncate w-full">
                  {st.value}
                </div>
                <div className="text-[9px] sm:text-xs lg:text-sm text-[#032C48]/75 font-semibold mt-0.5 sm:mt-1 leading-tight text-center truncate w-full">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Main Content & Sticky Sidebar Grid
         ───────────────────────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#F8FAFB] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-start">
            
            {/* Main Content Column (8 cols) */}
            <div className="lg:col-span-8 space-y-14 sm:space-y-18">

              {/* ─── SECTION: What is Arraigo Sociolaboral? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL
                      ? "ما هي إقامة الجذور بالعمل (Arraigo Sociolaboral)؟"
                      : "What is Arraigo Sociolaboral in Spain?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {t(
                      "arraigoSociolaboralPage.whatIs.intro1",
                      "تُعد إقامة الجذور بالعمل (Arraigo Sociolaboral / Social con Contrato) أحد أهم وأقوى مسارات تسوية الأوضاع القانونية في قانون الهجرة الإسباني، حيث تتيح للمقيمين داخل إسبانيا الحصول على إقامة وعمل نظامية بموجب عقد عمل معتمد وإثبات الإقامة المستمرة."
                    )}
                  </p>
                  <p className="text-[#032C48]/80">
                    {t(
                      "arraigoSociolaboralPage.whatIs.intro2",
                      "يتميز هذا المسار بأنه يُعالج ويُبت فيه محلياً داخل إسبانيا دون اشتراط السفر أو مراجعة القنصليات بالخارج، مما يجعله الحل المثالي لآلاف المهاجرين الذين بنوا حياة واستقراراً فعلياً في إسبانيا."
                    )}
                  </p>
                </div>

                {/* Benefits Bento Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-2">
                  {pillars.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 sm:p-6 ${pillar.bg} rounded-2xl border-0 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300`}
                      >
                        <div>
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white text-[#F15F22] flex items-center justify-center mb-2 sm:mb-4 shadow-xs">
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <h3 className={`text-xs sm:text-lg font-bold text-[#032C48] mb-1 sm:mb-2 leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                            {pillar.title}
                          </h3>
                          <p className="text-[11px] sm:text-sm text-[#032C48]/75 leading-snug sm:leading-relaxed">
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: 2026 Legal Alert Banner ─── */}
              <div
                id="alert"
                className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-2xl border-y border-r rtl:border-r-4 rtl:border-l border-orange-200/60 shadow-xs"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#F15F22] shrink-0" />
                  <h3 className={`text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("arraigoSociolaboralPage.alert.title", "تنبيه قانوني — تحديثات متطلبات عقود العمل")}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {t(
                    "arraigoSociolaboralPage.alert.text",
                    "بموجب التحديثات التنظيمية لقانون الهجرة الإسباني، تم تخفيض ساعات عقد العمل المشترط إلى ٣٠ ساعة أسبوعياً مع ضمان راتب يعادل الحد الأدنى الإسباني (SMI). كما يُشترط خلو السجل الجنائي من أي سوابق في إسبانيا أو بلد المنشأ."
                  )}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts & Criteria Table ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL
                      ? "المعايير الرسمية لإقامة Arraigo Sociolaboral"
                      : "Official Arraigo Sociolaboral Criteria"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                {/* Mobile View: Compact 2-Column Bento Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:hidden">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs flex flex-col items-start gap-1.5"
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#032C48] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 text-[#F15F22]" />
                        </div>
                        <div className="min-w-0 flex-1 w-full">
                          <div className="text-[10px] font-semibold text-[#032C48]/60 uppercase tracking-wider truncate">
                            {fact.label}
                          </div>
                          <div className="text-xs font-bold text-[#032C48] mt-0.5 leading-snug">
                            {fact.value}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop View: Preserved Table as is */}
                <div className="hidden sm:block bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 gap-3 ${
                          idx < quickFacts.length - 1 ? "border-b border-slate-100" : ""
                        } hover:bg-[#F8FAFC] transition-colors`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#F15F22] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className={`font-bold text-sm sm:text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                            {fact.label}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-[#032C48]/85 sm:text-left rtl:sm:text-left ltr:sm:text-right">
                          {fact.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Detailed Eligibility Requirements ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL
                      ? "شروط الأهلية القانونية (الإقامة، عقد العمل، والسجل الجنائي)"
                      : "Legal Eligibility Requirements"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {t(
                    "arraigoSociolaboralPage.eligibility.intro",
                    "لضمان قبول طلب تسوية الوضع لدى مكتب الهجرة المختص (Extranjería)، يتعين استيفاء ثلاثة أركان قانونية رئيسية متزامنة:"
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Pillar 1: Residence */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#F15F22] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.residence.title", "١. الإقامة المستمرة (سنتان)")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSociolaboralPage.eligibility.residence.proof", "إثبات السكنى التاريخي (Empadronamiento) أو فواتير وتحويلات بنكية رسمية.")}</li>
                      <li>• {t("arraigoSociolaboralPage.eligibility.residence.continuity", "ألا تتجاوز مدة الغياب عن إسبانيا ٩٠ يوماً طوال فترة السنتين.")}</li>
                    </ul>
                  </div>

                  {/* Pillar 2: Employment Contract */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#F15F22] flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.contract.title", "٢. عقد العمل المعتمد")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSociolaboralPage.eligibility.contract.legal", "عقد عمل رسمي بحد أدنى ٣٠ ساعة أسبوعياً براتب يضمن الحد الأدنى (SMI).")}</li>
                      <li>• {t("arraigoSociolaboralPage.eligibility.contract.requirements", "إثبات ملاءة صاحب العمل المالية والضريبية وعدم وجود ديون للضمان الاجتماعي.")}</li>
                    </ul>
                  </div>

                  {/* Pillar 3: Clean Record */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#F15F22] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.criminal.title", "٣. السجل الجنائي النظيف")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSociolaboralPage.eligibility.criminal.clean", "شهادة خلو سوابق مصدقة ومترجمة للأعوام الـ ٥ السابقة.")}</li>
                      <li>• {t("arraigoSociolaboralPage.eligibility.criminal.noDeportation", "عدم وجود أوامر منع دخول أو طرد قضائي من أراضي إسبانيا أو دول الشنغن.")}</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: 6-Step Application Roadmap ─── */}
              <div id="checklist" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("arraigoSociolaboralPage.steps.title", "مراحل وخطوات الحصول على الإقامة")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-3">
                  {steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4 hover:border-[#F15F22]/30 hover:shadow-md transition-all duration-200"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#032C48] text-[#F15F22] font-black text-sm flex items-center justify-center shrink-0 shadow-2xs">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-bold text-sm sm:text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {step.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Comparison between Arraigo Modalities ─── */}
              <div id="comparison" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL ? "مقارنة بين أنواع تصاريح الجذور (Arraigo) في إسبانيا" : "Comparison of Arraigo Pathways"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-6 bg-[#032C48] text-white rounded-2xl shadow-xl space-y-2 border-t-4 border-[#F15F22]">
                    <span className="text-[11px] font-bold text-[#F15F22] uppercase tracking-wider block font-mono">
                      {isRTL ? "المسار الحالي الأكثر طلباً" : "Most Popular"}
                    </span>
                    <h3 className={`text-lg font-bold text-white ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Sociolaboral
                    </h3>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {isRTL
                        ? "سنتان إقامة مستمرة + عقد عمل رسمي موثق ٣٠ ساعة أسبوعياً. يمنح إقامة وعمل فورية."
                        : "2 years stay + 30h/week valid employment contract. Instant work and residence authorization."}
                    </p>
                  </div>

                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                    <span className="text-[11px] font-bold text-[#032C48]/60 uppercase tracking-wider block font-mono">
                      {isRTL ? "مسار التكوين المهني" : "Training Pathway"}
                    </span>
                    <h3 className={`text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Socioformativo
                    </h3>
                    <p className="text-xs text-[#032C48]/75 leading-relaxed">
                      {isRTL
                        ? "سنتان إقامة + تسجيل في دورة تدريب مهني معتمدة. يمنح إقامة دراسية تتحول لعمل بعد التخرج."
                        : "2 years stay + official vocational course enrollment. Study permit converting to work on completion."}
                    </p>
                  </div>

                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
                    <span className="text-[11px] font-bold text-[#032C48]/60 uppercase tracking-wider block font-mono">
                      {isRTL ? "مسار الروابط العائلية" : "Family Pathway"}
                    </span>
                    <h3 className={`text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Familiar
                    </h3>
                    <p className="text-xs text-[#032C48]/75 leading-relaxed">
                      {isRTL
                        ? "مخصص لآباء أو أزواج أو أبناء مواطنين إسبان أو أوروبيين. صلاحية ٥ سنوات مع حق عمل فوري."
                        : "For parents, spouses, or children of Spanish or EU citizens. 5-year residency with immediate work rights."}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("arraigoSociolaboralPage.faq.title", "الأسئلة الشائعة حول Arraigo Sociolaboral")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => toggleFaq(idx)}
                          className="w-full p-5 sm:p-6 text-right rtl:text-right ltr:text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-[#032C48] hover:text-[#F15F22] transition-colors focus:outline-none"
                        >
                          <div className="flex items-center gap-3">
                            <HelpCircle className="w-5 h-5 text-[#F15F22] shrink-0" />
                            <span className={isRTL ? "font-cairo" : "font-heading"}>{faq.q}</span>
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
              <Sidebar isRTL={isRTL} t={t} currentLang={currentLang} />
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(ArraigoSociolaboral);
