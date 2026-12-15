import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Briefcase,
  Award,
  CheckCircle2,
  Globe,
  FileCheck2,
  Calendar,
  Clock,
  MessageCircle,
  Mail,
  MapPin,
  ArrowUpRight,
  RotateCcw,
  Landmark,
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
    WHATSAPP_MESSAGES.arraigoSegunda || "مرحباً، أود الاستفسار عن استعادة الإقامة والفرصة الثانية (Arraigo Segunda Oportunidad)"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: t("arraigoSegundaPage.sidebar.toc.whatIs", "ما هي إقامة الفرصة الثانية؟") },
    { id: "benefits", label: t("arraigoSegundaPage.sidebar.toc.benefits", "المزايا واستعادة الحقوق") },
    { id: "facts", label: t("arraigoSegundaPage.sidebar.toc.facts", "نظرة سريعة ومعايير ٢٠٢٦") },
    { id: "eligibility", label: t("arraigoSegundaPage.sidebar.toc.eligibility", "شروط الإقامة السابقة والأهلية") },
    { id: "checklist", label: t("arraigoSegundaPage.sidebar.toc.checklist", "خطوات تقديم الطلب") },
    { id: "notes", label: t("arraigoSegundaPage.sidebar.toc.notes", "إرشادات وملاحظات قانونية") },
    { id: "faq", label: t("arraigoSegundaPage.sidebar.toc.faq", "الأسئلة الشائعة") },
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
          <h3 className="text-xl font-bold text-white mb-2 leading-snug">
            {t("arraigoSegundaPage.sidebar.cta.title", "هل فقدت إقامتك السابقة في إسبانيا؟")}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {t(
              "arraigoSegundaPage.sidebar.cta.desc",
              "راجع سجلك وتاريخ إقامتك السابقة مع خبرائنا ومستشارينا المتخصصين لاستعادة وضعك القانوني النظامي بأسرع وقت."
            )}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=arraigo-segunda-oportunidad`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span>{t("arraigoSegundaPage.sidebar.cta.button", "احجز إستشارتك المجانية")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>{t("arraigoSegundaPage.sidebar.cta.whatsapp", "تواصل عبر واتساب")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className="text-sm font-bold text-[#032C48] mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <span>{t("arraigoSegundaPage.sidebar.toc.title", "محتويات الدليل")}</span>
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
          <span dir="ltr">{CONTACT.email}</span>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

function ArraigoSegundaOportunidad() {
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
      { value: isRTL ? "إقامة سابقة" : "Prior Permit" },
      { value: isRTL ? "سنتان تواجد" : "Two Years" },
      { value: isRTL ? "تصريح عمل" : "Work Permit" },
    ],
    [isRTL]
  );

  // Pillars / Benefits
  const pillars = useMemo(
    () => [
      {
        icon: RotateCcw,
        title: isRTL ? "استعادة الوضع القانوني" : "Restoration of Legal Status",
        desc: isRTL
          ? "فرصة قانونية حقيقية لمن فقدوا تصريح إقامتهم الإسبانية السابقة بسبب انقطاع العمل أو عدم التجديد في الموعد."
          : "Official legal path to recover your residence status lost due to employment lapse or expired deadlines.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Briefcase,
        title: isRTL ? "تصريح عمل كامل ومباشر" : "Direct Work Authorization",
        desc: isRTL
          ? "يمنحك تصريح إقامة وعمل كامل يتيح لك ممارسة أي نشاط وظيفي أو فتح عملك الحر (Autónomo)."
          : "Grants full authorization to work as an employee or establish your own business as an Autónomo.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Award,
        title: isRTL ? "الحفاظ على سنوات التأمين" : "Preserve Historical Contributions",
        desc: isRTL
          ? "استعادة الاندماج بالضمان الاجتماعي الإسباني وحماية حقوق التقاعد والمستحقات المكتسبة سابقاً."
          : "Re-link to the Spanish Social Security system preserving your historical pension contributions.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: Clock,
        title: isRTL ? "معالجة مباشرة داخل إسبانيا" : "In-Country Direct Processing",
        desc: isRTL
          ? "يُقدَّم الطلب ويدرس بالكامل عبر مكاتب الهجرة في مقاطعتك دون الحاجة لمغادرة إسبانيا أو طلب تأشيرة جديدة."
          : "Filed directly with local immigration authorities in Spain without needing to return to your home country.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة بالشنغن" : "Schengen Visa-Free Mobility",
        desc: isRTL
          ? "تمنحك بطاقة TIE الجديدة حق السفر والتنقل عبر ٢٩ دولة في منطقة الشنغن الأوروبية دون عوائق."
          : "Full freedom to travel and move across all 29 Schengen member states with your biometric card.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: ShieldCheck,
        title: isRTL ? "استئناف مسار الإقامة الدائمة" : "Resume Permanent Residency Track",
        desc: isRTL
          ? "تستأنف مسارك القانوني للوصول إلى الإقامة الدائمة (Larga Duración) وحق التقدم للجنسية الإسبانية."
          : "Resume your trajectory toward 5-year Spanish permanent residency and eventual citizenship.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts
  const quickFacts = useMemo(
    () => [
      {
        label: t("arraigoSegundaPage.quickFacts.validity", "صلاحية الإقامة الممنوحة"),
        value: t("arraigoSegundaPage.quickFacts.validityValue", "سنة واحدة قابلة للتجديد"),
        icon: Calendar,
      },
      {
        label: t("arraigoSegundaPage.quickFacts.renewal", "شروط التجديد"),
        value: t("arraigoSegundaPage.quickFacts.renewalValue", "التجديد لإقامة عمل لمدة سنتين متتاليتين"),
        icon: FileCheck2,
      },
      {
        label: t("arraigoSegundaPage.quickFacts.presence", "مدة الإقامة المستمرة المطلوبة"),
        value: t("arraigoSegundaPage.quickFacts.presenceValue", "سنتان مستمرتان داخل إسبانيا قبل تقديم الطلب"),
        icon: Clock,
      },
      {
        label: t("arraigoSegundaPage.quickFacts.work", "تصريح العمل"),
        value: t("arraigoSegundaPage.quickFacts.workValue", "مصرح بالعمل لحساب الغير أو لحسابك الخاص"),
        icon: Briefcase,
      },
      {
        label: t("arraigoSegundaPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t("arraigoSegundaPage.quickFacts.processingValue", "من شهرين إلى ٤ أشهر لدى مكتب الهجرة"),
        icon: Landmark,
      },
      {
        label: t("arraigoSegundaPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t("arraigoSegundaPage.quickFacts.locationValue", "من داخل إسبانيا حصراً (Oficina de Extranjería)"),
        icon: ShieldCheck,
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t("arraigoSegundaPage.steps.step1.title", "إثبات حيازة إقامة قانونية سابقة"),
        desc: t("arraigoSegundaPage.steps.step1.desc", "تقديم بطاقة الإقامة السابقة المنتهية أو شهادة من سجل الأجانب تثبت حصولك على إقامة قانونية سابقة في إسبانيا."),
      },
      {
        title: t("arraigoSegundaPage.steps.step2.title", "إثبات الإقامة المستمرة لسنتين (Padrón)"),
        desc: t("arraigoSegundaPage.steps.step2.desc", "تقديم شهادة السكنى التاريخية مع إثبات عدم مغادرة الأراضي الإسبانية لأكثر من ٩٠ يوماً خلال السنتين الماضيتين."),
      },
      {
        title: t("arraigoSegundaPage.steps.step3.title", "عقد عمل أو مشروع نشاط اقتصادي"),
        desc: t("arraigoSegundaPage.steps.step3.desc", "تأمين عقد عمل رسمي أو خطة عمل لمشروع تجاري مستقل مع إثبات القدرة المالية."),
      },
      {
        title: t("arraigoSegundaPage.steps.step4.title", "شهادة خلو السوابق الجنائية"),
        desc: t("arraigoSegundaPage.steps.step4.desc", "استخراج سجل جنائي نظيف مصدق ومترجم لآخر ٥ سنوات، بالإضافة إلى خلو السجل الجنائي داخل إسبانيا."),
      },
      {
        title: t("arraigoSegundaPage.steps.step5.title", "إيداع الطلب رسمياً ومتابعة الإجراءات"),
        desc: t("arraigoSegundaPage.steps.step5.desc", "رفع الطلب عبر منصة الهجرة الإلكترونية ومتابعة الملف قانونياً حتى صدور قرار الموافقة."),
      },
      {
        title: t("arraigoSegundaPage.steps.step6.title", "البصمات واستلام بطاقة TIE الجديدة"),
        desc: t("arraigoSegundaPage.steps.step6.desc", "حجز موعد البصمات بمركز الشرطة واستلام بطاقة إقامتك البيومترية الجديدة واستئناف وضعك النظامي."),
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("arraigoSegundaPage.faq.q1.q", "من هم الأشخاص المؤهلون لـ Arraigo Segunda Oportunidad؟"),
        a: t("arraigoSegundaPage.faq.q1.a", "هو مخصص لأي أجنبي كان يحمل إقامة قانونية نظامية في إسبانيا وفقدها لاحقاً لأي سبب (مثل عدم تجديدها في الموعد أو انقطاع العمل)، بشرط إثبات سنتين إقامة مستمرة وسجل جنائي نظيف."),
      },
      {
        q: t("arraigoSegundaPage.faq.q2.q", "هل يشترط توفر عقد عمل للتقديم على هذا المسار؟"),
        a: t("arraigoSegundaPage.faq.q2.a", "نعم، يشترط إثبات الاندماج في سوق العمل عبر عقد عمل رسمي أو تقديم خطة عمل كعامل حر (Autónomo) أو إثبات وسائل مالية ذاتية كافية."),
      },
      {
        q: t("arraigoSegundaPage.faq.q3.q", "هل تحتسب سنوات إقامتي السابقة ضمن فترة الجنسية؟"),
        a: t("arraigoSegundaPage.faq.q3.a", "تُحتسب فترات الإقامة القانونية السابقة وفق القواعد العامة، وبمجرد استعادة وضعك النظامي تستأنف حساب المدة المؤهلة للإقامة الدائمة (٥ سنوات) والجنسية الإسبانية."),
      },
    ],
    [t]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "إقامة الفرصة الثانية (Arraigo Segunda Oportunidad)" : "Arraigo Segunda Oportunidad Residency Spain",
        "serviceType": "Residency Recovery & Regularization Services",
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
          ? "دليل واستشارات استعادة تصريح الإقامة القانونية في إسبانيا عبر Arraigo Segunda Oportunidad لمن فقدوا إقامتهم السابقة."
          : "Legal consulting to recover residency status in Spain through Arraigo Segunda Oportunidad.",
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
        titleKey="seo.arraigoSegunda.title"
        descriptionKey="seo.arraigoSegunda.description"
        image="/images/services/hero-arraigo-segunda.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "استعادة الإقامة" : "Segunda Oportunidad"}
        title={isRTL ? "استعادة الإقامة (الفرصة الثانية)" : "Segunda Oportunidad Residency"}
        subtitle={
          isRTL
            ? "استعادة تصريح الإقامة والعمل لمن تعذر تجديد إقامته السابقة في إسبانيا."
            : "Recover legal residency and work authorization in Spain after losing a previous permit."
        }
        imageSrc="/images/services/hero-arraigo-segunda.webp"
        imageAlt={isRTL ? "استعادة الإقامة الفرصة الثانية في إسبانيا" : "Spain Arraigo Segunda Oportunidad"}
        objectPosition="58% 54%"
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

              {/* ─── SECTION: What is Arraigo Segunda Oportunidad? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "ما هي إقامة استعادة الوضع (Arraigo de Segunda Oportunidad)؟"
                      : "What is Arraigo Segunda Oportunidad?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {t(
                      "arraigoSegundaPage.whatIs.intro1",
                      "صُمم هذا الإجراء القانوني خصيصاً للأشخاص الذين كانوا يتمتعون بوضع إقامة قانوني نظامي في إسبانيا سابقاً، لكنهم فقدوه لظروف قاهرة مثل تعثر تجديد الإقامة في الموعد المحدد، فقدان العمل، أو السفر خارج إسبانيا لفترات تجاوزت الحدود المسموحة."
                    )}
                  </p>
                  <p className="text-[#032C48]/80">
                    {t(
                      "arraigoSegundaPage.whatIs.intro2",
                      "يوفر القانون جسراً تشريعياً متقدماً لإعادة تقنين وضعك ومنحك بطاقة إقامة وعمل جديدة دون الحاجة للبدء من الصفر أو التقديم من القنصليات بالخارج، مع الاعتراف بالروابط الوثيقة التي رسختها في المجتمع الإسباني."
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
                        className={`p-3 sm:p-6 ${pillar.bg} rounded-2xl border-0 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300`}
                      >
                        <div>
                          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-white text-[#F15F22] flex items-center justify-center mb-2 sm:mb-4 shadow-xs">
                            <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                          </div>
                          <h3 className="text-xs sm:text-lg font-bold text-[#032C48] mb-1 sm:mb-2 leading-snug">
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
                title={t("arraigoSegundaPage.alert.title", "تنبيه قانوني: شروط إثبات الإقامة السابقة")}
                text={t(
                  "arraigoSegundaPage.alert.text",
                  "يشترط تقديم إثبات رسمي واضح يثبت حصولك على تصريح إقامة قانوني سابق صادر من وزارة الهجرة الإسبانية، مع خلو السجل الجنائي تماماً من أي ملاحقات أو جنح خلال السنوات الـ ٥ السابقة."
                )}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Quick Facts & Criteria Bento Grid ─── */}
              <ServiceFactsGrid
                id="facts"
                title={
                  isRTL
                    ? "المعايير الرسمية لإقامة الفرصة الثانية"
                    : "Official Criteria for Arraigo Segunda Oportunidad"
                }
                facts={quickFacts}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Eligibility & Requirements ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <ServiceSectionHeading
                  title={
                    isRTL
                      ? "شروط الأهلية والوثائق المطلوبة"
                      : "Eligibility & Required Documents"
                  }
                  isRTL={isRTL}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Previous Residency */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <RotateCcw className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSegundaPage.eligibility.previous.title", "١. الإقامة السابقة والتواجد")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.previous.had", "إثبات حيازة بطاقة إقامة قانونية إسبانية سابقة منتهية.")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.previous.presence", "سنتان إقامة مستمرة في إسبانيا مثبتة بالسكنى (Empadronamiento).")}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Labor and Social Integration */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSegundaPage.eligibility.integration.title", "٢. الاندماج وعقد العمل")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.integration.contract", "عقد عمل رسمي أو مشروع تجاري مستقل يثبت الملاءة المالية.")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.integration.ties", "إثبات الروابط الاجتماعية أو الأسرية داخل إسبانيا.")}</span>
                      </li>
                    </ul>
                  </div>

                  {/* Clean Criminal Record */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h3 className={`font-bold text-base text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("arraigoSegundaPage.eligibility.criminal.title", "٣. السجل الجنائي النظيف")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/80 space-y-2.5 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.criminal.clean", "شهادة خلو سوابق جنائية مصدقة ومترجمة لآخر ٥ سنوات.")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{t("arraigoSegundaPage.eligibility.criminal.noDeportation", "ألا تكون خاضعاً لأي حظر دخول أو قرارات طرد قضائي.")}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: 6-Step Application Roadmap ─── */}
              <ServiceStepsTimeline
                id="checklist"
                title={t("arraigoSegundaPage.steps.title", "خطوات وإجراءات استعادة الإقامة")}
                steps={steps}
                isRTL={isRTL}
              />

              {/* ─── SECTION: Important Notes ─── */}
              <div id="notes" className="scroll-mt-28 space-y-6">
                <ServiceSectionHeading
                  title={t("arraigoSegundaPage.notes.title", "إرشادات وملاحظات قانونية هامة")}
                  isRTL={isRTL}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      title: isRTL ? "حد الغياب خارج إسبانيا" : "Absence Limits",
                      desc: t("arraigoSegundaPage.notes.outside", "يجب ألا تتجاوز فترات غيابك خارج إسبانيا ٩٠ يوماً خلال السنتين السابقتين لطلبك."),
                    },
                    {
                      title: isRTL ? "إثبات الإقامة السابقة" : "Proof of Prior Permit",
                      desc: t("arraigoSegundaPage.notes.previous", "تُقبل بطاقات الإقامة السابقة أو قرارات الموافقة الصادرة من مكاتب الهجرة الإسبانية."),
                    },
                    {
                      title: isRTL ? "الحفاظ على المسار الزمني" : "Timeline Continuity",
                      desc: t("arraigoSegundaPage.notes.time", "تتيح لك الإجراءات استعادة التاريخ التأميني والاستعداد للإقامة الدائمة بعد استيفاء المدد."),
                    },
                  ].map((note, idx) => (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-2"
                    >
                      <h4 className={`font-bold text-sm sm:text-base text-[#032C48] flex items-center gap-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0" />
                        <span>{note.title}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                        {note.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <ServiceFaqAccordion
                id="faq"
                title={t("arraigoSegundaPage.faq.title", "الأسئلة الشائعة حول إقامة الفرصة الثانية")}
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

export default memo(ArraigoSegundaOportunidad);
