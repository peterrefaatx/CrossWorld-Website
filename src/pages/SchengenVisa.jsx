import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  Plane,
  Hotel,
  FileText,
  Stamp,
  BadgeCheck,
  ClipboardList,
  Building2,
  CreditCard,
  Banknote,
  Camera,
  Fingerprint,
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

function SchengenVisa() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("schengenVisa", isRTL);

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة" : "Overview" },
      { id: "benefits", label: isRTL ? "محتويات الباقة" : "Package scope" },
      { id: "documents", label: isRTL ? "المستندات المطلوبة" : "Required docs" },
      { id: "process", label: isRTL ? "خطوات العمل" : "Our process" },
      { id: "facts", label: isRTL ? "معلومات سريعة" : "Quick facts" },
      { id: "notes", label: isRTL ? "ملاحظات مهمة" : "Key tips" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
      { id: "guides", label: isRTL ? "الأدلة الكاملة" : "Guides library" },
    ],
    [isRTL]
  );

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: isRTL ? "جهّز ملفك بثقة" : "Prepare Your File with Confidence",
      ctaDesc: isRTL
        ? "فريق متخصص يجهز لك ملف شنغن احترافي ومتكامل يعزّز فرص قبولك ويغنيك عن التعقيدات."
        : "Our specialized team prepares a professional, complete Schengen dossier that maximizes your approval chances.",
      ctaLabel: isRTL ? "ابدأ تجهيز ملفك الآن" : "Start Your File Now",
      ctaTo: `/${currentLang}/contact/?service=schengen-visa`,
      whatsappUrl,
      whatsappLabel: isRTL ? "تواصل عبر واتساب" : "Chat on WhatsApp",
      timeframeLabel: isRTL ? "٣–٥ أيام عمل" : "3–5 business days",
    }),
    [currentLang, whatsappUrl, isRTL]
  );

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "٢٩ دولة" : "29 Countries" },
      { value: isRTL ? "ملف متكامل" : "Full Dossier" },
      { value: isRTL ? "من مصر" : "Egypt Residents" },
      { value: isRTL ? "كافة الأغراض" : "All Visas" },
    ],
    [isRTL]
  );

  // Package inclusions
  const packageItems = useMemo(
    () => [
      {
        icon: ClipboardList,
        title: isRTL ? "تعبئة استمارة التقديم الرسمية" : "Official Application Form",
        desc: isRTL
          ? "تعبئة دقيقة واحترافية لاستمارة تأشيرة شنغن الموحدة مع مراجعة كل بيان قبل التقديم."
          : "Precise professional completion of the unified Schengen visa application form with thorough review.",
      },
      {
        icon: Plane,
        title: isRTL ? "حجوزات الطيران المبدئية المعتمدة" : "Verified Flight Reservations",
        desc: isRTL
          ? "حجوزات طيران مبدئية مؤكدة ومعتمدة لغرض التأشيرة (ذهاب وعودة) دون الحاجة لشراء التذاكر مسبقاً."
          : "Confirmed preliminary flight reservations (round-trip) accepted by consulates without upfront ticket purchase.",
      },
      {
        icon: Hotel,
        title: isRTL ? "حجوزات الفنادق المؤكدة" : "Confirmed Hotel Reservations",
        desc: isRTL
          ? "حجوزات فندقية مؤكدة تغطي كامل فترة الإقامة المطلوبة ومطابقة لخطة الرحلة المقدمة."
          : "Confirmed hotel bookings covering your entire stay, matched to your submitted travel itinerary.",
      },
      {
        icon: FileText,
        title: isRTL ? "خطاب التغطية وخطة الرحلة" : "Cover Letter & Travel Itinerary",
        desc: isRTL
          ? "صياغة خطاب تغطية احترافي مخصص يبرز الغرض من السفر وروابط العودة لمصر، مع خطة رحلة يومية مفصّلة."
          : "Professional personalized cover letter highlighting travel purpose and ties to Egypt, plus a detailed day-by-day itinerary.",
      },
      {
        icon: BadgeCheck,
        title: isRTL ? "تدقيق ومراجعة الملف الكامل" : "Full Dossier Review & Audit",
        desc: isRTL ? (
          <>
            مراجعة شاملة ودقيقة لكل مستنداتك (كشف حساب بنكي، خطاب <bdi dir="ltr">HR</bdi>، سجل تجاري،
            بطاقة ضريبية) لضمان التناسق والاكتمال قبل التقديم.
          </>
        ) : (
          "Thorough review of all your documents (bank statements, HR letter, commercial register, tax card) ensuring consistency and completeness."
        ),
      },
    ],
    [isRTL]
  );

  // Documents required from the client
  const requiredDocs = useMemo(
    () => [
      {
        icon: Stamp,
        title: isRTL ? "جواز السفر" : "Passport",
        desc: isRTL
          ? "ساري لمدة ٣ أشهر على الأقل بعد تاريخ العودة، به صفحتان فارغتان على الأقل."
          : "Valid for at least 3 months beyond return date, with at least 2 blank pages.",
      },
      {
        icon: Camera,
        title: isRTL ? "صور شخصية" : "Personal Photos",
        desc: isRTL
          ? "٢ صورة بيومترية حديثة بخلفية بيضاء مطابقة لمواصفات الشنغن (٣.٥ × ٤.٥ سم)."
          : "2 recent biometric photos with white background per Schengen specs (3.5 × 4.5 cm).",
      },
      {
        icon: Banknote,
        title: isRTL ? "كشف حساب بنكي" : "Bank Statement",
        desc: isRTL
          ? "كشف حساب بنكي لآخر ٦ أشهر مختوم من البنك يثبت الملاءة المالية الكافية."
          : "6-month bank statement stamped by your bank proving sufficient financial means.",
      },
      {
        icon: Building2,
        title: isRTL ? "إثبات الوضع الوظيفي" : "Employment Proof",
        desc: isRTL ? (
          <>
            خطاب <bdi dir="ltr">HR</bdi> معتمد من جهة العمل يوضح المسمى الوظيفي والراتب وتاريخ
            الالتحاق والإجازة الممنوحة.
          </>
        ) : (
          "HR letter from employer stating job title, salary, joining date, and approved leave."
        ),
      },
      {
        icon: CreditCard,
        title: isRTL ? "لأصحاب الأعمال الحرة" : "For Self-Employed",
        desc: isRTL
          ? "السجل التجاري والبطاقة الضريبية ومستخرج حديث من التأمينات الاجتماعية."
          : "Commercial register, tax card, and recent social insurance extract.",
      },
      {
        icon: Fingerprint,
        title: isRTL ? "تأشيرات شنغن سابقة (إن وجدت)" : "Previous Schengen Visas (if any)",
        desc: isRTL
          ? "صورة من أي تأشيرات شنغن أو تأشيرات أوروبية سابقة لتعزيز الملف."
          : "Copy of any previous Schengen or European visas to strengthen your file.",
      },
    ],
    [isRTL]
  );

  // Process steps
  const processSteps = useMemo(
    () => [
      {
        title: isRTL ? "التواصل والإستشارة المجانية" : "Free Consultation",
        desc: isRTL
          ? "تواصل معنا عبر الواتساب أو نموذج التواصل وأخبرنا بالدولة والغرض من السفر وموعد الرحلة المتوقع."
          : "Contact us via WhatsApp or our form. Share your target country, travel purpose, and expected dates.",
      },
      {
        title: isRTL ? "إرسال المستندات الأساسية" : "Submit Your Documents",
        desc: isRTL
          ? "أرسل لنا صوراً واضحة من جواز السفر وكشف الحساب البنكي وإثبات العمل وبقية الأوراق المطلوبة."
          : "Send us clear copies of your passport, bank statement, employment proof, and other required documents.",
      },
      {
        title: isRTL ? "تجهيز الملف الاحترافي" : "Professional File Preparation",
        desc: isRTL
          ? "نقوم بتجهيز ملفك الكامل: حجوزات الطيران والفنادق، خطاب التغطية، خطة الرحلة، وتعبئة الاستمارة."
          : "We prepare your complete dossier: flights, hotels, cover letter, itinerary, and application form.",
      },
      {
        title: isRTL ? "مراجعة نهائية وتسليم" : "Final Review & Delivery",
        desc: isRTL ? (
          <>
            مراجعة شاملة للملف بالكامل ثم تسليمه لك جاهزاً ومنظماً للتقديم في مركز التأشيرات (
            <bdi dir="ltr">BLS / VFS / TLS</bdi>).
          </>
        ) : (
          "Full review of the complete file, then delivered to you organized and ready for submission at the visa center (BLS / VFS / TLS)."
        ),
      },
    ],
    [isRTL]
  );

  // Quick Facts Ledger
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "مدة التأشيرة القصوى" : "Max Visa Duration",
        value: isRTL ? "90 / 180 يوماً" : "90 / 180 days",
        note: isRTL ? "٩٠ يوماً خلال ١٨٠ يوم" : "90 days within 180 days",
      },
      {
        label: isRTL ? "التأمين الطبي المطلوب" : "Insurance Required",
        value: isRTL ? "30,000 €" : "€30,000",
        dir: "ltr",
        note: isRTL ? "تغطية لا تقل عن ٣٠,٠٠٠€" : "Minimum €30,000 coverage",
      },
      {
        label: isRTL ? "مدة دراسة الطلب" : "Processing Time",
        value: isRTL ? "15 يوم عمل" : "15 working days",
        note: isRTL ? "١٥ يوم عمل تقريباً" : "Approx. 15 working days",
      },
      {
        label: isRTL ? "أنواع التأشيرة المتاحة" : "Visa Types",
        value: isRTL ? "3 أغراض" : "3 categories",
        note: isRTL ? "سياحية • أعمال • زيارة عائلية" : "Tourist • Business • Family Visit",
      },
      {
        label: isRTL ? "مراكز التقديم في مصر" : "Visa Centers in Egypt",
        value: "BLS · VFS · TLS",
        dir: "ltr",
        note: isRTL ? "BLS • VFS Global • TLScontact" : "BLS • VFS Global • TLScontact",
      },
      {
        label: isRTL ? "الدول الأكثر طلباً" : "Most Requested Countries",
        value: isRTL ? "29 دولة" : "29 countries",
        note: isRTL ? "إسبانيا • إيطاليا • فرنسا • ألمانيا" : "Spain • Italy • France • Germany",
      },
    ],
    [isRTL]
  );

  // Important Notes
  const importantNotes = useMemo(
    () => [
      isRTL
        ? "ابدأ تجهيز ملفك قبل موعد السفر بشهر ونصف إلى شهرين على الأقل لضمان حجز موعد مناسب في مركز التأشيرات."
        : "Start preparing your file at least 6-8 weeks before your travel date to secure a suitable visa center appointment.",
      isRTL
        ? "تأكد من أن كشف حسابك البنكي يظهر حركة منتظمة وليس إيداعات مفاجئة كبيرة قبل التقديم مباشرة."
        : "Ensure your bank statement shows regular activity, not large sudden deposits right before application.",
      isRTL
        ? "احتفظ بنسخ أصلية ورقمية من كل مستند مقدم. القنصلية قد تطلب أصل أي وثيقة."
        : "Keep both original and digital copies of every submitted document. The consulate may request originals.",
      isRTL
        ? "في حال زيارة أكثر من دولة شنغن، قدّم على قنصلية الدولة التي ستقضي فيها أطول فترة (وليس الدولة الأولى في خط سيرك)."
        : "When visiting multiple Schengen countries, apply at the consulate of the country where you'll spend the longest period (not the first country in your itinerary).",
      isRTL
        ? "إذا كان لديك تاريخ سفر سابق لدول شنغن، أرفق صور التأشيرات السابقة لأنها تعزز ملفك بشكل كبير."
        : "If you have previous Schengen travel history, include copies of past visas since they strengthen your file.",
    ],
    [isRTL]
  );

  // Related Guides
  const relatedGuides = useMemo(
    () => [
      {
        slug: "reasons-schengen-visa-rejection-egypt-solutions",
        tag: isRTL ? "أسباب الرفض والتظلمات" : "Rejections & Appeals",
        title: isRTL ? (
          <>
            أسباب رفض تأشيرة شنغن من مصر: شرح البندين <bdi dir="ltr">10</bdi> و{" "}
            <bdi dir="ltr">13</bdi> وكيفية تقديم تظلم ناجح
          </>
        ) : (
          "Schengen Visa Refusal from Egypt: Clauses 10 & 13 and Successful Appeals"
        ),
        desc: isRTL
          ? "تفكيك أسباب الشك القنصلي، إثبات الروابط بمصر، وصياغة التظلم الرسمي للقنصل العام."
          : "Understanding consular doubt reasons, proving ties to Egypt, and submitting legal appeals.",
      },
      {
        slug: "bank-statement-schengen-visa-egypt-guide-2026",
        tag: isRTL ? "الحساب البنكي والملاءة" : "Bank Statements",
        title: isRTL ? (
          <>
            دليل إعداد كشف الحساب البنكي لتأشيرة شنغن من مصر: شروط الحركة والحد الأدنى{" "}
            <bdi dir="ltr">2026</bdi>
          </>
        ) : (
          "Bank Statement Guide for Schengen Egypt: Financial Movement & 2026 Minimums"
        ),
        desc: isRTL ? (
          <>
            حساب الحد الأدنى لليوم (<bdi dir="ltr">113.40€</bdi>)، تجنب فخ الإيداع المفاجئ، وضوابط
            كشف الـ <bdi dir="ltr">6</bdi> أشهر.
          </>
        ) : (
          "Calculating the €113.40 daily requirement, avoiding lump-sum red flags, and 6-month rules."
        ),
      },
    ],
    [isRTL]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: isRTL ? "هل تضمنون الحصول على التأشيرة؟" : "Do you guarantee visa approval?",
        a: isRTL
          ? "لا يمكن لأي جهة ضمان قرار القنصلية لأنه قرار سيادي. ما نضمنه هو تجهيز ملف احترافي ومتكامل بأعلى المعايير يزيد فرص القبول بشكل كبير ويتجنب أسباب الرفض الشائعة."
          : "No entity can guarantee a consular decision as it's a sovereign matter. What we guarantee is a professional, complete dossier prepared to the highest standards that significantly increases approval chances and avoids common rejection reasons.",
      },
      {
        q: isRTL ? "هل يمكنني التقديم لأي دولة شنغن؟" : "Can I apply for any Schengen country?",
        a: isRTL
          ? "نعم، نجهز ملفات لجميع دول الشنغن الـ ٢٩. نحدد القنصلية المناسبة بناءً على وجهتك الرئيسية أو أطول فترة إقامة في حال زيارة عدة دول."
          : "Yes, we prepare files for all 29 Schengen countries. We identify the appropriate consulate based on your main destination or longest stay in case of multi-country visits.",
      },
      {
        q: isRTL ? "كم تستغرق عملية تجهيز الملف؟" : "How long does file preparation take?",
        a: isRTL
          ? "عادةً من ٣ إلى ٥ أيام عمل بعد استلام جميع مستنداتك. ننصح بالتواصل معنا قبل موعد السفر بشهر ونصف على الأقل لضمان حجز الموعد في الوقت المناسب."
          : "Usually 3-5 business days after receiving all your documents. We recommend contacting us at least 6 weeks before your travel date to ensure timely appointment booking.",
      },
      {
        q: isRTL ? "هل حجوزات الطيران والفنادق حقيقية؟" : "Are the flight and hotel reservations real?",
        a: isRTL
          ? "نعم، هي حجوزات مبدئية مؤكدة ومعتمدة من شركات الطيران والفنادق ومقبولة من القنصليات. ليست مجرد صور أو تأكيدات وهمية."
          : "Yes, they are confirmed preliminary reservations verified by airlines and hotels and accepted by consulates. Not fake confirmations or screenshots.",
      },
      {
        q: isRTL ? "ماذا لو تم رفض التأشيرة؟" : "What if my visa gets rejected?",
        a: isRTL
          ? "في حالة الرفض، نراجع خطاب الرفض معك مجاناً ونحدد أسباب الرفض ونقدم استشارة حول إمكانية الاستئناف أو إعادة التقديم مع تعزيز الملف."
          : "In case of rejection, we review the refusal letter with you free of charge, identify the rejection reasons, and advise on appeal possibilities or reapplication with a strengthened file.",
      },
      {
        q: isRTL ? "هل الخدمة متاحة لغير المقيمين في مصر؟" : "Is the service available outside Egypt?",
        a: isRTL
          ? "حالياً الخدمة متخصصة ومتاحة للمقيمين والمواطنين في جمهورية مصر العربية فقط، حيث أن متطلبات كل قنصلية تختلف حسب البلد. نخطط للتوسع لدول أخرى قريباً."
          : "Currently the service is specialized and available only for residents and citizens of Egypt, as each consulate's requirements vary by country. We plan to expand to other countries soon.",
      },
    ],
    [isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL ? "تجهيز ملف تأشيرة شنغن من مصر" : "Schengen Visa File Preparation from Egypt",
        serviceType: "Schengen Visa Application Preparation",
        provider: {
          "@type": "Organization",
          name: "CrossWorld",
          url: "https://www.crossworldspain.com",
        },
        areaServed: {
          "@type": "Country",
          name: "Egypt",
        },
        description: isRTL
          ? "خدمة تجهيز ملف تأشيرة شنغن الاحترافي من مصر لجميع دول الشنغن. تشمل الحجوزات وخطاب التغطية وتدقيق المستندات."
          : "Professional Schengen visa file preparation service from Egypt for all Schengen countries. Includes reservations, cover letter, and document review.",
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

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.schengenVisa.title"
        descriptionKey="seo.schengenVisa.description"
        image="/images/services/card-schengen-egypt.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "تأشيرة شنغن" : "Schengen Visa"}
        title={isRTL ? "تأشيرة شنغن من مصر" : "Schengen Visa Preparation"}
        subtitle={
          isRTL
            ? "تجهيز ومراجعة ملف تأشيرة شنغن للمقيمين والمواطنين في جمهورية مصر العربية."
            : "Complete Schengen visa file preparation for residents and citizens in Egypt."
        }
        imageSrc="/images/services/hero-schengen-egypt.webp"
        imageAlt={isRTL ? "تجهيز ملف تأشيرة شنغن من مصر" : "Schengen Visa Preparation"}
        objectPosition="66% 74%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ─── SECTION: What is this service? ─── */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "ما هي خدمة تجهيز ملف الشنغن؟" : "What is Schengen File Preparation?"}
            isRTL={isRTL}
          />

          <div
            className="max-w-[66ch] text-base sm:text-[17px] text-[#334155] leading-[1.8] space-y-4"
            style={{ textWrap: "pretty" }}
          >
            <p>
              {isRTL
                ? "خدمة متخصصة لتجهيز ملف تأشيرة شنغن من مصر لأي دولة أوروبية في منطقة الشنغن. نتولى إعداد كل ما يلزم من حجوزات الطيران والفنادق والتأمين الطبي وخطاب التغطية والاستمارة الرسمية، مع مراجعة كاملة لجميع مستنداتك لتجهيز ملف قوي ومقنع."
                : "A focused, specialized service for preparing Schengen visa files from Egypt for any European country in the Schengen zone. We handle everything from flight and hotel reservations to medical insurance, cover letter, and official form, with thorough review of all your documents to prepare a clear, convincing dossier."}
            </p>
            <p>
              {isRTL
                ? "مع تزايد نسب الرفض بسبب أخطاء شائعة في تجهيز الأوراق، كعدم تناسق كشف الحساب مع خطة الرحلة أو غياب خطاب التغطية المقنع أو نقص المستندات، نوفر لك ملفاً احترافياً كاملاً يعكس جدية طلبك ويعالج كافة الثغرات التي تؤدي للرفض."
                : "With rising rejection rates due to common file preparation mistakes, such as bank statement mismatches with your travel plan, weak cover letters, or incomplete documentation, we provide a complete, structured dossier that reflects your travel intent clearly and fixes every common refusal gap."}
            </p>
            <p>
              {isRTL
                ? "الخدمة متاحة لجميع أنواع تأشيرات شنغن: السياحية، وزيارة العائلة أو الأصدقاء (مع أو بدون دعوة)، وتأشيرة الأعمال والمؤتمرات. نخدم المواطنين والمقيمين في مصر من القاهرة والإسكندرية وكافة المحافظات."
                : "The service covers all Schengen visa types: tourism, family/friend visits (with or without invitation), and business/conference visas. We serve citizens and residents in Egypt from Cairo, Alexandria, and all governorates."}
            </p>
          </div>
        </div>

        {/* ─── SECTION: Package Inclusions ─── */}
        <div id="benefits" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "ماذا تشمل الباقة الشاملة؟" : "What Does the Full Package Include?"}
            isRTL={isRTL}
          />

          <OpenBenefitsList items={packageItems} />

          <CalmNotice
            id="alert"
            isRTL={isRTL}
            title={isRTL ? "تنويه قانوني شفاف" : "Transparent Legal Disclaimer"}
            text={
              isRTL
                ? "نضمن تجهيز ملف تأشيرة احترافي ومتكامل بأعلى معايير القبول. قرار منح التأشيرة أو رفضها هو قرار سيادي خاص بالقنصلية ولا يمكن لأي جهة التحكم فيه. ملفنا المحترف يعزّز فرصك بشكل كبير ويتجنب أسباب الرفض الشائعة."
                : "We guarantee a professional, complete visa dossier prepared to the highest acceptance standards. The decision to grant or deny a visa is a sovereign consular decision that no entity can control. Our professional dossier significantly boosts your chances and avoids common rejection reasons."
            }
          />
        </div>

        {/* ─── SECTION: Documents Required ─── */}
        <div id="documents" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "المستندات المطلوبة منك" : "Documents You Need to Provide"}
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {requiredDocs.map((doc) => {
              const Icon = doc.icon;
              return (
                <div
                  key={doc.title}
                  className="p-4 sm:p-5 bg-[#F8FAFC] rounded-lg flex items-start gap-3.5"
                >
                  <span className="w-9 h-9 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h3 className={`text-sm sm:text-[15px] font-bold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {doc.title}
                    </h3>
                    <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                      {doc.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── SECTION: Our Process Steps ─── */}
        <div id="process" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "خطوات العمل" : "Our Process"}
            isRTL={isRTL}
          />

          <DossierStepsList steps={processSteps} isRTL={isRTL} />

          <ServiceMobileCta
            title={isRTL ? "جاهز لبدء تجهيز ملفك؟" : "Ready to start your file?"}
            desc={
              isRTL
                ? "أرسل وجهتك وتاريخ سفرك المتوقع ليراجع فريقنا متطلبات قنصليتك."
                : "Share your destination and travel dates so our team can confirm consular requirements."
            }
            ctaLabel={isRTL ? "ابدأ تجهيز ملفك الآن" : "Start Your File Now"}
            ctaTo={`/${currentLang}/contact/?service=schengen-visa`}
            whatsappUrl={whatsappUrl}
            whatsappLabel={isRTL ? "واتساب" : "WhatsApp"}
            isRTL={isRTL}
          />
        </div>

        {/* ─── SECTION: Quick Facts Ledger ─── */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "معلومات سريعة عن تأشيرة شنغن" : "Schengen Visa Quick Facts"}
            isRTL={isRTL}
          />

          <SnapshotLedger items={quickFacts} />
        </div>

        {/* ─── SECTION: Important Notes ─── */}
        <div id="notes" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "إرشادات وملاحظات مهمة" : "Important Notes & Tips"}
            isRTL={isRTL}
          />

          <div className="bg-[#F8FAFC] rounded-lg p-5 sm:p-6 space-y-4">
            {importantNotes.map((note) => (
              <CheckBullet key={note}>{note}</CheckBullet>
            ))}
          </div>
        </div>

        {/* ─── SECTION: FAQ ─── */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
            isRTL={isRTL}
          />

          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>

        {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
        <div id="guides" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <EditorialHeading
              title={isRTL ? "أدلة وإرشادات تأشيرة شنغن" : "Practical Schengen Visa Guides"}
              isRTL={isRTL}
            />
            <Link
              to={`/${currentLang}/articles/`}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors shrink-0"
            >
              <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <GuidesShelf isRTL={isRTL} currentLang={currentLang} guides={relatedGuides} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default SchengenVisa;
