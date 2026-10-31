import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Globe2,
  Building2,
  Truck,
  Stamp,
  Award,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Mail,
  Send,
  FileCheck,
  MapPin,
  Sparkles,
  MessageCircle,
  Scale,
  Landmark,
  BadgeCheck,
  ArrowUpRight,
  Lightbulb,
  AlertTriangle
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar matching exactly NomadasDigitales & SchengenVisa design
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.translationLegalization ||
      "مرحباً CrossWorld، أود الاستفسار عن خدمة الترجمة المحلفة وتوثيق المستندات في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: isRTL ? "ما هي خدمة الترجمة والتوثيق؟" : "What is Translation & Legalization?" },
    { id: "facts", label: isRTL ? "نظرة سريعة ومعايير الخدمة" : "Quick Facts & Standards" },
    { id: "authorities", label: isRTL ? "الجهات الحكومية المعتمدة بمدريد" : "Covered Ministries & Consulates" },
    { id: "door-to-door", label: isRTL ? "خدمة الشحن من الباب للباب" : "Door-to-Door Courier Delivery" },
    { id: "process", label: isRTL ? "خطوات العمل (الرد خلال ٢٤ ساعة)" : "Workflow & 24h Assessment" },
    { id: "documents", label: isRTL ? "المستندات التي نترجمها ونوثقها" : "Eligible Documents" },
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
            {isRTL ? "مترجمون محلفون معتمدون (MAEC)" : "Official Sworn Translators"}
          </span>

          <h3 className="text-xl font-bold text-white mb-2 leading-snug">
            {isRTL ? "أرسل مستنداتك للفحص والتقييم" : "Submit Documents for Review"}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {isRTL
              ? "ندرس ملفك ومستنداتك بدقة ونوافيك ببيان التكلفة ومدة التنفيذ الرسمية خلال ٢٤ ساعة عمل."
              : "We review your files and provide a comprehensive quotation and completion timeline within 24 working hours."}
          </p>

          <div className="space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span>{isRTL ? "إرسال الأوراق عبر واتساب" : "Send via WhatsApp"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <a
              href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(
                isRTL ? "طلب ترجمة وتوثيق مستندات" : "Document Translation & Legalization Request"
              )}`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <Mail className="w-4 h-4 text-white" />
              <span>{isRTL ? "تواصل عبر الإيميل" : "Contact via Email"}</span>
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

export default function TraduccionLegalizacion() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.translationLegalization ||
      "مرحباً CrossWorld، أود الاستفسار عن خدمة الترجمة المحلفة وتوثيق المستندات في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  // 4 Key Metrics Data (Directly beneath hero in light blue bar)
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "٢٤ ساعة" : "24 Hours",
        label: isRTL ? "دراسة الملف وتحديد التكلفة" : "File Review & Timeline",
      },
      {
        value: isRTL ? "معتمد MAEC" : "MAEC Sworn",
        label: isRTL ? "اعتماد رسمي لكافة الوزارات" : "Official Spanish Certification",
      },
      {
        value: isRTL ? "من الباب للباب" : "Door-to-Door",
        label: isRTL ? "شحن محلي لجميع مدن إسبانيا" : "Local Express Across Spain",
      },
      {
        value: isRTL ? "شحن دولي" : "Worldwide",
        label: isRTL ? "توصيل مؤمن لمصر ومختلف الدول" : "Insured Global Courier",
      },
    ],
    [isRTL]
  );

  // Pillars / Benefits Bento Cards
  const pillars = useMemo(
    () => [
      {
        icon: Stamp,
        title: isRTL ? "ترجمة محلفة رسمية (MAEC)" : "Official Sworn Translation (MAEC)",
        desc: isRTL
          ? "ترجمة معتمدة رسمياً بختم وتوقيع ورقم قيد المترجم المحلف المعتمد من وزارة الخارجية الإسبانية، مقبولة أمام كافة مكاتب الهجرة والجامعات والمحاكم."
          : "Certified translations bearing the official seal, signature, and registration number of MAEC sworn translators, valid before all Spanish public entities.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Landmark,
        title: isRTL ? "توثيق الوزارات والسفارة بمدريد" : "Ministries & Embassy Concierge",
        desc: isRTL
          ? "نقوم بتمثيلك وإتمام كافة التصديقات الحكومية حضورياً بمدريد لدى وزارة العدل، وزارة الخارجية، وسفارة جمهورية مصر العربية دون الحاجة لسفرك."
          : "Direct in-person legalization at the Ministry of Justice, Foreign Affairs (MAEC), and the Egyptian Embassy in Madrid without requiring your presence.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Truck,
        title: isRTL ? "خدمة استلام وتسليم من الباب للباب" : "Door-to-Door Courier Service",
        desc: isRTL
          ? "خدمة شحن سريعة ومؤمنة تستلم أوراقك من عنوانك وتعيد تسليمها لك بعد إتمام التوثيق والترجمة في أي مدينة داخل إسبانيا أو دولياً."
          : "Secured express door-to-door courier picking up your papers and returning them authenticated to any address across Spain or globally.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: FileCheck,
        title: isRTL ? "نسخة رقمية معتمدة بالتوقيع الإلكتروني" : "Certified Digital PDF (CSV)",
        desc: isRTL
          ? "تسليم فوري لنسخة إلكترونية معتمدة تحمل التوقيع الرقمي الرسمي ورمز التحقق الآمن (CSV) صالحة للتقديم المباشر عبر منصات الهجرة (Mercurio)."
          : "Instant issuance of digitally signed PDFs bearing official verification codes (CSV) for direct upload on online immigration and university portals.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe2,
        title: isRTL ? "تغطية شاملة لكافة اللغات والوثائق" : "All Languages & Documents Covered",
        desc: isRTL
          ? "ترجمة متخصصة لمستندات الحالة المدنية، الشهادات الدراسية، السجلات التجارية، والتوكيلات القانونية من وإلى الإسبانية، العربية، والإنجليزية وغيرها."
          : "Specialized certified translation for civil status, academic diplomas, corporate registers, and powers of attorney across Spanish, Arabic, English, and more.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Clock,
        title: isRTL ? "التزام زمني دقيق ورد خلال ٢٤ ساعة" : "24-Hour Review Commitment",
        desc: isRTL
          ? "ندرس ملفك ونوافيك بخطة التوثيق والترجمة وتكلفة المعاملة بدقة خلال ٢٤ ساعة عمل من استلام المستندات دون تأخير."
          : "We review your files and provide a complete authentication plan and quote within 24 working hours from document receipt.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts Data
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "الاعتماد القانوني" : "Legal Certification",
        value: isRTL ? "مترجم محلف معتمد من وزارة الخارجية الإسبانية (MAEC)" : "MAEC Spanish Sworn Translator Certified",
        icon: Stamp,
      },
      {
        label: isRTL ? "مدة الرد والتسعير" : "Review & Assessment",
        value: isRTL ? "خلال ٢٤ ساعة عمل من إرسال المستندات" : "Within 24 working hours from file submission",
        icon: Clock,
      },
      {
        label: isRTL ? "التوثيقات المتاحة" : "Available Legalizations",
        value: isRTL ? "وزارة العدل • وزارة الخارجية • السفارة المصرية والقنصليات" : "Ministry of Justice • MAEC • Egyptian Embassy & Consulates",
        icon: Landmark,
      },
      {
        label: isRTL ? "نطاق التوصيل" : "Delivery Scope",
        value: isRTL ? "من الباب للباب لكافة مدن إسبانيا وشحن دولي لمصر والعالم" : "Door-to-door across all Spain & international courier",
        icon: Truck,
      },
      {
        label: isRTL ? "صيغ التسليم" : "Delivery Formats",
        value: isRTL ? "نسخة رقمية معتمدة فورية (Firma Digital) + أصول ورقية" : "Instant certified digital PDF + original physical copies",
        icon: FileCheck,
      },
      {
        label: isRTL ? "الجهة المستلمة" : "Target Acceptance",
        value: isRTL ? "مكاتب الهجرة (Extranjería) • الجامعات • المحاكم والسفارات" : "Immigration offices • Universities • Courts & Embassies",
        icon: Building2,
      },
    ],
    [isRTL]
  );

  // 4 Execution Steps
  const processSteps = useMemo(
    () => [
      {
        step: isRTL ? "١" : "1",
        title: isRTL ? "إرسال صور أو ملفات المستندات" : "Submit Scanned Documents",
        desc: isRTL
          ? "أرسل صوراً أو نسخ PDF واضحة لمستنداتك عبر واتساب أو البريد الإلكتروني مع توضيح الجهة المطلوبة ومقر إقامتك."
          : "Send clear scans or photos of your documents via WhatsApp or email, noting your destination authority and city.",
      },
      {
        step: isRTL ? "٢" : "2",
        title: isRTL ? "فحص المستندات والرد خلال ٢٤ ساعة" : "Review & Quote within 24h",
        desc: isRTL
          ? "يفحص خبراؤنا ومترجمونا الأوراق بدقة ونوافيك ببيان التكلفة وخطة التوثيق والمدة الزمنية في غضون ٢٤ ساعة عمل."
          : "Our team audits your files and delivers a complete cost assessment and timeline within 24 business hours.",
      },
      {
        step: isRTL ? "٣" : "3",
        title: isRTL ? "الترجمة المحلفة والتصديق بمدريد" : "Sworn Translation & Madrid Legalization",
        desc: isRTL
          ? "يبدأ المترجم المحلف بالترجمة الرسمية، ويتولى مندوبنا في مدريد إنهاء تصديقات وزارة العدل، الخارجية، والسفارة المصرية."
          : "Our sworn translator executes the official translation while our Madrid concierges handle ministry and embassy authentications.",
      },
      {
        step: isRTL ? "٤" : "4",
        title: isRTL ? "التسليم حتى باب منزلك مع كود التتبع" : "Doorstep Delivery with Live Tracking",
        desc: isRTL
          ? "تستلم النسخة الرقمية المعتمدة فوراً، ويتم تسليم أصول الأوراق إلى يدك عبر البريد السريع داخل إسبانيا أو حول العالم."
          : "Receive the certified electronic PDF instantly, with physical authenticated dossiers delivered to your door via express courier.",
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
          : "We partner with premier secured couriers (SEUR, MRW, DHL, FedEx). We arrange pickup from your address and express dispatch with live parcel tracking directly to your door in Spain or worldwide.",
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
        image="/images/services/degree-homologation-desk.webp"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/degree-homologation-desk.webp"
            alt="Certified Translation and Document Legalization in Spain"
            className="w-full h-full object-cover object-[center_50%] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Title & Description Section (Navy Blue Background)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#032C48] text-white py-5 sm:py-6 lg:py-7 relative overflow-hidden shadow-md">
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
            <h1 className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight  ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? "الترجمة المحلفة وتوثيق المستندات في إسبانيا" : "Certified Translation & Legalization in Spain"}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/70 font-medium">
              {isRTL
                ? "ترجمة معتمدة (MAEC) وتوثيق رسمي لدى وزارة العدل والخارجية والسفارة المصرية بمدريد من الباب للباب"
                : "MAEC Sworn Translation & Authentication at Justice, Foreign Affairs and Egyptian Embassy in Madrid"}
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Key Highlights Bar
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
          4. Main Content & Sticky Sidebar Grid
         ───────────────────────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#F8FAFB] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-start">
            
            {/* Main Content Column (8 cols) */}
            <div className="lg:col-span-8 space-y-14 sm:space-y-18">

              {/* ─── SECTION: What is this service? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "خدمة متكاملة للترجمة والتوثيق من الباب للباب" : "Complete Door-to-Door Legalization Service"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {isRTL
                      ? "نقدم في CrossWorld منظومة شاملة لترجمة جميع أنواع المستندات والشهادات ترجمة محلفة معتمدة رسمياً من وزارة الشؤون الخارجية والتعاون الإسبانية (MAEC)، مع إرسالها وشحنها لكافة أنحاء إسبانيا ومختلف دول العالم."
                      : "CrossWorld provides an end-to-end concierge for official sworn translations certified by Spain's Ministry of Foreign Affairs (MAEC), with direct insured courier delivery across all Spanish provinces and worldwide."}
                  </p>
                  <p className="text-[#032C48]/80">
                    {isRTL
                      ? "بجانب الترجمة، نتولى تمثيلك القانوني وإنهاء كافة معاملات التوثيق والتصديق الحكومي حضورياً في مدريد: وزارة العدل (أبوستيل لاهاي)، وزارة الخارجية الإسبانية (MAEC)، وسفارة وقنصلية جمهورية مصر العربية بمدريد دون أن تضطر للسفر وتكبد عناء المواعيد والانتقال."
                      : "In addition to translation, we handle all physical government legalizations in Madrid on your behalf: Ministry of Justice (Hague Apostille), Ministry of Foreign Affairs (MAEC), and the Egyptian Embassy and Consulates in Madrid."}
                  </p>
                  <p>
                    {isRTL
                      ? "كل ما عليك هو إرسال نسخة من أوراقك، وخلال ٢٤ ساعة عمل نراجع المستندات ونوافيك ببيان التكلفة ومدة التنفيذ وخطة التوثيق بدقة وشفافية كاملة."
                      : "Simply send us your documents. Within 24 business hours, our team evaluates your files and provides a complete cost assessment and timeline with total transparency."}
                  </p>
                </div>

                {/* Benefits Bento Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-3">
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

              {/* ─── SECTION: 24h Legal Commitment Alert Banner ─── */}
              <div
                id="alert"
                className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-2xl shadow-xs border border-orange-200/60"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <Clock className="w-5 h-5 text-[#F15F22] shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider">
                    {isRTL ? "التزام زمني — دراسة الملف والرد في خلال ٢٤ ساعة" : "24-Hour Review & Quotation Commitment"}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {isRTL
                    ? "نظراً لاختلاف تسعير الترجمة بحسب لغة المستند وعدد الكلمات ونوع التوثيقات القنصلية المطلوبة، يلتزم فريقنا القانوني بدراسة ملفك والرد عليك ببيان التكلفة ومدة التنفيذ الرسمية في غضون ٢٤ ساعة عمل من استلام المستندات."
                    : "Because translation and legalization fees vary based on source language, word count, and required consular stamps, our legal team audits your dossier and delivers a binding quote and schedule within 24 working hours."}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts Bento Grid ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight whitespace-nowrap">
                    {isRTL ? "نظرة سريعة على الخدمة" : "Quick Facts & Standards"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start gap-2 sm:gap-4 hover:border-[#032C48]/25 transition-colors"
                      >
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#F15F22]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] sm:text-xs font-semibold text-[#032C48]/60 uppercase tracking-wider">
                            {fact.label}
                          </div>
                          <div className="text-xs sm:text-base font-bold text-[#032C48] mt-0.5 sm:mt-1 leading-snug">
                            {fact.value}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Authorities Covered in Madrid ─── */}
              <div id="authorities" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "الجهات الحكومية والقنصلية المعتمدة بمدريد" : "Accredited Ministries & Consulates in Madrid"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "يتولى فريقنا التنفيذي في العاصمة الإسبانية مدريد إنهاء كافة جولات التصديق شخصياً أمام الجهات المختصة:"
                    : "Our Madrid team handles all physical, in-person legalization circuits across competent authorities:"}
                </p>

                <div className="space-y-4">
                  {/* Ministry of Justice */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                      <Scale className="w-5 h-5 text-[#F15F22]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-[#032C48] mb-1">
                        {isRTL ? "وزارة العدل الإسبانية (Ministerio de Justicia)" : "Spanish Ministry of Justice (Apostille)"}
                      </h3>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed">
                        {isRTL
                          ? "استخراج أختام أبوستيل لاهاي (Apostilla de La Haya) للأحكام القضائية، شهادات السجل العدلي الإسباني، والوثائق الصادرة عن المحاكم والسجلات المدنية."
                          : "Obtaining Hague Apostille stamps on Spanish court rulings, criminal records, and civil registry certificates."}
                      </p>
                    </div>
                  </div>

                  {/* MAEC */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-[#F15F22]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-[#032C48] mb-1">
                        {isRTL ? "وزارة الشؤون الخارجية الإسبانية (MAEC)" : "Spanish Ministry of Foreign Affairs (MAEC)"}
                      </h3>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed">
                        {isRTL
                          ? "تصديق وتأشير الوثائق التجارية، شهادات الدراسة، والوثائق الرسمية الموجهة للاستخدام خارج إسبانيا أو الصادرة عن السفارات المعتمدة."
                          : "Diplomatic authentications for commercial, academic, and civil status documents destined for cross-border use."}
                      </p>
                    </div>
                  </div>

                  {/* Egyptian Embassy in Madrid */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border-2 border-[#F15F22]/20 shadow-xs flex items-start gap-4 bg-[#FFFBF8]">
                    <div className="w-10 h-10 rounded-xl bg-[#F15F22]/10 text-[#F15F22] flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-[#F15F22]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-base sm:text-lg text-[#032C48]">
                          {isRTL ? "سفارة وقنصلية جمهورية مصر العربية بمدريد 🇪🇬" : "Embassy & Consulate of Egypt in Madrid 🇪🇬"}
                        </h3>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#F15F22] text-white">
                          {isRTL ? "خدمة خاصة" : "Featured"}
                        </span>
                      </div>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed">
                        {isRTL
                          ? "توثيق التوكيلات الرسمية، عقود الزواج، شهادات الميلاد، الشهادات الجامعية، وتصديق المستندات التجارية والمصادقات القنصلية بالكامل دون تكبد مشقة السفر لمدريد."
                          : "Complete consular legalizations for powers of attorney, marriage contracts, birth certificates, university degrees, and commercial records."}
                      </p>
                    </div>
                  </div>

                  {/* Arab & International Consulates */}
                  <div className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                      <Globe2 className="w-5 h-5 text-[#F15F22]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base sm:text-lg text-[#032C48] mb-1">
                        {isRTL ? "القنصليات العربية والأجنبية المعتمدة في إسبانيا" : "Arab & International Consulates in Spain"}
                      </h3>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed">
                        {isRTL
                          ? "إجراءات التصديق والتأشير القنصلي لدى سائر القنصليات العربية (المغرب، السعودية، الإمارات، قطر، وغيرها) بحسب بلد تقديم المستند النهائي."
                          : "Consular authentications before Arab and international embassies based in Madrid according to target destination."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Door-to-Door Delivery ─── */}
              <div id="door-to-door" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "خدمة الشحن والتوصيل من الباب للباب" : "Door-to-Door Delivery Across Spain & Worldwide"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "نضمن وصول مستنداتك الأصلية والمترجمة إلى يدك أينما كنت بأقصى درجات الأمان والسرعة:"
                    : "We guarantee the safe, expedited transit of your vital records right to your hands, wherever you reside:"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center gap-2 text-[#032C48] font-bold mb-2">
                      <MapPin className="w-5 h-5 text-[#F15F22]" />
                      <span>{isRTL ? "داخل إسبانيا" : "Inside Spain"}</span>
                    </div>
                    <p className="text-sm text-[#032C48]/75 leading-relaxed mb-3">
                      {isRTL
                        ? "شحن سريع إلى كافة المدن والمقاطعات الإسبانية (برشلونة، فالنسيا، مالقة، إشبيلية، جزر الكناري والباليار) مع إمكانية استلام الأوراق من منزلك."
                        : "Express courier to all Spanish provinces (Barcelona, Valencia, Málaga, Seville, Canary & Balearic Islands) with home pickup."}
                    </p>
                    <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-[#032C48]">
                      {isRTL ? "تسليم خلال ٢٤ - ٤٨ ساعة" : "24 - 48h Courier"}
                    </span>
                  </div>

                  <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center gap-2 text-[#032C48] font-bold mb-2">
                      <Globe2 className="w-5 h-5 text-[#F15F22]" />
                      <span>{isRTL ? "حول العالم (دولي)" : "Worldwide Courier"}</span>
                    </div>
                    <p className="text-sm text-[#032C48]/75 leading-relaxed mb-3">
                      {isRTL
                        ? "شحن دولي مؤمّن وموثوق عبر DHL أو FedEx إلى مصر، دول الخليج العربي، أوروبا، وأمريكا الشمالية مع رقم تتبع فوري حتى باب بيتك."
                        : "Secured international express air courier via DHL or FedEx to Egypt, the GCC, Europe, and North America with live parcel tracking."}
                    </p>
                    <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#032C48]">
                      {isRTL ? "شحن دولي مؤمن ومغلق" : "Insured International Express"}
                    </span>
                  </div>
                </div>

                {/* Digital Delivery Callout */}
                <div className="p-4 sm:p-5 bg-[#EEF4F8] rounded-xl border border-slate-200/80 text-xs sm:text-sm text-[#032C48]/85 font-medium flex items-start gap-3">
                  <span className="p-1.5 rounded-lg bg-[#F15F22]/10 text-[#F15F22] shrink-0 mt-0.5 inline-flex items-center justify-center">
                    <Lightbulb className="w-4 h-4" />
                  </span>
                  <p className="leading-relaxed">
                    <strong>{isRTL ? "التسليم الرقمي الفوري: " : "Instant Certified PDF: "}</strong>
                    {isRTL
                      ? "بجانب الأصول الورقية، نرسل لك نسخة رقمية معتمدة بالتوقيع الإلكتروني الرسمي للمترجم المحلف كود التحقق الآمن (CSV)، وهي صالحة للتقديم الفوري عبر منصات الهجرة دون انتظار الشحنة."
                      : "Alongside physical paper sets, we issue certified electronic PDFs signed digitally with secure verification codes (CSV), ready for immediate online upload."}
                  </p>
                </div>
              </div>

              {/* ─── SECTION: Workflow Process ─── */}
              <div id="process" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight whitespace-nowrap">
                    {isRTL ? "خطوات العمل — الرد خلال ٢٤ ساعة" : "How It Works — 24h Assessment"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-4">
                  {processSteps.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex items-start gap-4 hover:border-[#032C48]/25 transition-colors"
                    >
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#032C48] text-white flex items-center justify-center font-bold text-sm sm:text-base shrink-0 shadow-xs">
                        {st.step}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm sm:text-base text-[#032C48] mb-1">
                          {st.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                          {st.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Eligible Documents ─── */}
              <div id="documents" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "المستندات التي نترجمها ونوثقها بانتظام" : "Eligible Documents We Regularly Translate & Legalize"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      titleAr: "الشهادات الأكاديمية والجامعية",
                      titleEn: "Academic & University Degrees",
                      descAr: "شهادات البكالوريوس، الماجستير، الثانوية العامة، كشوف الدرجات، والخطط الدراسية لمعادلة الشهادات (Homologación).",
                      descEn: "Bachelor's, Master's, high school diplomas, academic transcripts, and course syllabi for official homologation."
                    },
                    {
                      titleAr: "شهادات الحالة المدنية والأحوال الشخصية",
                      titleEn: "Civil Registry & Vital Records",
                      descAr: "شهادات الميلاد، عقود الزواج، وثائق الطلاق، وشهادات القيد الفردي والعائلي لمعاملات الإقامة ولم الشمل.",
                      descEn: "Birth certificates, marriage licenses, divorce decrees, and family registries for residency and family reunification."
                    },
                    {
                      titleAr: "الصحيفة الجنائية (الفيش والتشبيه)",
                      titleEn: "Criminal Background Checks",
                      descAr: "الصحف الجنائية الصادرة من مصر أو أي دولة عربية وأجنبية، مع تصديق الخارجية والأبوستيل لفيزا وإقامة إسبانيا.",
                      descEn: "Police clearance records from Egypt and worldwide jurisdictions with Hague Apostille and consular seals."
                    },
                    {
                      titleAr: "التوكيلات والعقود التجارية والشركات",
                      titleEn: "Powers of Attorney & Corporate Files",
                      descAr: "التوكيلات الرسمية الصادرة للأفراد والمحامين، السجلات التجارية، البطاقات الضريبية، والاتفاقيات الدولية.",
                      descEn: "Notarial powers of attorney, commercial registries, tax certificates, and cross-border commercial agreements."
                    },
                    {
                      titleAr: "كشوف الحسابات والوثائق المالية",
                      titleEn: "Bank Statements & Financial Proofs",
                      descAr: "كشوف الحسابات البنكية، خطابات جهة العمل، إثباتات الدخل السلبي لفيزا الإقامة غير الربحية ونوماد إسبانيا.",
                      descEn: "Bank statements, employment contracts, and passive income proofs for Non-Lucrative and Digital Nomad visas."
                    },
                    {
                      titleAr: "التقارير الطبية وشهادات اللياقة",
                      titleEn: "Medical Records & Health Certificates",
                      descAr: "الشهادات الطبية الرسمية الخالية من الأمراض السارية وفق اللائحة الصحية الدولية الصادرة للتقديم على التأشيرات.",
                      descEn: "Official medical certificates confirming compliance with International Health Regulations for visa filings."
                    }
                  ].map((doc, idx) => (
                    <div key={idx} className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                      <div className="flex items-center gap-2 font-bold text-[#032C48] mb-1.5 text-sm sm:text-base">
                        <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0" />
                        <span>{isRTL ? doc.titleAr : doc.titleEn}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                        {isRTL ? doc.descAr : doc.descEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: FAQ ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, index) => {
                    const isOpen = openFaq === index;
                    return (
                      <div
                        key={index}
                        className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs transition"
                      >
                        <button
                          onClick={() => toggleFaq(index)}
                          className="w-full flex items-center justify-between p-4 sm:p-5 text-start hover:bg-[#EEF4F8]/40 transition gap-4"
                        >
                          <span className="font-bold text-sm sm:text-base text-[#032C48]">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-[#032C48]/50 transition-transform shrink-0 ${
                              isOpen ? "rotate-180 text-[#F15F22]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="p-4 sm:p-5 pt-0 text-xs sm:text-sm text-[#032C48]/80 leading-relaxed border-t border-slate-100 bg-white">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile CTA Card */}
              <div className="block lg:hidden bg-[#032C48] text-white p-7 rounded-2xl shadow-xl text-center space-y-3">
                <h3 className="text-lg font-bold">
                  {isRTL ? "هل لديك مستندات ترغب بترجمتها وتوثيقها؟" : "Have Documents to Translate & Legalize?"}
                </h3>
                <p className="text-sm text-white/80">
                  {isRTL ? "أرسلها الآن واستلم تقييماً رسمياً شاملاً خلال ٢٤ ساعة عمل." : "Submit today to receive your full assessment within 24 working hours."}
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] text-white font-bold text-sm rounded-full shadow-md hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span>{isRTL ? "إرسال المستندات عبر واتساب" : "Send via WhatsApp"}</span>
                </a>
              </div>

            </div>

            {/* Sidebar Desktop Column (4 cols) */}
            <div className="lg:col-span-4">
              <Sidebar />
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
