import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Globe,
  Calendar,
  Clock,
  ChevronDown,
  CheckCircle2,
  MessageCircle,
  Mail,
  MapPin,
  HelpCircle,
  ArrowUpRight,
  Plane,
  Hotel,
  HeartPulse,
  FileText,
  Stamp,
  AlertTriangle,
  BadgeCheck,
  ClipboardList,
  Building2,
  CreditCard,
  Banknote,
  Camera,
  Fingerprint,
  BookOpen,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.schengenVisa || "مرحباً، أود الاستفسار عن خدمة تجهيز ملف تأشيرة شنغن من مصر"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: isRTL ? "ما هي خدمة تجهيز ملف الشنغن؟" : "What is Schengen File Preparation?" },
    { id: "benefits", label: isRTL ? "ماذا تشمل الباقة؟" : "What's Included?" },
    { id: "documents", label: isRTL ? "المستندات المطلوبة منك" : "Documents You Need" },
    { id: "process", label: isRTL ? "خطوات العمل" : "Our Process" },
    { id: "facts", label: isRTL ? "معلومات سريعة عن الشنغن" : "Schengen Quick Facts" },
    { id: "notes", label: isRTL ? "إرشادات وملاحظات مهمة" : "Important Notes" },
    { id: "guides", label: isRTL ? "أدلة وتقارير قانونية" : "Legal Guides" },
    { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
  ];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* Primary Action Card */}
      <div className="bg-[#032C48] text-white p-7 rounded-[5px] border-0 shadow-xl relative overflow-hidden">
        {/* Subtle Watermark */}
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-[5px] bg-[#F15F22] text-white tracking-wide mb-4">
            {isRTL ? "🇪🇬 من مصر فقط حالياً" : "🇪🇬 Egypt Only (Currently)"}
          </span>

          <h3 className="text-xl font-bold text-white mb-2 leading-snug">
            {isRTL ? "جهّز ملفك بثقة" : "Prepare Your File with Confidence"}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {isRTL
              ? "فريق متخصص يجهز لك ملف شنغن احترافي ومتكامل يعزّز فرص قبولك ويغنيك عن التعقيدات."
              : "Our specialized team prepares a professional, complete Schengen dossier that maximizes your approval chances."}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact?service=schengen-visa`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-[5px] shadow-md"
            >
              <span>{isRTL ? "ابدأ تجهيز ملفك الآن" : "Start Your File Now"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm transition-colors rounded-[5px] shadow-sm active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span>{isRTL ? "تواصل عبر واتساب" : "Chat on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-[5px] border border-[#032C48]/10 shadow-xs">
        <h4 className="text-sm font-bold text-[#032C48] mb-4 pb-2.5 border-b border-[#032C48]/10 flex items-center justify-between">
          <span>{isRTL ? "محتويات الدليل" : "Guide Contents"}</span>
          <span className="w-2 h-2 rounded-[5px] bg-[#F15F22]" />
        </h4>
        <ul className="space-y-2">
          {tocItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-[13px] text-[#032C48]/75 hover:text-[#F15F22] hover:bg-[#EEF4F8] transition-colors rounded-[5px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-[5px] bg-[#032C48]/30 shrink-0" />
                <span className="truncate">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Madrid Headquarters Contacts */}
      <div className="bg-[#F8FAFC] p-6 rounded-[5px] border border-[#032C48]/10 shadow-xs text-xs space-y-3.5">
        <div className="flex items-center gap-2 font-bold text-sm text-[#032C48] pb-2 border-b border-[#032C48]/10">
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

function SchengenVisa() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "٢٩ دولة" : "29 Countries",
        label: isRTL ? "دول الشنغن المتاحة" : "Schengen Destinations",
      },
      {
        value: isRTL ? "ملف متكامل" : "Full Dossier",
        label: isRTL ? "تجهيز شامل من الألف للياء" : "Complete A-to-Z Preparation",
      },
      {
        value: isRTL ? "🇪🇬 مصر" : "🇪🇬 Egypt",
        label: isRTL ? "متاح حالياً من مصر فقط" : "Currently Available from Egypt",
      },
      {
        value: isRTL ? "جميع الأغراض" : "All Purposes",
        label: isRTL ? "سياحة • عمل • زيارة" : "Tourism • Business • Visit",
      },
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
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Plane,
        title: isRTL ? "حجوزات الطيران المبدئية المعتمدة" : "Verified Flight Reservations",
        desc: isRTL
          ? "حجوزات طيران مبدئية مؤكدة ومعتمدة لغرض التأشيرة (ذهاب وعودة) دون الحاجة لشراء التذاكر مسبقاً."
          : "Confirmed preliminary flight reservations (round-trip) accepted by consulates without upfront ticket purchase.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Hotel,
        title: isRTL ? "حجوزات الفنادق المؤكدة" : "Confirmed Hotel Reservations",
        desc: isRTL
          ? "حجوزات فندقية مؤكدة تغطي كامل فترة الإقامة المطلوبة ومطابقة لخطة الرحلة المقدمة."
          : "Confirmed hotel bookings covering your entire stay, matched to your submitted travel itinerary.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: FileText,
        title: isRTL ? "خطاب التغطية وخطة الرحلة" : "Cover Letter & Travel Itinerary",
        desc: isRTL
          ? "صياغة خطاب تغطية احترافي مخصص يبرز الغرض من السفر وروابط العودة لمصر، مع خطة رحلة يومية مفصّلة."
          : "Professional personalized cover letter highlighting travel purpose and ties to Egypt, plus a detailed day-by-day itinerary.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: BadgeCheck,
        title: isRTL ? "تدقيق ومراجعة الملف الكامل" : "Full Dossier Review & Audit",
        desc: isRTL
          ? "مراجعة شاملة ودقيقة لكل مستنداتك (كشف حساب بنكي، خطاب HR، سجل تجاري، بطاقة ضريبية) لضمان التناسق والاكتمال قبل التقديم."
          : "Thorough review of all your documents (bank statements, HR letter, commercial register, tax card) ensuring consistency and completeness.",
        bg: "bg-[#EAEFF3]",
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
        desc: isRTL
          ? "خطاب HR معتمد من جهة العمل يوضح المسمى الوظيفي والراتب وتاريخ الالتحاق والإجازة الممنوحة."
          : "HR letter from employer stating job title, salary, joining date, and approved leave.",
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
        step: isRTL ? "١" : "1",
        title: isRTL ? "التواصل والإستشارة المجانية" : "Free Consultation",
        desc: isRTL
          ? "تواصل معنا عبر الواتساب أو نموذج التواصل وأخبرنا بالدولة والغرض من السفر وموعد الرحلة المتوقع."
          : "Contact us via WhatsApp or our form. Share your target country, travel purpose, and expected dates.",
      },
      {
        step: isRTL ? "٢" : "2",
        title: isRTL ? "إرسال المستندات الأساسية" : "Submit Your Documents",
        desc: isRTL
          ? "أرسل لنا صوراً واضحة من جواز السفر وكشف الحساب البنكي وإثبات العمل وبقية الأوراق المطلوبة."
          : "Send us clear copies of your passport, bank statement, employment proof, and other required documents.",
      },
      {
        step: isRTL ? "٣" : "3",
        title: isRTL ? "تجهيز الملف الاحترافي" : "Professional File Preparation",
        desc: isRTL
          ? "نقوم بتجهيز ملفك الكامل: حجوزات الطيران والفنادق، خطاب التغطية، خطة الرحلة، وتعبئة الاستمارة."
          : "We prepare your complete dossier: flights, hotels, cover letter, itinerary, and application form.",
      },
      {
        step: isRTL ? "٤" : "4",
        title: isRTL ? "مراجعة نهائية وتسليم" : "Final Review & Delivery",
        desc: isRTL
          ? "مراجعة شاملة للملف بالكامل ثم تسليمه لك جاهزاً ومنظماً للتقديم في مركز التأشيرات (BLS / VFS / TLS)."
          : "Full review of the complete file, then delivered to you organized and ready for submission at the visa center (BLS / VFS / TLS).",
      },
    ],
    [isRTL]
  );

  // Quick Facts
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "مدة التأشيرة القصوى" : "Max Visa Duration",
        value: isRTL ? "٩٠ يوماً خلال ١٨٠ يوم" : "90 days within 180 days",
        icon: Calendar,
      },
      {
        label: isRTL ? "التأمين الطبي المطلوب" : "Insurance Required",
        value: isRTL ? "تغطية لا تقل عن ٣٠,٠٠٠€" : "Minimum €30,000 coverage",
        icon: HeartPulse,
      },
      {
        label: isRTL ? "مدة دراسة الطلب" : "Processing Time",
        value: isRTL ? "١٥ يوم عمل تقريباً" : "Approx. 15 working days",
        icon: Clock,
      },
      {
        label: isRTL ? "أنواع التأشيرة المتاحة" : "Visa Types",
        value: isRTL ? "سياحية • أعمال • زيارة عائلية" : "Tourist • Business • Family Visit",
        icon: Globe,
      },
      {
        label: isRTL ? "مراكز التقديم في مصر" : "Visa Centers in Egypt",
        value: isRTL ? "BLS • VFS Global • TLScontact" : "BLS • VFS Global • TLScontact",
        icon: Building2,
      },
      {
        label: isRTL ? "الدول الأكثر طلباً" : "Most Requested Countries",
        value: isRTL ? "إسبانيا • إيطاليا • فرنسا • ألمانيا" : "Spain • Italy • France • Germany",
        icon: Plane,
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
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      <SEO
        titleKey="seo.schengenVisa.title"
        descriptionKey="seo.schengenVisa.description"
        image="/images/services/schengen-egypt.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/schengen-egypt.jpg"
            alt="Schengen Visa Preparation"
            className="w-full h-full object-cover object-[center_45%] transition-transform duration-200"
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
            <h1 className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight drop-shadow-sm ${isRTL ? "font-cairo" : "font-roboto"}`}>
              {isRTL ? "تجهيز ملف تأشيرة شنغن" : "Schengen Visa File Preparation"}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/70 font-medium">
              {isRTL ? "🇪🇬 الخدمة متاحة حالياً للمقيمين والمواطنين في جمهورية مصر العربية" : "🇪🇬 Currently available for residents and citizens of Egypt"}
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Key Highlights Bar
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#E6EFF6] text-[#032C48] py-3 sm:py-6 lg:py-7 border-t border-[#032C48]/10 relative z-20 shadow-2xs">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="grid grid-cols-4 gap-1 sm:gap-4 lg:gap-8 divide-x divide-[#032C48]/10 rtl:divide-x-reverse items-center">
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
                    {isRTL ? "ما هي خدمة تجهيز ملف الشنغن؟" : "What is Schengen File Preparation?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {isRTL
                      ? "خدمة متكاملة ومتخصصة لتجهيز ملف تأشيرة شنغن من مصر لأي دولة أوروبية في منطقة الشنغن. نتولى إعداد كل ما يلزم من حجوزات الطيران والفنادق والتأمين الطبي وخطاب التغطية والاستمارة الرسمية، مع تدقيق شامل لجميع مستنداتك لضمان ملف قوي ومقنع."
                      : "A comprehensive, specialized service for preparing Schengen visa files from Egypt for any European country in the Schengen zone. We handle everything from flight and hotel reservations to medical insurance, cover letter, and official form, with thorough review of all your documents to ensure a strong, convincing dossier."}
                  </p>
                  <p className="text-[#032C48]/80">
                    {isRTL
                      ? "مع تزايد نسب الرفض بسبب أخطاء شائعة في تجهيز الأوراق — كعدم تناسق كشف الحساب مع خطة الرحلة، أو غياب خطاب التغطية المقنع، أو عدم اكتمال المستندات — نوفر لك ملفاً احترافياً متكاملاً يعكس جدية طلبك ويعالج كل الثغرات التي تؤدي للرفض."
                      : "With increasing rejection rates due to common file preparation mistakes — such as bank statement inconsistency with travel plan, missing convincing cover letter, or incomplete documentation — we provide you with a professional, complete dossier that reflects the seriousness of your application and addresses all gaps that lead to rejection."}
                  </p>
                  <p>
                    {isRTL
                      ? "الخدمة متاحة لجميع أنواع تأشيرات شنغن: السياحية، وزيارة العائلة أو الأصدقاء (مع أو بدون دعوة)، وتأشيرة الأعمال والمؤتمرات. نخدم المواطنين والمقيمين في مصر من القاهرة والإسكندرية وكافة المحافظات."
                      : "The service covers all Schengen visa types: tourism, family/friend visits (with or without invitation), and business/conference visas. We serve citizens and residents in Egypt from Cairo, Alexandria, and all governorates."}
                  </p>
                </div>
              </div>

              {/* ─── SECTION: Package Inclusions ─── */}
              <div id="benefits" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "ماذا تشمل الباقة الشاملة؟" : "What Does the Full Package Include?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-3">
                  {packageItems.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3 sm:p-6 ${item.bg} rounded-[5px] border-0 shadow-2xs flex flex-col justify-between hover:shadow-md transition-all duration-300`}
                      >
                        <div>
                          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-[5px] bg-white text-[#F15F22] flex items-center justify-center mb-2 sm:mb-4 shadow-xs">
                            <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                          </div>
                          <h3 className="text-xs sm:text-lg font-bold text-[#032C48] mb-1 sm:mb-2 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-[11px] sm:text-sm text-[#032C48]/75 leading-snug sm:leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Legal Alert Banner ─── */}
              <div
                id="alert"
                className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-[5px] shadow-xs"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#F15F22] shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider">
                    {isRTL ? "تنويه قانوني شفاف" : "Transparent Legal Disclaimer"}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {isRTL
                    ? "نضمن تجهيز ملف تأشيرة احترافي ومتكامل بأعلى معايير القبول. قرار منح التأشيرة أو رفضها هو قرار سيادي خاص بالقنصلية ولا يمكن لأي جهة التحكم فيه. ملفنا المحترف يعزّز فرصك بشكل كبير ويتجنب أسباب الرفض الشائعة."
                    : "We guarantee a professional, complete visa dossier prepared to the highest acceptance standards. The decision to grant or deny a visa is a sovereign consular decision that no entity can control. Our professional dossier significantly boosts your chances and avoids common rejection reasons."}
                </p>
              </div>

              {/* ─── SECTION: Documents Required ─── */}
              <div id="documents" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "المستندات المطلوبة منك" : "Documents You Need to Provide"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                  {requiredDocs.map((doc, idx) => {
                    const Icon = doc.icon;
                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 bg-white rounded-[5px] border border-[#032C48]/10 shadow-xs flex items-start gap-3 sm:gap-4 hover:border-[#032C48]/25 transition-colors"
                      >
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-[5px] bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm sm:text-base font-bold text-[#032C48] mb-0.5">
                            {doc.title}
                          </h4>
                          <p className="text-xs sm:text-sm text-[#032C48]/70 leading-relaxed">
                            {doc.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Our Process Steps ─── */}
              <div id="process" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "خطوات العمل" : "Our Process"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="space-y-4">
                  {processSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 sm:gap-5 items-start"
                    >
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#032C48] text-white flex items-center justify-center font-black text-base sm:text-lg shrink-0 shadow-md">
                        {step.step}
                      </div>
                      <div className="pt-1 min-w-0">
                        <h4 className="text-base sm:text-lg font-bold text-[#032C48] mb-1">
                          {step.title}
                        </h4>
                        <p className="text-sm sm:text-base text-[#032C48]/75 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Quick Facts Grid ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "معلومات سريعة عن تأشيرة شنغن" : "Schengen Visa Quick Facts"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className="p-3 sm:p-6 bg-white rounded-[5px] border border-[#032C48]/10 shadow-xs flex flex-col sm:flex-row items-start gap-2 sm:gap-4 hover:border-[#032C48]/25 transition-colors"
                      >
                        <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-[5px] bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] sm:text-xs text-[#032C48]/60 font-semibold uppercase tracking-wider mb-0.5 sm:mb-1 truncate">
                            {fact.label}
                          </p>
                          <p className="text-xs sm:text-base font-bold text-[#032C48] leading-snug">
                            {fact.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Important Notes ─── */}
              <div id="notes" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "إرشادات وملاحظات مهمة" : "Important Notes & Tips"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="space-y-3">
                  {[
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
                      ? "إذا كان لديك تاريخ سفر سابق لدول شنغن، أرفق صور التأشيرات السابقة — هذا يعزز ملفك بشكل كبير."
                      : "If you have previous Schengen travel history, include copies of past visas — this significantly strengthens your file.",
                  ].map((note, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 px-4 py-3 bg-white rounded-[5px] shadow-2xs"
                    >
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#F15F22] shrink-0 mt-0.5" />
                      <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                        {note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
              <div id="guides" className="scroll-mt-28 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F15F22] mb-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>{isRTL ? "مكتبة المعرفة القانونية" : "Legal Knowledge Base"}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                      {isRTL ? "أدلة وتقارير متخصصة لتأشيرة شنغن من مصر" : "Detailed Schengen Visa Guides from Egypt"}
                    </h2>
                    <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                  </div>
                  <Link
                    to={`/${currentLang}/articles`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors"
                  >
                    <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {[
                    {
                      slug: "reasons-schengen-visa-rejection-egypt-solutions",
                      tag: isRTL ? "أسباب الرفض والتظلمات" : "Rejections & Appeals",
                      title: isRTL
                        ? "أسباب رفض تأشيرة شنغن من مصر: شرح البندين 10 و 13 وكيفية تقديم تظلم ناجح"
                        : "Schengen Visa Refusal from Egypt: Clauses 10 & 13 and Successful Appeals",
                      desc: isRTL
                        ? "تفكيك أسباب الشك القنصلي، إثبات الروابط بمصر، وصياغة التظلم الرسمي للقنصل العام."
                        : "Understanding consular doubt reasons, proving ties to Egypt, and submitting legal appeals.",
                    },
                    {
                      slug: "bank-statement-schengen-visa-egypt-guide-2026",
                      tag: isRTL ? "الحساب البنكي والملاءة" : "Bank Statements",
                      title: isRTL
                        ? "دليل إعداد كشف الحساب البنكي لتأشيرة شنغن من مصر: شروط الحركة والحد الأدنى 2026"
                        : "Bank Statement Guide for Schengen Egypt: Financial Movement & 2026 Minimums",
                      desc: isRTL
                        ? "حساب الحد الأدنى لليوم (113.40€)، تجنب فخ الإيداع المفاجئ، وضوابط كشف الـ 6 أشهر."
                        : "Calculating the €113.40 daily requirement, avoiding lump-sum red flags, and 6-month rules.",
                    },
                  ].map((guide, idx) => (
                    <Link
                      key={idx}
                      to={`/${currentLang}/article/${guide.slug}`}
                      className="group flex flex-col justify-between p-5 bg-white rounded-[5px] border border-[#032C48]/10 hover:border-[#F15F22] hover:shadow-md transition-all duration-200"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-[3px] bg-[#EEF4F8] text-[#032C48] group-hover:bg-[#F15F22] group-hover:text-white transition-colors">
                            {guide.tag}
                          </span>
                          <span className="text-xs text-[#032C48]/40 group-hover:text-[#F15F22] transition-colors">
                            <ArrowUpRight className="w-4 h-4" />
                          </span>
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug font-cairo">
                          {guide.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[#032C48]/70 leading-relaxed line-clamp-2">
                          {guide.desc}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#032C48]/10 flex items-center justify-between text-[11px] font-bold text-[#F15F22]">
                        <span>{isRTL ? "اقرأ الدليل الكامل" : "Read Full Guide"}</span>
                        <span>←</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: FAQ ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className={`rounded-[5px] border transition-all duration-300 ${
                          isOpen
                            ? "border-[#F15F22]/30 shadow-md bg-white"
                            : "border-[#032C48]/10 shadow-xs bg-white hover:border-[#032C48]/20"
                        }`}
                      >
                        <button
                          onClick={() => toggleFaq(idx)}
                          className="w-full flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 text-start gap-3"
                          aria-expanded={isOpen}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <HelpCircle
                              className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-colors ${
                                isOpen ? "text-[#F15F22]" : "text-[#032C48]/40"
                              }`}
                            />
                            <span className="text-sm sm:text-base font-bold text-[#032C48]">
                              {faq.q}
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 sm:w-5 sm:h-5 text-[#032C48]/50 shrink-0 transition-transform duration-300 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 sm:px-6 pb-5 sm:pb-6">
                            <div className="h-px bg-[#032C48]/10 mb-4" />
                            <p className="text-sm sm:text-base text-[#032C48]/80 leading-relaxed ps-7 sm:ps-8">
                              {faq.a}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>


            </div>

            {/* Sidebar Column (4 cols) */}
            <div className="lg:col-span-4">
              <Sidebar />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SchengenVisa;
