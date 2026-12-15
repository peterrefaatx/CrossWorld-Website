import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  ShieldCheck,
  Globe,
  Users,
  Award,
  CheckCircle2,
  FileCheck2,
  Calendar,
  Clock,
  MessageCircle,
  Mail,
  MapPin,
  ArrowUpRight,
  Landmark,
  Scale,
} from "lucide-react";
import SEO from "../components/SEO";
import ServiceHero from "../components/services/ServiceHero";
import ServiceStatsBar from "../components/services/ServiceStatsBar";
import {
  ServiceAlertBanner,
  ServiceFactsGrid,
  ServiceFaqAccordion,
  ServiceSectionHeading,
  ServiceStepsTimeline,
} from "../components/services/ServiceSections";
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
      { value: isRTL ? "١ سنة" : "1 Year" },
      { value: isRTL ? "عقد عمل" : "Job Contract" },
      { value: isRTL ? "سنتان إقامة" : "Two Years" },
      { value: isRTL ? "داخل إسبانيا" : "Inside Spain" },
    ],
    [isRTL]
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
        image="/images/services/hero-arraigo-sociolaboral.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "تسوية الوضع بالعمل" : "Arraigo Sociolaboral"}
        title={isRTL ? "تسوية الوضع بالعمل في إسبانيا" : "Arraigo Sociolaboral Residency"}
        subtitle={
          isRTL
            ? "تصريح إقامة وعمل عبر عقد رسمي بعد عامين من الإقامة الفعلية في إسبانيا."
            : "Regularize your stay in Spain with an employment contract after two years in the country."
        }
        imageSrc="/images/services/hero-arraigo-sociolaboral.webp"
        imageAlt={isRTL ? "تسوية الوضع بالعمل في إسبانيا" : "Spain Arraigo Sociolaboral"}
        objectPosition="62% 52%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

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
              <ServiceAlertBanner
                title={t("arraigoSociolaboralPage.alert.title", "تنبيه قانوني: تحديثات متطلبات عقود العمل")}
                text={t(
                  "arraigoSociolaboralPage.alert.text",
                  "بموجب التحديثات التنظيمية لقانون الهجرة الإسباني، تم تخفيض ساعات عقد العمل المشترط إلى ٣٠ ساعة أسبوعياً مع ضمان راتب يعادل الحد الأدنى الإسباني (SMI). كما يُشترط خلو السجل الجنائي من أي سوابق في إسبانيا أو بلد المنشأ."
                )}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Quick Facts & Criteria Bento Grid ─── */}
              <ServiceFactsGrid
                id="facts"
                title={
                  isRTL
                    ? "المعايير الرسمية لإقامة Arraigo Sociolaboral"
                    : "Official Arraigo Sociolaboral Criteria"
                }
                facts={quickFacts}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Detailed Eligibility Requirements ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <ServiceSectionHeading
                  title={
                    isRTL
                      ? "شروط الأهلية القانونية (الإقامة، عقد العمل، والسجل الجنائي)"
                      : "Legal Eligibility Requirements"
                  }
                  isRTL={isRTL}
                />

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {t(
                    "arraigoSociolaboralPage.eligibility.intro",
                    "لضمان قبول طلب تسوية الوضع لدى مكتب الهجرة المختص (Extranjería)، يتعين استيفاء ثلاثة أركان قانونية رئيسية متزامنة:"
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Pillar 1: Residence */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.residence.title", "١. الإقامة المستمرة (سنتان)")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.residence.proof", "إثبات السكنى التاريخي (Empadronamiento) أو فواتير وتحويلات بنكية رسمية.")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.residence.continuity", "ألا تتجاوز مدة الغياب عن إسبانيا ٩٠ يوماً طوال فترة السنتين.")}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Pillar 2: Employment Contract */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.contract.title", "٢. عقد العمل المعتمد")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.contract.legal", "عقد عمل رسمي بحد أدنى ٣٠ ساعة أسبوعياً براتب يضمن الحد الأدنى (SMI).")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.contract.requirements", "إثبات ملاءة صاحب العمل المالية والضريبية وعدم وجود ديون للضمان الاجتماعي.")}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Pillar 3: Clean Record */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSociolaboralPage.eligibility.criminal.title", "٣. السجل الجنائي النظيف")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.criminal.clean", "شهادة خلو سوابق مصدقة ومترجمة للأعوام الـ ٥ السابقة.")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSociolaboralPage.eligibility.criminal.noDeportation", "عدم وجود أوامر منع دخول أو طرد قضائي من أراضي إسبانيا أو دول الشنغن.")}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: 6-Step Application Roadmap ─── */}
              <ServiceStepsTimeline
                id="checklist"
                title={t("arraigoSociolaboralPage.steps.title", "مراحل وخطوات الحصول على الإقامة")}
                steps={steps}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Comparison between Arraigo Modalities ─── */}
              <div id="comparison" className="scroll-mt-28 space-y-6">
                <ServiceSectionHeading
                  title={
                    isRTL
                      ? "مقارنة بين أنواع تصاريح الجذور (Arraigo) في إسبانيا"
                      : "Comparison of Arraigo Pathways"
                  }
                  isRTL={isRTL}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-5 sm:p-6 bg-[#EEF4F8] rounded-2xl border border-orange-200/90 shadow-xs space-y-2.5">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#F15F22]/10 text-[#F15F22]">
                      {isRTL ? "المسار الحالي الأكثر طلباً" : "Most Popular"}
                    </span>
                    <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Sociolaboral
                    </h3>
                    <p className="text-xs sm:text-sm text-[#032C48]/80 leading-relaxed">
                      {isRTL
                        ? "سنتان إقامة مستمرة + عقد عمل رسمي موثق ٣٠ ساعة أسبوعياً. يمنح إقامة وعمل فورية."
                        : "2 years stay + 30h/week valid employment contract. Instant work and residence authorization."}
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#EEF4F8] text-[#032C48]">
                      {isRTL ? "مسار التكوين المهني" : "Training Pathway"}
                    </span>
                    <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Socioformativo
                    </h3>
                    <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                      {isRTL
                        ? "سنتان إقامة + تسجيل في دورة تدريب مهني معتمدة. يمنح إقامة دراسية تتحول لعمل بعد التخرج."
                        : "2 years stay + official vocational course enrollment. Study permit converting to work on completion."}
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2.5">
                    <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#EEF4F8] text-[#032C48]">
                      {isRTL ? "مسار الروابط العائلية" : "Family Pathway"}
                    </span>
                    <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      Arraigo Familiar
                    </h3>
                    <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                      {isRTL
                        ? "مخصص لآباء أو أزواج أو أبناء مواطنين إسبان أو أوروبيين. صلاحية ٥ سنوات مع حق عمل فوري."
                        : "For parents, spouses, or children of Spanish or EU citizens. 5-year residency with immediate work rights."}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <ServiceFaqAccordion
                id="faq"
                title={t("arraigoSociolaboralPage.faq.title", "الأسئلة الشائعة حول Arraigo Sociolaboral")}
                faqs={faqs}
                openFaq={openFaq}
                onToggle={toggleFaq}
                isRTL={isRTL}
              />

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
