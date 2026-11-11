import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Globe,
  Users,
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
  Wallet,
  Landmark,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar matching NomadasDigitales aesthetic
const Sidebar = memo(({ isRTL, t, currentLang }) => {
  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.nonLucrativa || "مرحباً، أود الاستفسار عن الإقامة غير الربحية في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: t("nonLucrativa.sidebar.toc.whatIs", "ما هي الإقامة غير الربحية؟") },
    { id: "benefits", label: t("nonLucrativa.sidebar.toc.benefits", "المزايا والحقوق القانونية") },
    { id: "facts", label: t("nonLucrativa.sidebar.toc.facts", "نظرة سريعة ومعايير ٢٠٢٦") },
    { id: "eligibility", label: t("nonLucrativa.sidebar.toc.eligibility", "شروط الملاءة المالية والدخل") },
    { id: "paths", label: t("nonLucrativa.sidebar.toc.paths", "مسار التقديم القنصلي") },
    { id: "notes", label: t("nonLucrativa.sidebar.toc.notes", "إرشادات وملاحظات قانونية") },
    { id: "guides", label: isRTL ? "أدلة وإرشادات الإقامة" : "Residency Guides" },
    { id: "faq", label: t("nonLucrativa.sidebar.toc.faq", "الأسئلة الشائعة") },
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
            {t("nonLucrativa.sidebar.cta.title", "هل ترغب في الاستقرار بإسبانيا؟")}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {t(
              "nonLucrativa.sidebar.cta.desc",
              "راجع كشوفات حسابك البنكي ومصادر دخلك السلبي مع خبرائنا المعتمدين لضمان قبول ملفك لدى القنصلية."
            )}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=non-lucrativa`}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-all duration-200 rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("nonLucrativa.sidebar.cta.button", "احجز إستشارتك المجانية")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all duration-200 rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("nonLucrativa.sidebar.cta.whatsapp", "تواصل عبر واتساب")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className={`text-sm font-bold text-[#032C48] mb-4 pb-2.5 border-b border-slate-100 flex items-center justify-between ${isRTL ? "font-cairo" : "font-heading"}`}>
          <span>{t("nonLucrativa.sidebar.toc.title", "محتويات الدليل")}</span>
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
        <div className={`flex items-center gap-2 font-bold text-sm text-[#032C48] pb-2 border-b border-slate-200/80 ${isRTL ? "font-cairo" : "font-heading"}`}>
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

function NonLucrativa() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  // 4 Key Metrics Data
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "١ سنة" : "1 Year",
        label: t("nonLucrativa.hero.stats.validity", "صلاحية أولية قابلة للتجديد"),
      },
      {
        value: isRTL ? "٢٨٬٨٠٠€ / سنة" : "€28,800 / yr",
        label: t("nonLucrativa.hero.stats.income", "الحد الأدنى للقدرة المالية (٤٠٠٪ IPREM)"),
      },
      {
        value: isRTL ? "٠٪ شرط عمل" : "0% Work Requirement",
        label: t("nonLucrativa.hero.stats.work", "استقرار قانوني دون الحاجة للعمل محلياً"),
      },
      {
        value: isRTL ? "٢٩ دولة" : "29 Nations",
        label: t("nonLucrativa.hero.stats.freedom", "حرية التنقل والإقامة في الشنغن"),
      },
    ],
    [t, isRTL]
  );

  // Pillars / Benefits
  const pillars = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "إقامة قانونية شاملة" : "Full Legal Residency",
        desc: isRTL
          ? "تمنحك بطاقة إقامة بيومترية رسمية (TIE) ورقم هوية أجنبي (NIE) للعيش والاستقرار الحر في أي مدينة إسبانية."
          : "Full residency status granting an official biometric TIE card and NIE for living anywhere in Spain.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Wallet,
        title: isRTL ? "الاعتماد على الدخل السلبي" : "Passive Income Reliance",
        desc: isRTL
          ? "مثالية لأصحاب المدخرات، المتقاعدين، والمستثمرين ذوي العوائد العقارية أو الاستثمارية دون اشتراط عمل."
          : "Ideal for retirees, savings holders, and investors with dividends, pensions, or rental income.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Users,
        title: isRTL ? "لم شمل الأسرة المتزامن" : "Family Reunification",
        desc: isRTL
          ? "إمكانية ضم الزوج/الزوجة والأطفال القُصَّر في نفس الطلب القنصلي والاستفادة من نظم التعليم الأوروبية."
          : "Include spouse and dependent children in the same visa application with full European school access.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية حركة أوروبية مطلقة" : "Schengen Visa-Free Mobility",
        desc: isRTL
          ? "السفر بدون تأشيرة والإقامة عبر ٢٩ دولة في منطقة الشنغن الأوروبية لأغراض السياحة والاستكشاف."
          : "Travel seamlessly without border visas across all 29 Schengen member states.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Award,
        title: isRTL ? "مسار الإقامة الدائمة والجنسية" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحتسب كامل سنوات الإقامة ضمن فترة الـ ٥ سنوات المؤهلة للحصول على الإقامة الدائمة (Larga Duración)."
          : "All residency years count toward the 5-year requirement for Spanish Permanent Residency.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Landmark,
        title: isRTL ? "إمكانية التحويل لإقامة عمل" : "Transition to Work Permit",
        desc: isRTL
          ? "بعد انقضاء السنة الأولى، يتيح لك القانون تعديل الإقامة إلى إقامة عمل لحسابك الخاص أو لحساب الغير."
          : "After year one, Spanish law permits modifying your residency to a full self-employed or employee work permit.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts
  const quickFacts = useMemo(
    () => [
      {
        label: t("nonLucrativa.quickFacts.validity", "صلاحية الإقامة المبدئية"),
        value: t("nonLucrativa.quickFacts.validityValue", "سنة واحدة تصدر عبر القنصلية"),
        icon: Calendar,
      },
      {
        label: t("nonLucrativa.quickFacts.renewal", "نظام التجديد"),
        value: t("nonLucrativa.quickFacts.renewalValue", "سنتان + سنتان حتى الوصول إلى الإقامة الدائمة (٥ سنوات)"),
        icon: FileCheck2,
      },
      {
        label: t("nonLucrativa.quickFacts.minIncome", "الحد الأدنى للملاءة المالية"),
        value: t("nonLucrativa.quickFacts.minIncomeValue", "٢٨٬٨٠٠€ سنوياً (٤٠٠٪ من مؤشر IPREM) + ٧٬٢٠٠€ لكل مرافق"),
        icon: DollarSign,
      },
      {
        label: t("nonLucrativa.quickFacts.work", "ممارسة العمل داخل إسبانيا"),
        value: t("nonLucrativa.quickFacts.workValue", "غير مسموح بالعمل التجاري أو الوظيفي المحلي خلال السنة الأولى"),
        icon: Briefcase,
      },
      {
        label: t("nonLucrativa.quickFacts.conversion", "تعديل الإقامة إلى عمل"),
        value: t("nonLucrativa.quickFacts.conversionValue", "متاح قانونياً بعد إتمام السنة الأولى بنجاح"),
        icon: Award,
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("nonLucrativa.faq.q1.q", "هل يمكنني العمل عن بُعد أثناء حيازة الإقامة غير الربحية؟"),
        a: t("nonLucrativa.faq.q1.a", "الهدف الأساسي للإقامة غير الربحية هو العيش دون الاعتماد على عمل؛ إذا كان لديك دخل من عمل عن بُعد منتظم، فإن مسار 'إقامة الرحل الرقميين' هو الخيار القانوني الأنسب والمخصص لك في إسبانيا."),
      },
      {
        q: t("nonLucrativa.faq.q2.q", "ما هو المبلغ المطلوب إثباته في الحساب البنكي؟"),
        a: t("nonLucrativa.faq.q2.a", "يُشترط إثبات ٤٠٠٪ من مؤشر IPREM سنوياً للمتقدم الرئيسي (ما يقارب ٢٨٬٨٠٠€) بالإضافة إلى ١٠٠٪ من IPREM (٧٬٢٠٠€) عن كل فرد إضافي من العائلة كوديعة بنكية أو كشوف دخل سلبي مستمر."),
      },
      {
        q: t("nonLucrativa.faq.q3.q", "هل يجب تقديم الطلب من القنصلية الإسبانية حصراً؟"),
        a: t("nonLucrativa.faq.q3.a", "نعم، يشترط قانون الهجرة تقديم طلب التأشيرة غير الربحية الأولية شخصياً في القنصلية الإسبانية المختصة بمحل إقامتك القانونية خارج إسبانيا، ولا يمكن التقديم عليها من داخل إسبانيا كسائح."),
      },
      {
        q: isRTL ? "هل يؤهل هذا المسار للحصول على الجنسية الإسبانية؟" : "Does this lead to Spanish nationality?",
        a: isRTL
          ? "نعم، سنوات الإقامة غير الربحية تُحتسب بالكامل كإقامة قانونية متواصلة، مما يمهد للحصول على الإقامة الدائمة بعد ٥ سنوات، ثم التقدم للجنسية الإسبانية وفق المدد المحددة لجنسيتك الأصلية."
          : "Yes. All years under the Non-Lucrative visa count as legal residency, qualifying you for 5-year Permanent Residency and eventual Spanish citizenship according to your country of origin.",
      },
    ],
    [t, isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "الإقامة غير الربحية في إسبانيا" : "Non-Lucrative Residency Spain",
        "serviceType": "Non-Lucrative Visa & Residency Services",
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
          ? "دليل وخدمات التقديم على تأشيرة الإقامة غير الربحية في إسبانيا للمتقاعدين وأصحاب الملاءة المالية."
          : "Complete legal consulting and application services for Spain's Non-Lucrative residency visa.",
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
        titleKey="seo.nonLucrativa.title"
        descriptionKey="seo.nonLucrativa.description"
        image="/images/services/non-lucrativa.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Full Serene Photo Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/non-lucrativa.jpg"
            alt="Spain Non-Lucrative Residency"
            className="w-full h-full object-cover object-[center_70%] transition-transform duration-200"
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
              {isRTL ? "الإقامة غير الربحية في إسبانيا" : "Spain Non-Lucrative Residency"}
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

              {/* ─── SECTION: What is Non-Lucrativa? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL
                      ? "ما هي الإقامة غير الربحية (Residencia No Lucrativa)؟"
                      : "What is the Non-Lucrative Residency?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {t(
                      "nonLucrativa.whatIs.intro1",
                      "تُعد الإقامة غير الربحية أحد أشهر وأعرق برامج الهجرة الرسمية في إسبانيا، وهي مصممة للمواطنين من خارج الاتحاد الأوروبي الراغبين في الاستقرار والعيش في إسبانيا دون ممارسة أي نشاط اقتصادي أو مهني محلي."
                    )}
                  </p>
                  <p className="text-[#032C48]/80">
                    {t(
                      "nonLucrativa.whatIs.intro2",
                      "يقوم البرنامج على إثبات قدرتك المالية الذاتية لتغطية نفقاتك المعيشية ونفقات عائلتك، سواء عبر مدخرات بنكية كافية أو مداخيل سلبية مستمرة من عقارات مؤجرة، محافظ استثمارية، أسهم، أو معاشات تقاعدية."
                    )}
                  </p>
                </div>

                {/* Target Audience Bento Cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-2">
                  {[
                    {
                      title: isRTL ? "أصحاب المدخرات البنكية" : "Savings Holders",
                      desc: isRTL ? "من يمتلكون رصيداً نقدياً كافياً في حساب بنكي يغطي نفقات الإقامة لعام كامل." : "Individuals possessing sufficient liquid bank balances to cover full annual expenses.",
                    },
                    {
                      title: isRTL ? "المستثمرون والعوائد السلبية" : "Passive Income Investors",
                      desc: isRTL ? "مداخيل مستمرة من أسهم، صكوك، عقارات مؤجرة، أو أرباح شركات لا تتطلب عملاً يومياً." : "Steady income from equities, rental properties, dividends, or commercial returns.",
                    },
                    {
                      title: isRTL ? "المتقاعدون وكبار السن" : "Retirees & Pensioners",
                      desc: isRTL ? "الراغبون في التمتع بجودة الحياة والمناخ المعتدل والرعاية الصحية في إسبانيا." : "Enjoying Mediterranean lifestyle, climate, culture, and high-quality European healthcare.",
                    },
                    {
                      title: isRTL ? "العائلات والأبناء" : "Families & Dependents",
                      desc: isRTL ? "توفير بيئة تعليمية راقية في المدارس والجامعات الإسبانية المرموقة لجميع أفراد الأسرة." : "Securing European education, safety, and stability for spouses and children.",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#F15F22]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className={`flex items-center gap-1.5 sm:gap-2.5 mb-1.5 sm:mb-2 font-bold text-[#032C48] text-xs sm:text-base leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#F15F22] shrink-0" />
                          <span>{item.title}</span>
                        </div>
                        <p className="text-[11px] sm:text-sm text-[#032C48]/75 leading-snug sm:leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Key Benefits Pillars ─── */}
              <div id="benefits" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.benefits.title", "أهم مزايا وحقوق الإقامة غير الربحية")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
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
                    {t("nonLucrativa.alert.title", "تنبيه قانوني هام حول شروط التقديم")}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {t(
                    "nonLucrativa.alert.text",
                    "يجب التقديم على التأشيرة غير الربحية حصراً عبر القنصلية الإسبانية في بلد إقامتك الأصلي قبل السفر. كما تشترط القوانين عدم ممارسة أي عمل تجاري محلي داخل إسبانيا طوال السنة الأولى، مع إمكانية طلب التعديل إلى إقامة عمل كاملة بعد انقضاء العام الأول."
                  )}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts & Criteria Table ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.quickFacts.title", "المعايير والبيانات الرسمية للإقامة غير الربحية")}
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

              {/* ─── SECTION: Financial & Legal Eligibility Breakdown ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.eligibility.title", "شروط الأهلية والقدرة المالية (معيار IPREM)")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {t(
                    "nonLucrativa.eligibility.intro",
                    "يحدد القانون الإسباني الحد الأدنى للقدرة المالية بناءً على المؤشر العام للدخل (IPREM)؛ حيث يُطلب إثبات ٤٠٠٪ من IPREM للمتقدم الرئيسي بالإضافة إلى ١٠٠٪ لكل فرد مرافق سنوياً."
                  )}
                </p>

                {/* Financial Table */}
                <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
                  <div className="grid grid-cols-2 bg-[#032C48] text-white text-xs sm:text-sm font-bold p-4">
                    <div className="text-right rtl:text-right ltr:text-left">
                      {t("nonLucrativa.eligibility.financial.tableHeaders.family", "فرد العائلة / المتقدم")}
                    </div>
                    <div className="text-center font-mono">
                      {t("nonLucrativa.eligibility.financial.tableHeaders.annual", "المبلغ السنوي المطلوب (IPREM)")}
                    </div>
                  </div>
                  {[
                    [t("nonLucrativa.eligibility.financial.rows.main", "المتقدم الرئيسي (٤٠٠٪ من IPREM)"), isRTL ? "٢٨٬٨٠٠€ سنوياً" : "€28,800 / year"],
                    [t("nonLucrativa.eligibility.financial.rows.spouse", "الزوج / الزوجة المرافق (١٠٠٪)"), isRTL ? "+ ٧٬٢٠٠€ سنوياً" : "+ €7,200 / year"],
                    [t("nonLucrativa.eligibility.financial.rows.child", "كل طفل أو معال إضافي (١٠٠٪)"), isRTL ? "+ ٧٬٢٠٠€ سنوياً" : "+ €7,200 / year"],
                  ].map((row, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-2 p-4 text-xs sm:text-sm items-center ${
                        i % 2 === 0 ? "bg-[#F8FAFC]" : "bg-white"
                      } border-b border-slate-100 last:border-b-0`}
                    >
                      <div className="font-semibold text-[#032C48]">{row[0]}</div>
                      <div className="text-center font-black text-[#F15F22] font-mono text-sm sm:text-base">
                        {row[1]}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 sm:p-6 bg-[#EEF4F8]/80 rounded-2xl border border-slate-200/60 text-xs sm:text-sm text-[#032C48]/80 leading-relaxed flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#F15F22] shrink-0 mt-0.5" />
                  <p>
                    {t(
                      "nonLucrativa.eligibility.financial.tip",
                      "يمكن إثبات الملاءة المالية إما من خلال رصيد مصرفي مودع يغطي إجمالي المبلغ السنوي المطلوب، أو عبر إثبات دخل شهري متكرر منتظم (كعائد إيجارات أو أرباح استثمارية أو تقاعد) لا يتطلب عملاً نشطاً."
                    )}
                  </p>
                </div>

                {/* Basic Legal Checklist */}
                <div className="space-y-3 pt-2">
                  <h3 className={`text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.eligibility.basic.title", "المتطلبات والوثائق القانونية الأساسية")}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      t("nonLucrativa.eligibility.basic.passport", "جواز سفر ساري المفعول لمدة لا تقل عن عام كامل"),
                      t("nonLucrativa.eligibility.basic.income", "كشوف حساب بنكية رسمية تثبت الملاءة المالية المعتمدة"),
                      t("nonLucrativa.eligibility.basic.insurance", "تأمين صحي إسباني شامل ومطابق بدون نسب تحمل (Sin Copago)"),
                      t("nonLucrativa.eligibility.basic.criminal", "شهادة حسن سيرة وسلوك جنائية مصدقة ومترجمة ومحلفة"),
                      t("nonLucrativa.eligibility.basic.medical", "شهادة طبية رسمية تثبت الخلو من الأمراض السارية (قواعد الصحة ٢٠٠٥)"),
                      isRTL ? "سداد الرسوم الإدارية القنصلية وتعبئة النماذج الرسمية" : "Consular fee settlement and official application forms",
                    ].map((doc, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-start gap-2.5 text-xs sm:text-sm text-[#032C48]/85"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                        <span>{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Application Pathway ─── */}
              <div id="paths" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.paths.title", "مسار وإجراءات التقديم")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="p-8 bg-gradient-to-br from-[#124570] via-[#165282] to-[#0F3C62] text-white rounded-2xl shadow-xl relative overflow-hidden border-0">
                  <div
                    className="absolute -bottom-12 -right-12 rtl:-left-12 rtl:right-auto w-48 h-48 opacity-10 pointer-events-none"
                    aria-hidden="true"
                  >
                    <img
                      src="/images/logostencil.svg"
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="relative z-10 space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-[#F15F22] text-white rounded-md shadow-2xs">
                      {t("nonLucrativa.paths.only.label", "المسار القنصلي الإلزامي")}
                    </span>
                    <h3 className={`text-xl sm:text-2xl font-bold text-white leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {t("nonLucrativa.paths.only.title", "التقديم المباشر عبر القنصلية الإسبانية")}
                    </h3>
                    <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                      {t(
                        "nonLucrativa.paths.only.desc",
                        "يتم تقديم الملف والمستندات شخصياً في القنصلية الإسبانية المختصة بمقر إقامتك. بعد دراسة الملف والموافقة (خلال شهر إلى ٣ أشهر)، يتم إصدار تأشيرة دخول لإسبانيا لمدة ٩٠ يوماً، وتتوجه إلى إسبانيا لأخذ البصمات واستلام بطاقة الإقامة البيومترية الرسمية (TIE) لمدة عام كامل."
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Strategic Notes & Rules ─── */}
              <div id="notes" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.notes.title", "إرشادات وملاحظات قانونية هامة")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      title: isRTL ? "شرط عدم العمل المحلي" : "No Local Employment",
                      desc: t("nonLucrativa.notes.noWork", "لا يُسمح بممارسة أي عمل تجاري أو وظيفي بعقد محلي داخل إسبانيا خلال السنة الأولى."),
                    },
                    {
                      title: isRTL ? "إمكانية التعديل لعمل" : "Permit Modification",
                      desc: t("nonLucrativa.notes.conversion", "يحق لك قانونياً التقدم بطلب تعديل الإقامة إلى إقامة عمل بعد انقضاء العام الأول من الإقامة."),
                    },
                    {
                      title: isRTL ? "الحفاظ على الملاءة للتجديد" : "Renewal Criteria",
                      desc: t("nonLucrativa.notes.maintain", "عند تجديد الإقامة لسنتين إضافيتين، يجب إثبات توفر ضعف المبلغ السنوي لتغطية فترة السنتين."),
                    },
                    {
                      title: isRTL ? "الإقامة الدائمة والجنسية" : "Permanent Stay",
                      desc: t("nonLucrativa.notes.permanent", "إتمام ٥ سنوات متصلة يؤهلك للإقامة الدائمة الأوروبية ويسهل مسار التقدم للحصول على الجنسية الإسبانية."),
                    },
                  ].map((note, idx) => (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-[#F15F22]/30 transition-all duration-200 space-y-1.5"
                    >
                      <h4 className={`font-bold text-sm sm:text-base text-[#032C48] flex items-center gap-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                        <span className="w-2 h-2 rounded-full bg-[#F15F22]" />
                        <span>{note.title}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                        {note.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
              <div id="guides" className="scroll-mt-28 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {isRTL ? "أدلة وإرشادات شاملة للإقامة غير الربحية" : "Comprehensive Non-Lucrative Residency Guides"}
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                  {[
                    {
                      slug: "non-lucrative-visa-spain-requirements-iprem-2026",
                      tag: isRTL ? "الشروط و IPREM" : "Requirements & IPREM",
                      title: isRTL
                        ? "الدليل الكامل لشروط الإقامة غير الربحية 2026: حساب مؤشر IPREM والدخل السلبي"
                        : "Complete Non-Lucrative Requirements 2026: IPREM & Passive Income",
                      desc: isRTL
                        ? "حساب الـ 400% من IPREM (28,800€ للمتقدم)، مصادر الدخل السلبي المقبولة، وإثبات الثروة."
                        : "Calculating the 400% IPREM (€28,800 threshold), eligible passive income, and wealth proof.",
                    },
                    {
                      slug: "non-lucrative-vs-digital-nomad-visa-spain-comparison",
                      tag: isRTL ? "مقارنة البرامج" : "Program Comparison",
                      title: isRTL
                        ? "مقارنة حاسمة: الإقامة غير الربحية أم فيزا الرحل الرقميين؟ أيهما تختار؟"
                        : "Crucial Comparison: Non-Lucrative vs. Digital Nomad Visa in Spain",
                      desc: isRTL
                        ? "الفروق الجوهرية في حق العمل، الضرائب وقانون بيكهام، والتقديم القنصلي مقابل التقديم الداخلي."
                        : "Key differences in work rights, taxation, Beckham Law, and consular vs. in-Spain application.",
                    },
                    {
                      slug: "renewal-non-lucrative-visa-spain-convert-work-permit",
                      tag: isRTL ? "التجديد والتحويل لعمل" : "Renewals & Work Conversion",
                      title: isRTL
                        ? "تجديد الإقامة غير الربحية وتحويلها إلى إقامة عمل: كيف تنتقل لسوق العمل؟"
                        : "Renewing Non-Lucrative Residency & Converting to a Work Permit",
                      desc: isRTL
                        ? "شروط التجديد لسنتين، وكيفية التحويل بعد العام الأول إلى عمل كموظف أو ريادي دون مغادرة إسبانيا."
                        : "2-year renewal rules and transitioning to employee or self-employed status after Year 1.",
                    },
                  ].map((guide, idx) => (
                    <Link
                      key={idx}
                      to={`/${currentLang}/article/${guide.slug}/`}
                      className="group flex flex-col justify-between p-5 bg-white rounded-2xl border border-slate-200/80 hover:border-[#F15F22] hover:shadow-md transition-all duration-200"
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
                        <p className="text-xs sm:text-[13px] text-[#032C48]/70 leading-relaxed line-clamp-3">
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
                  <h2 className={`text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("nonLucrativa.faq.title", "الأسئلة الشائعة حول الإقامة غير الربحية")}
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

export default memo(NonLucrativa);
