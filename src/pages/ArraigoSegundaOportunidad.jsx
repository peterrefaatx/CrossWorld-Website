import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Briefcase,
  Award,
  Globe,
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
  RotateCcw,
  Landmark,
} from "lucide-react";
import SEO from "../components/SEO";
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-[#F15F22] text-white tracking-wide mb-4">
            {isRTL ? "تقييم أولي مجاني" : "Free Assessment"}
          </span>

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
      {
        value: isRTL ? "١ سنة" : "1 Year",
        label: isRTL
          ? t("arraigoSegundaPage.hero.stats.validity", "صلاحية أولية قابلة للتجديد")
          : t("arraigoSegundaPage.hero.stats.validity", "Initial Renewable Validity"),
      },
      {
        value: isRTL ? "إقامة سابقة" : "Prior Residency",
        label: isRTL
          ? t("arraigoSegundaPage.hero.stats.requirement", "إثبات حيازة إقامة قانونية سابقة")
          : t("arraigoSegundaPage.hero.stats.requirement", "Proof of Prior Residency"),
      },
      {
        value: isRTL ? "سنتان تواجد" : "2 Years Stay",
        label: isRTL
          ? t("arraigoSegundaPage.hero.stats.presence", "سنتان إقامة مستمرة في إسبانيا")
          : t("arraigoSegundaPage.hero.stats.presence", "2 Years Continuous Presence in Spain"),
      },
      {
        value: isRTL ? "حق عمل كامل" : "Full Work Rights",
        label: isRTL
          ? t("arraigoSegundaPage.hero.stats.work", "تصريح عمل مباشر لحسابك أو لحساب الغير")
          : t("arraigoSegundaPage.hero.stats.work", "Direct Work Permit (Self or Employed)"),
      },
    ],
    [t, isRTL]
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
        image="/images/services/arraigo-segunda.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section with Hopeful Spain Residence Recovery Photo
         ───────────────────────────────────────────────────────────── */}
      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Asymmetric Hero Photo */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/arraigo-segunda.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_70%] rtl:scale-x-100 ltr:-scale-x-100 transition-transform duration-200"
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
              className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight  ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL
                ? "استعادة الإقامة — الفرصة الثانية"
                : "Spain Arraigo Segunda Oportunidad Legal Recovery"}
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
              <div
                id="alert"
                className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-2xl shadow-xs border border-orange-200/60"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#F15F22] shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider">
                    {t("arraigoSegundaPage.alert.title", "تنبيه قانوني — شروط إثبات الإقامة السابقة")}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {t(
                    "arraigoSegundaPage.alert.text",
                    "يشترط تقديم إثبات رسمي واضح يثبت حصولك على تصريح إقامة قانوني سابق صادر من وزارة الهجرة الإسبانية، مع خلو السجل الجنائي تماماً من أي ملاحقات أو جنح خلال السنوات الـ ٥ السابقة."
                  )}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts & Criteria Table ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "المعايير الرسمية لإقامة الفرصة الثانية"
                      : "Official Criteria for Arraigo Segunda Oportunidad"}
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
                        <div className="w-7 h-7 rounded-lg bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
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
                          <div className="w-8 h-8 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-sm sm:text-base text-[#032C48]">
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

              {/* ─── SECTION: Eligibility & Requirements ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "شروط الأهلية والوثائق المطلوبة"
                      : "Eligibility & Required Documents"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Previous Residency */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <RotateCcw className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-base text-[#032C48]">
                      {t("arraigoSegundaPage.eligibility.previous.title", "١. الإقامة السابقة والتواجد")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSegundaPage.eligibility.previous.had", "إثبات حيازة بطاقة إقامة قانونية إسبانية سابقة منتهية.")}</li>
                      <li>• {t("arraigoSegundaPage.eligibility.previous.presence", "سنتان إقامة مستمرة في إسبانيا مثبتة بالسكنى (Empadronamiento).")}</li>
                    </ul>
                  </div>

                  {/* Labor and Social Integration */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-base text-[#032C48]">
                      {t("arraigoSegundaPage.eligibility.integration.title", "٢. الاندماج وعقد العمل")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSegundaPage.eligibility.integration.contract", "عقد عمل رسمي أو مشروع تجاري مستقل يثبت الملاءة المالية.")}</li>
                      <li>• {t("arraigoSegundaPage.eligibility.integration.ties", "إثبات الروابط الاجتماعية أو الأسرية داخل إسبانيا.")}</li>
                    </ul>
                  </div>

                  {/* Clean Criminal Record */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-base text-[#032C48]">
                      {t("arraigoSegundaPage.eligibility.criminal.title", "٣. السجل الجنائي النظيف")}
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSegundaPage.eligibility.criminal.clean", "شهادة خلو سوابق جنائية مصدقة ومترجمة لآخر ٥ سنوات.")}</li>
                      <li>• {t("arraigoSegundaPage.eligibility.criminal.noDeportation", "ألا تكون خاضعاً لأي حظر دخول أو قرارات طرد قضائي.")}</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: 6-Step Application Roadmap ─── */}
              <div id="checklist" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {t("arraigoSegundaPage.steps.title", "خطوات وإجراءات استعادة الإقامة")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-3">
                  {steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4 hover:border-[#F15F22]/30 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-[#032C48] text-[#F15F22] font-black text-sm flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm sm:text-base text-[#032C48]">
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

              {/* ─── SECTION: Important Notes ─── */}
              <div id="notes" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {t("arraigoSegundaPage.notes.title", "إرشادات وملاحظات قانونية هامة")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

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
                      className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1.5"
                    >
                      <h4 className="font-bold text-sm sm:text-base text-[#032C48] flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22]" />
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
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {t("arraigoSegundaPage.faq.title", "الأسئلة الشائعة حول إقامة الفرصة الثانية")}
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
              <Sidebar isRTL={isRTL} t={t} currentLang={currentLang} />
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(ArraigoSegundaOportunidad);
