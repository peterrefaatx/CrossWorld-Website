import React, { memo, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Clock,
  Globe2,
  Building2,
  Truck,
  Stamp,
  Mail,
  FileCheck,
  MapPin,
  Scale,
  Landmark,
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
  CheckBullet,
} from "../components/services/ServiceDossier";
import { CONTACT, getWhatsAppUrl } from "@/config/constants";

function TraduccionLegalizacion() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("translationLegalization", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=translation`;
  const mailtoUrl = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
    isRTL ? "طلب ترجمة وتوثيق مستندات" : "Document Translation & Legalization Request"
  )}`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة" : "Overview" },
      { id: "facts", label: isRTL ? "معايير الخدمة" : "Quick facts" },
      { id: "authorities", label: isRTL ? "جهات التصديق" : "Authorities" },
      { id: "door-to-door", label: isRTL ? "الشحن والتوصيل" : "Courier delivery" },
      { id: "process", label: isRTL ? "خطوات العمل" : "How it works" },
      { id: "documents", label: isRTL ? "المستندات المقبولة" : "Documents" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Metrics Data (Directly beneath hero in light blue bar)
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "٢٤ ساعة" : "24 Hours" },
      { value: isRTL ? "معتمد MAEC" : "MAEC Sworn" },
      { value: isRTL ? "توصيل مباشر" : "Courier Delivery" },
      { value: isRTL ? "شحن دولي" : "Global Shipping" },
    ],
    [isRTL]
  );

  // Pillars / Benefits (open canvas hairline list)
  const pillars = useMemo(
    () => [
      {
        icon: Stamp,
        title: isRTL
          ? "ترجمة محلفة رسمية (MAEC)"
          : "Official Sworn Translation (MAEC)",
        desc: isRTL
          ? "ترجمة معتمدة رسمياً بختم وتوقيع ورقم قيد المترجم المحلف المعتمد من وزارة الخارجية الإسبانية، مقبولة أمام كافة مكاتب الهجرة والجامعات والمحاكم."
          : "Certified translations bearing the official seal, signature, and registration number of MAEC sworn translators, valid before all Spanish public entities.",
      },
      {
        icon: Landmark,
        title: isRTL ? "توثيق الوزارات والسفارة بمدريد" : "Ministries & Embassy Concierge",
        desc: isRTL
          ? "نقوم بتمثيلك وإتمام كافة التصديقات الحكومية حضورياً بمدريد لدى وزارة العدل، وزارة الخارجية، وسفارة جمهورية مصر العربية دون الحاجة لسفرك."
          : "Direct in-person legalization at the Ministry of Justice, Foreign Affairs (MAEC), and the Egyptian Embassy in Madrid without requiring your presence.",
      },
      {
        icon: Truck,
        title: isRTL ? "خدمة استلام وتسليم من الباب للباب" : "Door-to-Door Courier Service",
        desc: isRTL
          ? "خدمة شحن سريعة ومؤمنة تستلم أوراقك من عنوانك وتعيد تسليمها لك بعد إتمام التوثيق والترجمة في أي مدينة داخل إسبانيا أو دولياً."
          : "Secured express door-to-door courier picking up your papers and returning them authenticated to any address across Spain or globally.",
      },
      {
        icon: FileCheck,
        title: isRTL
          ? "نسخة رقمية معتمدة بالتوقيع الإلكتروني (CSV)"
          : "Certified Digital PDF (CSV)",
        desc: isRTL ? (
          <>
            تسليم فوري لنسخة إلكترونية معتمدة تحمل التوقيع الرقمي الرسمي ورمز التحقق الآمن (
            <bdi dir="ltr">CSV</bdi>) صالحة للتقديم المباشر عبر منصات الهجرة (
            <bdi dir="ltr">Mercurio</bdi>).
          </>
        ) : (
          "Instant issuance of digitally signed PDFs bearing official verification codes (CSV) for direct upload on online immigration and university portals."
        ),
      },
      {
        icon: Globe2,
        title: isRTL ? "تغطية شاملة لكافة اللغات والوثائق" : "All Languages & Documents Covered",
        desc: isRTL
          ? "ترجمة متخصصة لمستندات الحالة المدنية، الشهادات الدراسية، السجلات التجارية، والتوكيلات القانونية من وإلى الإسبانية، العربية، والإنجليزية وغيرها."
          : "Specialized certified translation for civil status, academic diplomas, corporate registers, and powers of attorney across Spanish, Arabic, English, and more.",
      },
      {
        icon: Clock,
        title: isRTL ? "التزام زمني دقيق ورد خلال ٢٤ ساعة" : "24-Hour Review Commitment",
        desc: isRTL
          ? "ندرس ملفك ونوافيك بخطة التوثيق والترجمة وتكلفة المعاملة بدقة خلال ٢٤ ساعة عمل من استلام المستندات دون تأخير."
          : "We review your files and provide a complete authentication plan and quote within 24 working hours from document receipt.",
      },
    ],
    [isRTL]
  );

  // Quick Facts Ledger Data (preserving all original details in value + note)
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "الاعتماد القانوني" : "Legal Certification",
        value: "MAEC",
        note: isRTL
          ? "مترجم محلف معتمد من وزارة الخارجية الإسبانية"
          : "Spanish Sworn Translator Certified",
        dir: "ltr",
      },
      {
        label: isRTL ? "مدة الرد والتسعير" : "Review & Assessment",
        value: isRTL ? "24 ساعة عمل" : "24 working hours",
        note: isRTL
          ? "من إرسال المستندات"
          : "From file submission",
      },
      {
        label: isRTL ? "التوثيقات المتاحة" : "Available Legalizations",
        value: isRTL ? "العدل · الخارجية · السفارة" : "Justice · MAEC · Embassy",
        note: isRTL
          ? "وزارة العدل • وزارة الخارجية • السفارة المصرية والقنصليات"
          : "Ministry of Justice • MAEC • Egyptian Embassy & Consulates",
      },
      {
        label: isRTL ? "نطاق التوصيل" : "Delivery Scope",
        value: isRTL ? "من الباب للباب" : "Door-to-door",
        note: isRTL
          ? "لكافة مدن إسبانيا وشحن دولي لمصر والعالم"
          : "Across all Spain & international courier",
      },
      {
        label: isRTL ? "صيغ التسليم" : "Delivery Formats",
        value: isRTL ? "رقمي فوري + ورقي" : "Digital + Originals",
        note: isRTL ? (
          <>
            نسخة رقمية معتمدة فورية (<bdi dir="ltr">Firma Digital</bdi>) + أصول ورقية
          </>
        ) : (
          "Instant certified digital PDF + original physical copies"
        ),
      },
      {
        label: isRTL ? "الجهة المستلمة" : "Target Acceptance",
        value: isRTL ? "قبول رسمي شامل" : "Official Acceptance",
        note: isRTL ? (
          <>
            مكاتب الهجرة (<bdi dir="ltr">Extranjería</bdi>) • الجامعات • المحاكم والسفارات
          </>
        ) : (
          "Immigration offices • Universities • Courts & Embassies"
        ),
      },
    ],
    [isRTL]
  );

  // Authorities Covered in Madrid
  const authorities = useMemo(
    () => [
      {
        icon: Scale,
        featured: false,
        title: isRTL ? (
          <>
            وزارة العدل الإسبانية (<bdi dir="ltr">Ministerio de Justicia</bdi>)
          </>
        ) : (
          "Spanish Ministry of Justice (Apostille)"
        ),
        desc: isRTL ? (
          <>
            استخراج أختام أبوستيل لاهاي (<bdi dir="ltr">Apostilla de La Haya</bdi>) للأحكام
            القضائية، شهادات السجل العدلي الإسباني، والوثائق الصادرة عن المحاكم والسجلات المدنية.
          </>
        ) : (
          "Obtaining Hague Apostille stamps on Spanish court rulings, criminal records, and civil registry certificates."
        ),
      },
      {
        icon: Building2,
        featured: false,
        title: isRTL ? (
          <>
            وزارة الشؤون الخارجية الإسبانية (<bdi dir="ltr">MAEC</bdi>)
          </>
        ) : (
          "Spanish Ministry of Foreign Affairs (MAEC)"
        ),
        desc: isRTL
          ? "تصديق وتأشير الوثائق التجارية، شهادات الدراسة، والوثائق الرسمية الموجهة للاستخدام خارج إسبانيا أو الصادرة عن السفارات المعتمدة."
          : "Diplomatic authentications for commercial, academic, and civil status documents destined for cross-border use.",
      },
      {
        icon: Landmark,
        featured: true,
        badge: isRTL ? "خدمة خاصة" : "Featured",
        title: isRTL
          ? "سفارة وقنصلية جمهورية مصر العربية بمدريد 🇪🇬"
          : "Embassy & Consulate of Egypt in Madrid 🇪🇬",
        desc: isRTL
          ? "توثيق التوكيلات الرسمية، عقود الزواج، شهادات الميلاد، الشهادات الجامعية، وتصديق المستندات التجارية والمصادقات القنصلية بالكامل دون تكبد مشقة السفر لمدريد."
          : "Complete consular legalizations for powers of attorney, marriage contracts, birth certificates, university degrees, and commercial records.",
      },
      {
        icon: Globe2,
        featured: false,
        title: isRTL
          ? "القنصليات العربية والأجنبية المعتمدة في إسبانيا"
          : "Arab & International Consulates in Spain",
        desc: isRTL
          ? "إجراءات التصديق والتأشير القنصلي لدى سائر القنصليات العربية (المغرب، السعودية، الإمارات، قطر، وغيرها) بحسب بلد تقديم المستند النهائي."
          : "Consular authentications before Arab and international embassies based in Madrid according to target destination.",
      },
    ],
    [isRTL]
  );

  // 4 Execution Steps
  const processSteps = useMemo(
    () => [
      {
        title: isRTL ? "إرسال صور أو ملفات المستندات" : "Submit Scanned Documents",
        desc: isRTL ? (
          <>
            أرسل صوراً أو نسخ <bdi dir="ltr">PDF</bdi> واضحة لمستنداتك عبر واتساب أو البريد
            الإلكتروني مع توضيح الجهة المطلوبة ومقر إقامتك.
          </>
        ) : (
          "Send clear scans or photos of your documents via WhatsApp or email, noting your destination authority and city."
        ),
      },
      {
        title: isRTL ? "فحص المستندات والرد خلال ٢٤ ساعة" : "Review & Quote within 24h",
        desc: isRTL
          ? "يفحص خبراؤنا ومترجمونا الأوراق بدقة ونوافيك ببيان التكلفة وخطة التوثيق والمدة الزمنية في غضون ٢٤ ساعة عمل."
          : "Our team audits your files and delivers a complete cost assessment and timeline within 24 business hours.",
      },
      {
        title: isRTL ? "الترجمة المحلفة والتصديق بمدريد" : "Sworn Translation & Madrid Legalization",
        desc: isRTL
          ? "يبدأ المترجم المحلف بالترجمة الرسمية، ويتولى مندوبنا في مدريد إنهاء تصديقات وزارة العدل، الخارجية، والسفارة المصرية."
          : "Our sworn translator executes the official translation while our Madrid concierges handle ministry and embassy authentications.",
      },
      {
        title: isRTL ? "التسليم حتى باب منزلك مع كود التتبع" : "Doorstep Delivery with Live Tracking",
        desc: isRTL
          ? "تستلم النسخة الرقمية المعتمدة فوراً، ويتم تسليم أصول الأوراق إلى يدك عبر البريد السريع داخل إسبانيا أو حول العالم."
          : "Receive the certified electronic PDF instantly, with physical authenticated dossiers delivered to your door via express courier.",
      },
    ],
    [isRTL]
  );

  // Eligible documents
  const eligibleDocuments = useMemo(
    () => [
      {
        title: isRTL ? "الشهادات الأكاديمية والجامعية" : "Academic & University Degrees",
        desc: isRTL ? (
          <>
            شهادات البكالوريوس، الماجستير، الثانوية العامة، كشوف الدرجات، والخطط الدراسية لمعادلة
            الشهادات (<bdi dir="ltr">Homologación</bdi>).
          </>
        ) : (
          "Bachelor's, Master's, high school diplomas, academic transcripts, and course syllabi for official homologation."
        ),
      },
      {
        title: isRTL ? "شهادات الحالة المدنية والأحوال الشخصية" : "Civil Registry & Vital Records",
        desc: isRTL
          ? "شهادات الميلاد، عقود الزواج، وثائق الطلاق، وشهادات القيد الفردي والعائلي لمعاملات الإقامة ولم الشمل."
          : "Birth certificates, marriage licenses, divorce decrees, and family registries for residency and family reunification.",
      },
      {
        title: isRTL ? "الصحيفة الجنائية (الفيش والتشبيه)" : "Criminal Background Checks",
        desc: isRTL
          ? "الصحف الجنائية الصادرة من مصر أو أي دولة عربية وأجنبية، مع تصديق الخارجية والأبوستيل لفيزا وإقامة إسبانيا."
          : "Police clearance records from Egypt and worldwide jurisdictions with Hague Apostille and consular seals.",
      },
      {
        title: isRTL ? "التوكيلات والعقود التجارية والشركات" : "Powers of Attorney & Corporate Files",
        desc: isRTL
          ? "التوكيلات الرسمية الصادرة للأفراد والمحامين، السجلات التجارية، البطاقات الضريبية، والاتفاقيات الدولية."
          : "Notarial powers of attorney, commercial registries, tax certificates, and cross-border commercial agreements.",
      },
      {
        title: isRTL ? "كشوف الحسابات والوثائق المالية" : "Bank Statements & Financial Proofs",
        desc: isRTL
          ? "كشوف الحسابات البنكية، خطابات جهة العمل، إثباتات الدخل السلبي لفيزا الإقامة غير الربحية ونوماد إسبانيا."
          : "Bank statements, employment contracts, and passive income proofs for Non-Lucrative and Digital Nomad visas.",
      },
      {
        title: isRTL ? "التقارير الطبية وشهادات اللياقة" : "Medical Records & Health Certificates",
        desc: isRTL
          ? "الشهادات الطبية الرسمية الخالية من الأمراض السارية وفق اللائحة الصحية الدولية الصادرة للتقديم على التأشيرات."
          : "Official medical certificates confirming compliance with International Health Regulations for visa filings.",
      },
    ],
    [isRTL]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: isRTL
          ? "هل الترجمة معتمدة رسمياً ومقبولة أمام مكاتب الهجرة والجامعات الإسبانية؟"
          : "Is the translation officially certified and accepted by Spanish Immigration and universities?",
        a: isRTL
          ? "نعم بنسبة 100%. تصدر الترجمة عن مترجم محلف معتمد ومقيد رسمياً لدى وزارة الشؤون الخارجية والاتحاد الأوروبي والتعاون الإسبانية (MAEC)، وتحمل الختم والتوقيع الرسمي مع رقم الاعتماد القانوني، وهي صالحة قانونياً أمام كافة مكاتب الهجرة (Extranjería)، المحاكم، والجامعات الإسبانية."
          : "Yes, 100%. All translations are executed by sworn translators officially certified and registered with Spain's Ministry of Foreign Affairs (MAEC), bearing the legal seal, signature, and license number valid before all immigration offices, courts, and universities.",
      },
      {
        q: isRTL
          ? "هل أحتاج للسفر إلى مدريد شخصياً لتوثيق أوراقي لدى السفارة أو الوزارات؟"
          : "Do I need to travel to Madrid in person to authenticate documents at ministries or the embassy?",
        a: isRTL
          ? "لا، إطلاقاً. تتولى CrossWorld تمثيلك القانوني وإتمام كافة جولات التصديق شخصياً في مدريد: وزارة العدل (أبوستيل لاهاي)، وزارة الخارجية (MAEC)، وسفارة جمهورية مصر العربية أو القنصليات المعنية، ونقوم بإعادة تسليم المستندات الموثقة حتى باب بيتك دون أن تتكبد عناء السفر وتكاليف الإقامة."
          : "No, absolutely not. CrossWorld handles all ministerial and consular circuits directly in Madrid: Ministry of Justice (Hague Apostille), Ministry of Foreign Affairs (MAEC), and the Egyptian Embassy or relevant consulates, delivering fully authenticated documents back to your door.",
      },
      {
        q: isRTL
          ? "متى أتلقى الرد ببيان التكلفة ومدة التنفيذ بعد إرسال المستندات؟"
          : "When do I receive the cost assessment and timeline after sending my documents?",
        a: isRTL
          ? "نلتزم بدراسة ملفك والرد عليك ببيان التكلفة ومدة التنفيذ بدقة تامة في خلال ٢٤ ساعة عمل من لحظة إرسال المستندات عبر واتساب أو البريد الإلكتروني."
          : "We review your dossier and issue a precise quotation and turnaround schedule within 24 working hours from the moment you send your files via WhatsApp or email.",
      },
      {
        q: isRTL
          ? "كيف يتم التوصيل من الباب للباب (داخل وخارج إسبانيا)؟"
          : "How does door-to-door courier delivery work inside Spain and internationally?",
        a: isRTL
          ? "نتعامل مع كبرى شركات الشحن السريع والمؤمن (SEUR, MRW, DHL, FedEx). نرسل مندوباً لاستلام المستندات الورقية من عنوانك (أو ترسلها إلينا)، وفور إتمام الترجمة والتوثيق، يتم شحنها إلى عنوانك داخل أي مدينة في إسبانيا أو دولياً إلى مصر أو أي دولة في العالم مع رقم تتبع فوري (Tracking Number)."
          : "We ship via insured express couriers (SEUR, MRW, DHL, FedEx). We arrange pickup from your address and express dispatch with live parcel tracking directly to your door in Spain or worldwide.",
      },
      {
        q: isRTL
          ? "هل توفرون نسخة رقمية معتمدة بالتوقيع الإلكتروني (Firma Digital)؟"
          : "Do you provide a certified digital copy with legal electronic signature (Firma Digital)?",
        a: isRTL
          ? "نعم، يحق للعميل استلام نسخة PDF معتمدة وموقعة إلكترونياً بالتوقيع الرقمي الرسمي للمترجم المحلف كود التحقق الآمن (CSV)، وهي مقبولة ومفضلة للتقديم الفوري عبر منصات الهجرة الإلكترونية (Mercurio) وبوابات الجامعات دون انتظار الشحن الورقي."
          : "Yes. Clients receive an officially certified PDF bearing the sworn translator's verified digital signature and secure verification code (CSV), widely accepted for instant electronic filings on Mercurio immigration platforms and university portals.",
      },
    ],
    [isRTL]
  );

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: isRTL ? "أرسل مستنداتك للفحص والتقييم" : "Submit Documents for Review",
      ctaDesc: isRTL
        ? "ندرس ملفك ومستنداتك بدقة ونوافيك ببيان التكلفة ومدة التنفيذ الرسمية خلال ٢٤ ساعة عمل."
        : "We review your files and provide an accurate quotation and completion timeline within 24 working hours.",
      ctaLabel: isRTL ? "اطلب تقييم مستنداتك" : "Request Document Review",
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: isRTL ? "إرسال الأوراق عبر واتساب" : "Send via WhatsApp",
      timeframeLabel: isRTL ? "الرد خلال ٢٤ ساعة" : "24h review",
    }),
    [isRTL, contactUrl, whatsappUrl]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL
          ? "الترجمة المحلفة وتوثيق المستندات في إسبانيا"
          : "Certified Translation & Document Legalization Spain",
        serviceType: "Sworn Translation & Government Legalization",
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
          ? "ترجمة محلفة معتمدة رسمياً وتوثيق المستندات لدى وزارة العدل والخارجية والسفارة المصرية بمدريد مع شحن من الباب للباب."
          : "MAEC-certified sworn translation and document legalization before the Ministry of Justice, Foreign Affairs, and Egyptian Embassy in Madrid.",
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
        title={
          isRTL
            ? "CrossWorld | الترجمة المحلفة وتوثيق المستندات في إسبانيا"
            : "CrossWorld | Certified Translation & Legalization Spain"
        }
        description={
          isRTL
            ? "ترجمة محلفة معتمدة (MAEC) وتوثيق رسمي لدى وزارة العدل والخارجية والسفارة المصرية بمدريد مع شحن من الباب للباب داخل إسبانيا وحول العالم. رد خلال 24 ساعة."
            : "MAEC sworn translation and official document legalizations at Justice, Foreign Affairs, and the Egyptian Embassy in Madrid. Door-to-door courier worldwide."
        }
        image="/images/services/hero-traduccion-jurada.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "الترجمة المحلفة والتصديقات" : "Sworn Translation & Legalization"}
        title={isRTL ? "الترجمة المحلفة والتصديقات" : "Sworn Translation & Legalization"}
        subtitle={
          isRTL
            ? "ترجمة معتمدة (MAEC) وتوثيق العدل والخارجية والسفارة المصرية في مدريد."
            : "MAEC sworn translation and official ministry and embassy legalizations in Madrid."
        }
        imageSrc="/images/services/hero-traduccion-jurada.webp"
        imageAlt={isRTL ? "ملف توثيق وترجمة محلفة في مدريد" : "Legal dossier and sworn translation desk in Madrid"}
        objectPosition="62% 72%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ─── SECTION: What is this service? ─── */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "خدمة متكاملة للترجمة والتوثيق من الباب للباب"
                : "Complete Door-to-Door Legalization Service"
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
                  نقدم في <bdi dir="ltr">CrossWorld</bdi> منظومة شاملة لترجمة جميع أنواع المستندات
                  والشهادات ترجمة محلفة معتمدة رسمياً من وزارة الشؤون الخارجية والتعاون الإسبانية (
                  <bdi dir="ltr">MAEC</bdi>)، مع إرسالها وشحنها لكافة أنحاء إسبانيا ومختلف دول
                  العالم.
                </>
              ) : (
                "CrossWorld provides an end-to-end concierge for official sworn translations certified by Spain's Ministry of Foreign Affairs (MAEC), with direct insured courier delivery across all Spanish provinces and worldwide."
              )}
            </p>
            <p>
              {isRTL ? (
                <>
                  بجانب الترجمة، نتولى تمثيلك القانوني وإنهاء كافة معاملات التوثيق والتصديق الحكومي
                  حضورياً في مدريد: وزارة العدل (أبوستيل لاهاي)، وزارة الخارجية الإسبانية (
                  <bdi dir="ltr">MAEC</bdi>)، وسفارة وقنصلية جمهورية مصر العربية بمدريد دون أن تضطر
                  للسفر وتكبد عناء المواعيد والانتقال.
                </>
              ) : (
                "In addition to translation, we handle all physical government legalizations in Madrid on your behalf: Ministry of Justice (Hague Apostille), Ministry of Foreign Affairs (MAEC), and the Egyptian Embassy and Consulates in Madrid."
              )}
            </p>
            <p>
              {isRTL
                ? "كل ما عليك هو إرسال نسخة من أوراقك، وخلال ٢٤ ساعة عمل نراجع المستندات ونوافيك ببيان التكلفة ومدة التنفيذ وخطة التوثيق بدقة وشفافية كاملة."
                : "Simply send us your documents. Within 24 business hours, our team evaluates your files and provides a complete cost assessment and timeline with total transparency."}
            </p>
          </div>

          <OpenBenefitsList items={pillars} />

          <CalmNotice
            id="alert"
            title={
              isRTL
                ? "التزام زمني: دراسة الملف والرد خلال ٢٤ ساعة"
                : "24-Hour Review & Quotation Commitment"
            }
            text={
              isRTL
                ? "نظراً لاختلاف تسعير الترجمة بحسب لغة المستند وعدد الكلمات ونوع التوثيقات القنصلية المطلوبة، يلتزم فريقنا القانوني بدراسة ملفك والرد عليك ببيان التكلفة ومدة التنفيذ الرسمية في غضون ٢٤ ساعة عمل من استلام المستندات."
                : "Because translation and legalization fees vary based on source language, word count, and required consular stamps, our legal team audits your dossier and delivers a binding quote and schedule within 24 working hours."
            }
            isRTL={isRTL}
          >
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-1.5 font-bold text-[#032C48] hover:text-[#F15F22] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isRTL ? "تواصل عبر الإيميل" : "Contact via Email"}</span>
              <bdi dir="ltr" className="font-medium text-[#64748B]">
                ({CONTACT.email})
              </bdi>
            </a>
          </CalmNotice>
        </div>

        {/* ─── SECTION: Quick Facts Ledger ─── */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={isRTL ? "نظرة سريعة على الخدمة" : "Quick Facts & Standards"}
            isRTL={isRTL}
          />
          <SnapshotLedger items={quickFacts} />
        </div>

        {/* ─── SECTION: Authorities Covered in Madrid ─── */}
        <div id="authorities" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "الجهات الحكومية والقنصلية المعتمدة بمدريد"
                : "Accredited Ministries & Consulates in Madrid"
            }
            subtitle={
              isRTL
                ? "يتولى فريقنا التنفيذي في العاصمة الإسبانية مدريد إنهاء كافة جولات التصديق شخصياً أمام الجهات المختصة:"
                : "Our Madrid team handles all physical, in-person legalization circuits across competent authorities:"
            }
            isRTL={isRTL}
          />

          <div className="space-y-3">
            {authorities.map((auth, idx) => {
              const Icon = auth.icon;
              return (
                <div
                  key={idx}
                  className={`p-5 sm:p-6 rounded-lg flex items-start gap-4 ${
                    auth.featured ? "bg-[#EEF4F8]" : "bg-[#F8FAFC]"
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-white text-[#F15F22] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={`font-bold text-sm sm:text-base text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                        {auth.title}
                      </h3>
                      {auth.badge && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-[#FCEEE7] border border-orange-200/80 text-[#C2410C]">
                          {auth.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                      {auth.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── SECTION: Door-to-Door Delivery ─── */}
        <div id="door-to-door" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "خدمة الشحن والتوصيل من الباب للباب"
                : "Door-to-Door Delivery Across Spain & Worldwide"
            }
            subtitle={
              isRTL
                ? "نضمن وصول مستنداتك الأصلية والمترجمة إلى يدك أينما كنت بأقصى درجات الأمان والسرعة:"
                : "We guarantee the safe, expedited transit of your vital records right to your hands, wherever you reside:"
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {/* Inside Spain — Calm Flat Well */}
            <div className="p-6 sm:p-7 bg-[#F8FAFC] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#032C48] font-bold text-base">
                    <MapPin className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <span>{isRTL ? "داخل إسبانيا" : "Inside Spain"}</span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#64748B] tabular-nums whitespace-nowrap">
                    {isRTL ? "٢٤ - ٤٨ ساعة" : "24 - 48h"}
                  </span>
                </div>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {isRTL
                    ? "شحن سريع إلى كافة المدن والمقاطعات الإسبانية (برشلونة، فالنسيا، مالقة، إشبيلية، جزر الكناري والباليار) مع إمكانية استلام الأوراق من منزلك."
                    : "Express courier to all Spanish provinces (Barcelona, Valencia, Málaga, Seville, Canary & Balearic Islands) with home pickup."}
                </p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0] text-xs font-semibold text-[#334155]">
                {isRTL ? "تسليم خلال ٢٤ - ٤٨ ساعة" : "24 - 48h Courier"}
              </div>
            </div>

            {/* Worldwide Courier — Featured Soft Mist Well */}
            <div className="p-6 sm:p-7 bg-[#EEF4F8] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#032C48] font-bold text-base">
                    <Globe2 className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                    <span>{isRTL ? "حول العالم (دولي)" : "Worldwide Courier"}</span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E9F5F0] text-[#0E6245] whitespace-nowrap">
                    {isRTL ? "مؤمن ومغلق" : "Insured"}
                  </span>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {isRTL ? (
                    <>
                      شحن دولي مؤمّن وموثوق عبر <bdi dir="ltr">DHL</bdi> أو{" "}
                      <bdi dir="ltr">FedEx</bdi> إلى مصر، دول الخليج العربي، أوروبا، وأمريكا
                      الشمالية مع رقم تتبع فوري حتى باب بيتك.
                    </>
                  ) : (
                    "Secured international express air courier via DHL or FedEx to Egypt, the GCC, Europe, and North America with live parcel tracking."
                  )}
                </p>
              </div>
              <div className="pt-4 border-t border-[#CBD5E1]/70 text-xs font-semibold text-[#032C48]">
                {isRTL ? "شحن دولي مؤمن ومغلق" : "Insured International Express"}
              </div>
            </div>
          </div>

          <CalmNotice
            title={isRTL ? "التسليم الرقمي الفوري:" : "Instant Certified PDF:"}
            text={
              isRTL ? (
                <>
                  بجانب الأصول الورقية، نرسل لك نسخة رقمية معتمدة بالتوقيع الإلكتروني الرسمي
                  للمترجم المحلف كود التحقق الآمن (<bdi dir="ltr">CSV</bdi>)، وهي صالحة للتقديم
                  الفوري عبر منصات الهجرة دون انتظار الشحنة.
                </>
              ) : (
                "Alongside physical paper sets, we issue certified electronic PDFs signed digitally with secure verification codes (CSV), ready for immediate online upload."
              )
            }
            isRTL={isRTL}
          />

          <ServiceMobileCta
            title={
              isRTL
                ? "هل لديك مستندات ترغب بترجمتها وتوثيقها؟"
                : "Have Documents to Translate & Legalize?"
            }
            desc={
              isRTL
                ? "أرسلها الآن واستلم تقييماً رسمياً شاملاً خلال ٢٤ ساعة عمل."
                : "Submit today to receive your full assessment within 24 working hours."
            }
            ctaLabel={isRTL ? "اطلب تقييم مستنداتك" : "Request Review"}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={isRTL ? "إرسال عبر واتساب" : "Send via WhatsApp"}
            isRTL={isRTL}
          />
        </div>

        {/* ─── SECTION: Workflow Process ─── */}
        <div id="process" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "خطوات العمل: الرد خلال ٢٤ ساعة"
                : "How It Works: 24h Assessment"
            }
            isRTL={isRTL}
          />
          <DossierStepsList steps={processSteps} isRTL={isRTL} />
        </div>

        {/* ─── SECTION: Eligible Documents ─── */}
        <div id="documents" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "المستندات التي نترجمها ونوثقها بانتظام"
                : "Eligible Documents We Regularly Translate & Legalize"
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {eligibleDocuments.map((doc, idx) => (
              <div key={idx} className="p-5 bg-[#F8FAFC] rounded-lg">
                <CheckBullet title={doc.title}>{doc.desc}</CheckBullet>
              </div>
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
      </ServiceDossierShell>
    </div>
  );
}

export default memo(TraduccionLegalizacion);
