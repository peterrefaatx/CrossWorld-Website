import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Globe,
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
  BookOpen,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar matching NomadasDigitales aesthetic
const Sidebar = memo(({ isRTL, t, currentLang }) => {
  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.arraigoSocioformativo || "مرحباً، أود الاستفسار عن تسوية الوضع عن طريق التكوين المهني (Arraigo Socioformativo)"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: t("arraigoSocioformativoPage.sidebar.toc.whatIs", "ما هو Arraigo Socioformativo؟") },
    { id: "benefits", label: t("arraigoSocioformativoPage.sidebar.toc.benefits", "المزايا وحق العمل ٣٠ ساعة") },
    { id: "facts", label: t("arraigoSocioformativoPage.sidebar.toc.facts", "نظرة سريعة ومعايير ٢٠٢٦") },
    { id: "eligibility", label: t("arraigoSocioformativoPage.sidebar.toc.eligibility", "شروط الإقامة والدورات المؤهلة") },
    { id: "checklist", label: t("arraigoSocioformativoPage.sidebar.toc.checklist", "مراحل التسجيل والتقديم") },
    { id: "notes", label: t("arraigoSocioformativoPage.sidebar.toc.notes", "إرشادات الانتقال لإقامة عمل") },
    { id: "faq", label: t("arraigoSocioformativoPage.sidebar.toc.faq", "الأسئلة الشائعة") },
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
            {t("arraigoSocioformativoPage.sidebar.cta.title", "هل ترغب في تسوية وضعك بالدراسة؟")}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {t(
              "arraigoSocioformativoPage.sidebar.cta.desc",
              "نساعدك في اختيار الدورات المهنية المعتمدة رسمياً لدى مكاتب الهجرة وتجهيز ملفك لضمان القبول المباشر."
            )}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=arraigo-socioformativo`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span>{t("arraigoSocioformativoPage.sidebar.cta.button", "احجز إستشارتك المجانية")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>{t("arraigoSocioformativoPage.sidebar.cta.whatsapp", "تواصل عبر واتساب")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className="text-sm font-bold text-[#032C48] mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <span>{t("arraigoSocioformativoPage.sidebar.toc.title", "محتويات الدليل")}</span>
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

function ArraigoSocioformativo() {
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
        label: t("arraigoSocioformativoPage.hero.stats.validity", "صلاحية أولية قابلة للتمديد"),
      },
      {
        value: isRTL ? "تكوين مهني معتمد" : "Vocational FP",
        label: t("arraigoSocioformativoPage.hero.stats.requirement", "الالتزام بدورة تدريبية رسمية"),
      },
      {
        value: isRTL ? "سنتان إقامة" : "2 Years Stay",
        label: t("arraigoSocioformativoPage.hero.stats.presence", "إقامة مستمرة داخل إسبانيا"),
      },
      {
        value: isRTL ? "٣٠ ساعة عمل" : "30h Work Rights",
        label: t("arraigoSocioformativoPage.hero.stats.work", "تصريح عمل تلقائي أثناء الدراسة"),
      },
    ],
    [t, isRTL]
  );

  // Pillars / Benefits
  const pillars = useMemo(
    () => [
      {
        icon: GraduationCap,
        title: isRTL ? "تسوية نظامية عبر التعليم" : "Educational Regularization",
        desc: isRTL
          ? "الحصول على تصريح إقامة قانوني في إسبانيا دون الحاجة لعقد عمل فوري مسبق عند التقديم الأول."
          : "Obtain official legal residence in Spain without needing an immediate employment contract upfront.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل ٣٠ ساعة أسبوعياً" : "30h/Week Legal Work Rights",
        desc: isRTL
          ? "يمنحك التحديث القانوني الجديد تصريح عمل فوري متزامن حتى ٣٠ ساعة أسبوعياً بما لا يتعارض مع التدريب."
          : "Work legally up to 30 hours per week throughout your training under recent immigration reforms.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Award,
        title: isRTL ? "تحويل فوري لإقامة عمل" : "Direct Transition to Work Permit",
        desc: isRTL
          ? "بمجرد إتمام الدورة بنجاح والحصول على عرض عمل، تتحول الإقامة إلى إقامة وعمل لسنتين كاملتين."
          : "Seamlessly convert your residency to a 2-year work authorization upon course completion with a job offer.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: BookOpen,
        title: isRTL ? "اكتساب مهنة مطلوبة بالسوق" : "High-Demand Vocational Skills",
        desc: isRTL
          ? "شهادات كفاءة مهنية (Certificados de Profesionalidad) تعزز حظوظك في سوق العمل الإسباني والأوروبي."
          : "Gain official state-accredited qualifications matching high-demand occupations in Spain.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة بالشنغن" : "Schengen Visa-Free Mobility",
        desc: isRTL
          ? "تمنحك بطاقة TIE حرية السفر والتنقل عبر ٢٩ دولة في منطقة الشنغن الأوروبية دون قيود تأشيرة."
          : "Travel freely across 29 European Schengen member states with your official biometric TIE card.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: ShieldCheck,
        title: isRTL ? "طريق الإقامة الدائمة (٥ سنوات)" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحتسب فترات الإقامة والتكوين ضمن المسار التراكمي المؤهل للحصول على الإقامة الدائمة في إسبانيا."
          : "All residency time accumulates toward the 5-year requirement for Spanish permanent residence.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts
  const quickFacts = useMemo(
    () => [
      {
        label: t("arraigoSocioformativoPage.quickFacts.validity", "صلاحية الإقامة المبدئية"),
        value: t("arraigoSocioformativoPage.quickFacts.validityValue", "١٢ شهراً (قابلة للتمديد لسنة إضافية لاستكمال الدورة)"),
        icon: Calendar,
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.renewal", "التحويل بعد التخرج"),
        value: t("arraigoSocioformativoPage.quickFacts.renewalValue", "التحويل التلقائي لتصريح إقامة وعمل لسنتين كاملتين"),
        icon: FileCheck2,
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.presence", "مدة البقاء المطلوبة بإسبانيا"),
        value: t("arraigoSocioformativoPage.quickFacts.presenceValue", "سنتان متواصلتان على الأقل قبل تقديم الطلب"),
        icon: Clock,
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.work", "تصريح العمل الممنوح"),
        value: t("arraigoSocioformativoPage.quickFacts.workValue", "مسموح بالعمل حتى ٣٠ ساعة أسبوعياً مع التسجيل بالضمان الاجتماعي"),
        icon: Briefcase,
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t("arraigoSocioformativoPage.quickFacts.processingValue", "من شهرين إلى ٣ أشهر عبر منصة Mercurio الإلكترونية"),
        icon: Award,
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t("arraigoSocioformativoPage.quickFacts.locationValue", "من داخل إسبانيا حصراً لدى مكتب الهجرة بمقاطعتك"),
        icon: ShieldCheck,
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t("arraigoSocioformativoPage.steps.step1.title", "إثبات الإقامة لسنتين (Empadronamiento)"),
        desc: t("arraigoSocioformativoPage.steps.step1.desc", "جمع شهادات السكنى التاريخية والوثائق التي تثبت تواجدك المستمر في إسبانيا لمدة لا تقل عن سنتين."),
      },
      {
        title: t("arraigoSocioformativoPage.steps.step2.title", "اختيار التكوين المهني والالتزام بالدراسة"),
        desc: t("arraigoSocioformativoPage.steps.step2.desc", "توقيع التزام رسمي بالالتحاق بدورة تدريب مهني معتمدة من وزارة التعليم أو خدمات التشغيل العامة (SEPE)."),
      },
      {
        title: t("arraigoSocioformativoPage.steps.step3.title", "استخراج السجل الجنائي النظيف"),
        desc: t("arraigoSocioformativoPage.steps.step3.desc", "شهادة حسن السيرة والسلوك مصدقة ومترجمة محلفة للخلو من السوابق الجنائية لآخر ٥ سنوات."),
      },
      {
        title: t("arraigoSocioformativoPage.steps.step4.title", "إيداع الطلب والحصول على الموافقة"),
        desc: t("arraigoSocioformativoPage.steps.step4.desc", "رفع الملف لمكتب الهجرة؛ وبعد الموافقة، لديك مهلة ٣ أشهر للتسجيل الفعلي وبدء الدراسة."),
      },
      {
        title: t("arraigoSocioformativoPage.steps.step5.title", "التخرج والتحويل لتصريح عمل كامل"),
        desc: t("arraigoSocioformativoPage.steps.step5.desc", "بمجرد نيل شهادة إتمام التكوين وتقديم عقد عمل، يتم إصدار تصريح إقامة وعمل لسنتين."),
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("arraigoSocioformativoPage.faq.q1.q", "ما هي أنواع الدورات المهنية المقبولة في Arraigo Socioformativo؟"),
        a: t("arraigoSocioformativoPage.faq.q1.a", "يُشترط أن تكون دورات معتمدة رسمياً: شهادات الكفاءة المهنية (Certificados de Profesionalidad)، تدريب مهني نظامي (FP Grado Medio/Superior)، أو دورات معتمدة من وزارة العمل وSEPE."),
      },
      {
        q: t("arraigoSocioformativoPage.faq.q2.q", "هل يُسمح لي بالعمل أثناء فترة دراسة الدورة التدريبية؟"),
        a: t("arraigoSocioformativoPage.faq.q2.a", "نعم، بموجب التعديل الجديد، يحق للمقيم بموجب Arraigo Socioformativo العمل قانونياً حتى ٣٠ ساعة أسبوعياً، شريطة التوافق بين ساعات العمل وجدول المحاضرات."),
      },
      {
        q: t("arraigoSocioformativoPage.faq.q3.q", "ماذا يحدث إذا رسبت أو لم أستطع إتمام الدورة خلال سنة؟"),
        a: t("arraigoSocioformativoPage.faq.q3.a", "يمنحك القانون حق تمديد الإقامة لسنة إضافية (١٢ شهراً أخرى) إذا أثبتت استمرار دراستك أو الحاجة لفترة إضافية لإتمام الساعات التدريبية المقررة."),
      },
    ],
    [t]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "إقامة التدريب (Arraigo Socioformativo)" : "Arraigo Socioformativo Residency Spain",
        "serviceType": "Vocational Training & Residency Services",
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
          ? "دليل وخدمات تسوية الوضع القانوني في إسبانيا عبر التأهيل والتدريب المهني (Arraigo Socioformativo)."
          : "Legal and consulting services for residency regularization in Spain through certified vocational training.",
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
        titleKey="seo.arraigoSocioformativo.title"
        descriptionKey="seo.arraigoSocioformativo.description"
        image="/images/services/arraigo-socioformativo.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section with Modern Student / Training Workshop Photo
         ───────────────────────────────────────────────────────────── */}
      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Asymmetric Hero Photo */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/arraigo-socioformativo.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_65%] rtl:scale-x-100 ltr:-scale-x-100 transition-transform duration-200"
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
                ? "تسوية الوضع بالتكوين المهني"
                : "Spain Arraigo Socioformativo Vocational Residency"}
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

              {/* ─── SECTION: What is Arraigo Socioformativo? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "ما هي إقامة الجذور للتكوين المهني (Arraigo Socioformativo)؟"
                      : "What is Arraigo Socioformativo in Spain?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {t(
                      "arraigoSocioformativoPage.whatIs.intro1",
                      "أحدث تعديل قانون الهجرة الإسباني ثورة بإطلاق مسار 'Arraigo para la Formación'، والذي يتيح للأشخاص المتواجدين في إسبانيا لمدة سنتين متواصلتين تسوية وضعهم القانوني عبر الالتزام بدراسة برنامج تدريب مهني معتمد يخدم احتياجات سوق العمل الإسباني."
                    )}
                  </p>
                  <p className="text-[#032C48]/80">
                    {t(
                      "arraigoSocioformativoPage.whatIs.intro2",
                      "الميزة الجوهرية لهذا المسار تكمن في عدم الحاجة للبحث عن صاحب عمل أو عقد عمل مبدئي عند التقديم؛ إذ تُمنح الإقامة للدراسة مع تصريح عمل تلقائي حتى ٣٠ ساعة أسبوعياً، وبمجرد التخرج يصبح التحويل لإقامة عمل أمراً سهلاً ومضموناً."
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
                    {t("arraigoSocioformativoPage.alert.title", "تنبيه قانوني — حق العمل والمهل الرسمية")}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {t(
                    "arraigoSocioformativoPage.alert.text",
                    "بمجرد صدور الموافقة المبدئية على إقامتك، يمنحك مكتب الهجرة مهلة ٣ أشهر لإثبات التسجيل الرسمي الفعلي وبدء الدورة التدريبية. عدم التسجيل خلال هذه المدة يلغي التصريح الصادر."
                  )}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts & Criteria Table ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "المعايير الرسمية لإقامة Arraigo Socioformativo"
                      : "Official Socioformativo Criteria"}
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

              {/* ─── SECTION: Eligibility & Course Requirements ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "شروط القبول والدورات التكوينية المؤهلة"
                      : "Eligibility & Eligible Courses"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* General Requirements */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
                    <h3 className="font-bold text-base text-[#032C48] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#F15F22]" />
                      <span>{t("arraigoSocioformativoPage.eligibility.general.title", "الشروط العامة للمتقدم")}</span>
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSocioformativoPage.eligibility.general.notEU", "ألا تكون مواطناً في إحدى دول الاتحاد الأوروبي أو المنطقة الاقتصادية الأوروبية.")}</li>
                      <li>• {t("arraigoSocioformativoPage.eligibility.general.presence", "إثبات الإقامة المستمرة في إسبانيا لمدة سنتين (دون مغادرة تتجاوز ٩٠ يوماً).")}</li>
                      <li>• {t("arraigoSocioformativoPage.eligibility.general.training", "الالتزام الخطي بالالتحاق بدورة تدريب مهني نظامية تؤهل لشهادة رسمية.")}</li>
                    </ul>
                  </div>

                  {/* Legal and Criminal Requirements */}
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3.5">
                    <h3 className="font-bold text-base text-[#032C48] flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#F15F22]" />
                      <span>{t("arraigoSocioformativoPage.eligibility.criminal.title", "المتطلبات الجنائية والأمنية")}</span>
                    </h3>
                    <ul className="text-xs sm:text-sm text-[#032C48]/75 space-y-2 leading-relaxed">
                      <li>• {t("arraigoSocioformativoPage.eligibility.criminal.clean", "شهادة خلو سوابق جنائية من بلد المنشأ ومن إسبانيا للسنوات الـ ٥ الأخيرة.")}</li>
                      <li>• {t("arraigoSocioformativoPage.eligibility.criminal.noBan", "ألا تكون مسجلاً كشخص غير مرغوب فيه أو ممنوعاً من دخول منطقة الشنغن.")}</li>
                      <li>• {t("arraigoSocioformativoPage.eligibility.criminal.noDeportation", "ألا تكون خاضعاً لالتزام العودة أو أوامر طرد قضائي نافذة.")}</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: 5-Step Application Roadmap ─── */}
              <div id="checklist" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {t("arraigoSocioformativoPage.steps.title", "مراحل الحصول على إقامة Arraigo Socioformativo")}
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

              {/* ─── SECTION: Strategic Transition Rules ─── */}
              <div id="notes" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {t("arraigoSocioformativoPage.notes.title", "إرشادات وملاحظات قانونية هامة")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      title: isRTL ? "الغياب خارج إسبانيا" : "Absence Limit",
                      desc: t("arraigoSocioformativoPage.notes.outside", "يجب ألا تتجاوز فترات الغياب عن إسبانيا ٩٠ يوماً خلال السنتين السابقتين لطلبك."),
                    },
                    {
                      title: isRTL ? "جدية الحضور والتخرج" : "Attendance Proof",
                      desc: t("arraigoSocioformativoPage.notes.training", "يشترط إثبات الحضور والاجتياز الأكاديمي للدورة للحصول على الموافقة للتحويل إلى عمل."),
                    },
                    {
                      title: isRTL ? "ساعات العمل والتوافق" : "30h Compatibility",
                      desc: t("arraigoSocioformativoPage.notes.workLimit", "العمل مسموح به حتى ٣٠ ساعة أسبوعياً بشرط ألا يتعارض مطلقاً مع ساعات المحاضرات المقررة."),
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
                    {t("arraigoSocioformativoPage.faq.title", "الأسئلة الشائعة حول Arraigo Socioformativo")}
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

export default memo(ArraigoSocioformativo);
