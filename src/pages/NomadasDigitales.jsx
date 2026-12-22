import React, { memo, useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Laptop,
  ShieldCheck,
  Globe,
  Users,
  Award,
  Clock,
  Check,
  MessageCircle,
  Mail,
  MapPin,
  ArrowUpRight,
  Info,
  X,
} from "lucide-react";
import SEO from "../components/SEO";
import ServiceHero from "../components/services/ServiceHero";
import ServiceStatsBar from "../components/services/ServiceStatsBar";
import {
  EditorialHeading,
  SnapshotLedger,
  IncomeCalculator,
  TaxRegimeSheet,
  ApprovalsGallery,
  HairlineFaq,
  GuidesShelf,
} from "../components/services/DigitalNomadSections";
import { CONTACT, getWhatsAppUrl } from "@/config/constants";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";

const TOC_SECTION_IDS = [
  "what-is",
  "eligibility",
  "paths",
  "taxes",
  "proofs",
  "faq",
  "guides",
];

// Quiet private-client advisory sidebar: one focal navy card + open-canvas outline
const Sidebar = memo(({ tocItems, activeSection, currentLang, isRTL, whatsappUrl }) => {
  return (
    <aside className="space-y-7 hidden lg:block">
      {/* Primary Consultation Card */}
      <div className="bg-[#032C48] text-white p-6 rounded-lg shadow-[0_18px_42px_-16px_rgba(3,44,72,0.45)] relative overflow-hidden">
        <div
          className="absolute -bottom-12 -end-12 w-40 h-40 opacity-[0.09] pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/images/logostencil.svg"
            alt=""
            width="160"
            height="160"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>
        <div
          className="absolute -top-16 -start-12 w-40 h-40 rounded-full bg-[#F15F22]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          <div className="space-y-2">
            <h3 className={`text-xl font-extrabold text-white leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? "تحدّث مع فريقنا في مدريد" : "Talk to our Madrid team"}
            </h3>
            <p className="text-sm text-white/80 leading-relaxed">
              {isRTL
                ? "نراجع عقودك وكشف دخلك قبل التقديم، لنخبرك بوضوح إن كان ملفك جاهزاً."
                : "We check your contract and bank statements first, and tell you plainly if your file is ready."}
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              to={`/${currentLang}/contact/?service=digital-nomad`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-lg shadow-[0_8px_20px_-6px_rgba(241,95,34,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#032C48]"
            >
              <span>{isRTL ? "احجز مراجعة مجانية" : "Book a free review"}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm transition-colors rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MessageCircle className="w-4 h-4 text-[#34D399] shrink-0" aria-hidden="true" />
              <span>{isRTL ? "راسلنا على واتساب" : "Message on WhatsApp"}</span>
            </a>
          </div>

          <div className="pt-4 border-t border-white/15 flex items-center justify-between text-[11px] text-white/75">
            <span>{isRTL ? "العربية · English · Español" : "English · العربية · Español"}</span>
            <span className="tabular-nums">{isRTL ? "20 يوم عمل" : "20 working days"}</span>
          </div>
        </div>
      </div>

      {/* Borderless Vertical Outline (no extra card wrapper) */}
      <nav aria-label={isRTL ? "محتويات الصفحة" : "Page contents"} className="px-1">
        <div className="text-xs font-bold text-[#64748B] mb-3">
          {isRTL ? "في هذه الصفحة" : "On this page"}
        </div>
        <ul className="border-s border-[#CBD5E1] space-y-0.5">
          {tocItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`block ps-4 py-1.5 -ms-px border-s-2 text-[13px] leading-snug transition-colors ${
                    isActive
                      ? "border-[#F15F22] text-[#032C48] font-bold"
                      : "border-transparent text-[#64748B] hover:text-[#032C48] hover:border-[#032C48]/30 font-medium"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quiet Madrid Office Info */}
      <div className="pt-5 border-t border-[#E2E8F0] px-1 space-y-2.5 text-xs text-[#64748B]">
        <div className="flex items-center gap-2 font-bold text-[#032C48]">
          <MapPin className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <span>{isRTL ? "مكتب مدريد" : "Madrid office"}</span>
        </div>
        <p className="leading-relaxed">{CONTACT.address}</p>
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-[#F15F22] shrink-0" aria-hidden="true" />
          <a
            href={`mailto:${CONTACT.email}`}
            dir="ltr"
            className="text-[#032C48] hover:text-[#F15F22] transition-colors font-medium"
          >
            {CONTACT.email}
          </a>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

function NomadasDigitales() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);
  const [selectedProof, setSelectedProof] = useState(null);
  const [activeSection, setActiveSection] = useState("what-is");

  const whatsappUrl = getWhatsAppUrl("digitalNomad", isRTL);

  // Scroll-spy for sidebar outline (deterministic top-down scan so initial state stays on first section)
  useEffect(() => {
    const updateActive = () => {
      if (window.scrollY < 260) {
        setActiveSection("what-is");
        return;
      }
      const threshold = 160;
      let current = TOC_SECTION_IDS[0];
      for (const id of TOC_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  // Lock body scroll and close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProof(null);
    };
    if (selectedProof) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProof]);

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة والأرقام" : "Overview & terms" },
      { id: "eligibility", label: isRTL ? "الأهلية وحاسبة الدخل" : "Eligibility & calculator" },
      { id: "paths", label: isRTL ? "مسارات التقديم" : "Application paths" },
      { id: "taxes", label: isRTL ? "الضرائب وبيكهام" : "Tax regimes" },
      { id: "proofs", label: isRTL ? "موافقات رسمية" : "Client approvals" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
      { id: "guides", label: isRTL ? "الأدلة الكاملة" : "Guides library" },
    ],
    [isRTL]
  );

  // Key stats passed to shared ServiceStatsBar
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "٣ سنوات" : "3 Years" },
      { value: isRTL ? "٣٬٠٠١€ شهرياً" : "€3,001 Monthly" },
      { value: isRTL ? "٢٩ دولة" : "29 Countries" },
      { value: isRTL ? "٢٤٪ ضريبة" : "24% Tax" },
    ],
    [isRTL]
  );

  // Ledger snapshot cells
  const snapshotItems = useMemo(
    () => [
      {
        label: isRTL ? "الحد الأدنى للدخل" : "Minimum income",
        value: isRTL ? "3,001 €" : "€3,001",
        note: isRTL ? "إجمالي شهرياً (200% SMI)" : "Gross monthly (200% SMI)",
        dir: "ltr",
      },
      {
        label: isRTL ? "صلاحية الإقامة الأولى" : "Initial validity",
        value: isRTL ? "3 سنوات" : "3 years",
        note: isRTL ? "من داخل إسبانيا · سنة بالقنصلية" : "Via UGE · 1 yr via consulate",
      },
      {
        label: isRTL ? "مدة دراسة الملف" : "Review time",
        value: isRTL ? "20 يوم عمل" : "20 working days",
        note: isRTL ? "صمت إداري إيجابي" : "Positive administrative silence",
      },
      {
        label: isRTL ? "الضريبة الثابتة" : "Beckham tax",
        value: "24%",
        note: isRTL ? "لمدة 6 سنوات متتالية" : "Flat rate for 6 tax years",
        dir: "ltr",
      },
      {
        label: isRTL ? "التجديد والدوام" : "Renewal path",
        value: isRTL ? "5 سنوات" : "5 years",
        note: isRTL ? "تؤهل للإقامة الدائمة" : "Toward EU permanent residency",
      },
      {
        label: isRTL ? "عملاء داخل إسبانيا" : "Spanish clients",
        value: isRTL ? "حتى 20%" : "Up to 20%",
        note: isRTL ? "من إجمالي الدخل السنوي" : "Of total annual gross income",
      },
    ],
    [isRTL]
  );

  // Core benefits (open canvas hairline list)
  const benefits = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "إقامة قانونية كاملة" : "Full legal residency",
        desc: isRTL
          ? "تحصل على بطاقة إقامة بيومترية ورقم هوية أجنبي رسمي."
          : "You get a biometric TIE card and official Spanish NIE.",
      },
      {
        icon: Laptop,
        title: isRTL ? "عمل عن بُعد بحرية" : "Remote work without borders",
        desc: isRTL
          ? "تعمل لصالح شركات وعملاء بالخارج مع هامش 20% داخل إسبانيا."
          : "Keep foreign clients and earn up to 20% locally in Spain.",
      },
      {
        icon: Clock,
        title: isRTL ? "مسار إلكتروني سريع" : "Fast electronic filing",
        desc: isRTL
          ? "فحص مباشر من مدريد خلال 20 يوم عمل بدلاً من انتظار القنصليات."
          : "Direct UGE review in 20 working days instead of embassy queues.",
      },
      {
        icon: Users,
        title: isRTL ? "إقامة وعمل للأسرة" : "Family included from day one",
        desc: isRTL
          ? "يحق للزوج العمل داخل إسبانيا وللأطفال الالتحاق بالمدارس."
          : "Spouses get open work rights; children access public schooling.",
      },
      {
        icon: Globe,
        title: isRTL ? "تنقل حر في شنغن" : "Schengen freedom",
        desc: isRTL
          ? "سفر دون تأشيرة عبر 29 دولة أوروبية."
          : "Visa-free movement across all 29 Schengen countries.",
      },
      {
        icon: Award,
        title: isRTL ? "طريق للإقامة الدائمة" : "Counts toward permanency",
        desc: isRTL
          ? "كل سنة إقامة تُحتسب بالكامل ضمن شرط الـ 5 سنوات."
          : "Every year counts in full toward 5-year permanent residency.",
      },
    ],
    [isRTL]
  );

  // Tax regime structured props
  const standardTax = useMemo(
    () => ({
      title: isRTL ? "الضريبة على صافي الربح" : "Standard IRPF (net profit)",
      subtitle: isRTL
        ? "تدفع الضريبة فقط على ما يتبقى بعد خصم مصاريف عملك الفعلية."
        : "You pay tax only on profits left after deducting real business costs.",
      points: [
        t("digitalNomad.taxes.standard.p1"),
        t("digitalNomad.taxes.standard.p2"),
        t("digitalNomad.taxes.standard.p3"),
        t("digitalNomad.taxes.standard.p4"),
      ],
      verdict: t("digitalNomad.taxes.standard.verdict"),
    }),
    [t, isRTL]
  );

  const beckhamTax = useMemo(
    () => ({
      title: isRTL ? "قانون بيكهام: 24% ثابتة" : "Beckham Law (24% flat)",
      subtitle: isRTL
        ? "نسبة مقطوعة تحمي الدخل المرتفع من الشرائح التصاعدية."
        : "A fixed ceiling that shields higher earnings from progressive brackets.",
      points: [
        t("digitalNomad.taxes.beckham.p1"),
        t("digitalNomad.taxes.beckham.p2"),
        t("digitalNomad.taxes.beckham.p3"),
        t("digitalNomad.taxes.beckham.p4"),
      ],
      verdict: t("digitalNomad.taxes.beckham.verdict"),
    }),
    [t, isRTL]
  );

  // Verified Official Approvals Data
  const clientProofs = useMemo(
    () => [
      {
        id: "nomad-autonomo-dec-2026",
        title: isRTL
          ? "موافقة إقامة 3 سنوات حتى ديسمبر 2029"
          : "3-year approval until December 2029",
        image: "/images/articles/approval-digital-nomad-egypt-autonomo-2029.jpg",
        alt: isRTL
          ? "قرار موافقة رسمي لإقامة الرحل الرقميين في إسبانيا حتى ديسمبر 2029 لمستقل مصري"
          : "Official Spain Digital Nomad 3-Year Residence Approval Until December 2029 for Egyptian Freelancer",
        authority: "UGE-CE Madrid",
        validity: isRTL ? "عمل حر" : "Autónomo",
        articleSlug: isRTL
          ? "aprobacion-nomada-digital-espana-egipto-autonomo-diciembre-2026"
          : "spain-digital-nomad-visa-approved-egypt-autonomo-december-2026",
      },
      {
        id: "nomad-silencio-positivo",
        title: isRTL
          ? "موافقة 3 سنوات بالصمت الإداري الإيجابي"
          : "3-year grant via positive administrative silence",
        image: "/images/articles/approval-digital-nomad-egypt-silencio-positivo.jpg",
        alt: isRTL
          ? "قرار موافقة إقامة الرحل الرقميين في إسبانيا 3 سنوات بالصمت الإداري الإيجابي"
          : "Official Spain Digital Nomad 3-Year Residence Approval via Positive Administrative Silence",
        authority: "UGE-CE Madrid",
        validity: isRTL ? "عمل حر" : "Autónomo",
        articleSlug: isRTL
          ? "aprobacion-nomada-digital-espana-silencio-administrativo-positivo"
          : "spain-digital-nomad-visa-approved-positive-administrative-silence",
      },
      {
        id: "nomad-family-approval",
        title: isRTL
          ? "موافقة إقامة أفراد عائلة الرحالة الرقمي"
          : "Family member residency approved until 2029",
        image: "/images/articles/approval-nomada-digital-familiares-espana.jpg",
        alt: isRTL
          ? "قرار موافقة إقامة أفراد عائلة الرحالة الرقمي في إسبانيا حتى 2029"
          : "Official Spain Digital Nomad Family Member Residence Approval Until 2029",
        authority: "UGE-CE Madrid",
        validity: isRTL ? "عائلة" : "Family",
        articleSlug: isRTL
          ? "aprobacion-residencia-familiares-teletrabajador-nomada-digital-espana"
          : "spain-digital-nomad-family-residency-approved-law-14-2013",
      },
      {
        id: "nomad-egypt",
        title: isRTL
          ? "موافقة إقامة 3 سنوات لمستقل مصري"
          : "Direct 3-year approval for Egyptian freelancer",
        image: "/images/articles/approval-digital-nomad-egypt-autonomo.jpg",
        alt: isRTL ? "موافقة رسمية لإقامة الرحل الرقميين في إسبانيا" : "Official Spain Digital Nomad Resolution",
        authority: "UGE-CE Madrid",
        validity: isRTL ? "3 سنوات" : "3 Years",
        articleSlug: isRTL
          ? "caso-real-aprobacion-nomada-digital-egipto-autonomo-3-anos"
          : "real-case-approval-spain-digital-nomad-egypt-freelancer",
      },
      {
        id: "nomad-autonomo-uge",
        title: isRTL
          ? "منح رسمي لإقامة عمل عن بُعد لمدة 3 سنوات"
          : "Official 3-year remote residency grant",
        image: "/images/articles/approval-digital-nomad-egypt-autonomo-uge.jpg",
        alt: isRTL ? "قرار منح رسمي لإقامة العمل عن بعد في إسبانيا لمدة 3 سنوات لمستقل" : "Official Spanish Digital Nomad 3-Year Residence Grant",
        authority: "UGE-CE Madrid",
        validity: isRTL ? "عمل حر" : "Autónomo",
        articleSlug: isRTL
          ? "concesion-oficial-residencia-nomada-digital-egipto-autonomo-madrid"
          : "official-concession-spain-digital-nomad-residency-autonomo",
      },
      {
        id: "menor-espana",
        title: isRTL
          ? "موافقة إقامة لمولود في إسبانيا وعائلته"
          : "Residency for minor born in Spain & family",
        image: "/images/articles/approval-residencia-menor-nacido-espana.jpg",
        alt: isRTL ? "موافقة رسمية لتسوية إقامة طفل مولود في إسبانيا" : "Official Spanish Residency Approval for Minor Born in Spain",
        authority: "Extranjería",
        validity: isRTL ? "إقامة وعمل" : "Residency",
        articleSlug: isRTL
          ? "aprobacion-residencia-menor-nacido-espana-nacionalidad-un-ano"
          : "approval-residency-child-born-spain-spanish-citizenship-one-year",
      },
    ],
    [isRTL]
  );

  // FAQs (preserved verbatim for FAQPage rich results)
  const faqs = useMemo(
    () => [
      {
        q: t("digitalNomad.faq.q1.q", "هل يمكنني العمل مع عملاء إسبان؟"),
        a: t("digitalNomad.faq.q1.a", "نعم، يُسمح بالعمل مع شركات وعملاء داخل إسبانيا بشرط ألا يتجاوز الدخل المحلي ٢٠٪ من إجمالي دخلك السنوي."),
      },
      {
        q: t("digitalNomad.faq.q2.q", "هل يمكن إضافة أفراد الأسرة في نفس الطلب؟"),
        a: t("digitalNomad.faq.q2.a", "نعم، يمكنك إضافة الزوج أو الشريك المسجل والأطفال المعالين. يحصل المرافقون البالغون على حق العمل المباشر وحق التعليم لأطفالك."),
      },
      {
        q: t(
          "digitalNomad.faq.q3.q",
          isRTL ? "هل تؤدي إقامة الرحل الرقميين في إسبانيا إلى الإقامة الدائمة والجنسية الإسبانية؟" : "Can Spain Digital Nomad Visa lead to permanent residency and citizenship?"
        ),
        a: t(
          "digitalNomad.faq.q3.a",
          isRTL
            ? "نعم، تُحتسب سنوات إقامة العمل عن بعد (ديجيتال نوماد) بنسبة 100% ضمن فترة الـ 5 سنوات المطلوبة قانونياً للتقديم على الإقامة الدائمة في الاتحاد الأوروبي (Larga Duración)، كما تؤهل حامليها للتقديم على الجنسية الإسبانية وجواز السفر بعد استيفاء المدة القانونية المقررة."
            : "Yes. All years spent on Spain's Digital Nomad Residence permit count 100% toward the 5-year requirement for Spanish and EU Permanent Residency (Residencia de Larga Duración), as well as Spanish citizenship and passport eligibility."
        ),
      },
      {
        q: t(
          "digitalNomad.faq.q4.q",
          isRTL ? "ما هو الفرق بين التقديم عبر قنصلية إسبانيا والتقديم من داخل إسبانيا عبر UGE؟" : "What is the difference between applying at a Spanish consulate vs. inside Spain via UGE?"
        ),
        a: t(
          "digitalNomad.faq.q4.a",
          isRTL
            ? "التقديم عبر القنصلية يمنحك تأشيرة لسنة واحدة ويخضع لمواعيد قنصلية قد تتأخر لشهور. بينما التقديم من داخل إسبانيا (بتأشيرة شنغن سياحية) يمنحك تصريح إقامة مباشراً لمدة 3 سنوات تصدره وحدة كبار المستثمرين بمدريد (UGE-CE) خلال 20 يوم عمل فقط مع تطبيق قاعدة الصمت الإداري الإيجابي (Silencio Positivo)."
            : "Consular applications grant a 1-year visa and are subject to embassy appointment queues. Applying from within Spain (on a tourist Schengen visa) grants an immediate 3-year residency permit processed directly by the UGE-CE in Madrid in 20 working days under the favorable administrative silence doctrine."
        ),
      },
      {
        q: t(
          "digitalNomad.faq.q5.q",
          isRTL ? "هل الأفضل لي اختيار قانون بيكهام (24%) أم نظام ضرائب الأوتونومو على صافي الربح؟" : "Which is better for me: the Beckham Law (24%) or the standard Autónomo tax regime on net profit?"
        ),
        a: t(
          "digitalNomad.faq.q5.a",
          isRTL
            ? "يعتمد ذلك على حجم دخلك ونفقاتك: إذا كان دخلك يتجاوز 55,000€–60,000€ سنوياً ومصروفاتك المهنية منخفضة، فإن قانون بيكهام (24% ثابتة) يوفر لك مبالغ طائلة مقارنة بشرائح IRPF التصاعدية (التي تصل إلى 47%). أما إذا كان دخلك معتدلاً أو لديك نفقات عمل تشغيلية مرتفعة قابلة للخصم، فإن نظام الأوتونومو يتيح لك خصم كافة المصاريف وسداد الضريبة على صافي الربح فقط، مما يجعل نسبتك الفعلية أقل بكثير. يجري خبراؤنا محاكاة ضريبية مسبقة لتحديد الأوفر لك."
            : "It depends on your gross revenue and overhead: If you earn over €55,000–€60,000 annually with low business costs, the Beckham Law (24% flat rate) saves you substantial taxes compared to standard progressive brackets reaching 47%. Conversely, if your income is moderate or you have significant deductible business expenses, the standard Autónomo regime allows you to deduct expenses and pay tax solely on net profits, yielding an effective rate below 24%. Our tax team runs a pre-filing simulation to identify your best option."
        ),
      },
      {
        q: t(
          "digitalNomad.faq.q6.q",
          isRTL ? "هل تقبل الهجرة الإسبانية عقود وفواتير العمل الحر عبر منصات مثل Deel وUpwork؟" : "Does Spain accept remote contractor agreements from platforms like Deel and Upwork?"
        ),
        a: t(
          "digitalNomad.faq.q6.a",
          isRTL
            ? "نعم رسمياً، تعتمد وحدة الهجرة الإسبانية (UGE) عقود العمل الحر وفواتير المنصات الرقمية مثل Deel وUpwork وFiverr Workspace والشركات الأجنبية، شريطة إثبات استمرار التعاقد لأكثر من 3 أشهر وتقديم كشف حساب بنكي يثبت استلام 3,001€ شهرياً على الأقل."
            : "Yes. The Spanish UGE officially recognizes remote contractor agreements, invoices, and payment summaries from platforms like Deel, Upwork, and foreign LLCs, provided contracts have been active for at least 3 months with bank statements proving income of at least €3,001/month."
        ),
      },
      {
        q: t(
          "digitalNomad.faq.q7.q",
          isRTL ? "ما هي شروط التأمين الطبي المطلوب لفيزا الرحل الرقميين في إسبانيا؟" : "What private health insurance is required for Spain's Digital Nomad Visa?"
        ),
        a: t(
          "digitalNomad.faq.q7.a",
          isRTL
            ? "يُشترط تقديم وثيقة تأمين صحي إسباني خاص من شركة مرخصة في إسبانيا، يغطي كامل مدة الإقامة، وشاملاً لجميع الخدمات الطبية بدون دفع مشترك (Sin Copago) وبدون فترات انتظار (Sin Carencia) مساوياً للتغطية الوطنية الإسبانية."
            : "Applicants must provide a comprehensive private health insurance policy from an authorized Spanish insurer with zero copay (Sin Copago), zero waiting periods (Sin Carencia), and full coverage equivalent to the Spanish National Health System."
        ),
      },
    ],
    [t, isRTL]
  );

  // All 12 SEO guides grouped for the filterable reading shelf
  const relatedGuides = useMemo(
    () => [
      {
        group: "requirements",
        slug: "digital-nomad-visa-spain-requirements-2026",
        tag: isRTL ? "الدخل والعقود" : "Income & contracts",
        title: isRTL ? "شروط الفيزا وحساب الدخل المطلوب" : "Requirements & salary breakdown",
        desc: isRTL ? "عتبة 3,001 € شهرياً والمعالين وشروط العقود." : "The €3,001 threshold, dependents, and contract proofs.",
      },
      {
        group: "requirements",
        slug: "beckham-law-digital-nomad-spain-taxes-2026",
        tag: isRTL ? "الضرائب" : "Taxes",
        title: isRTL ? "ضرائب الرحل الرقميين وقانون بيكهام" : "Beckham Law & remote taxes",
        desc: isRTL ? "متى توفر عليك نسبة 24% الثابتة فعلياً." : "When the flat 24% regime actually saves money.",
      },
      {
        group: "process",
        slug: "digital-nomad-spain-consulate-vs-uge-application-2026",
        tag: isRTL ? "مسار التقديم" : "Filing path",
        title: isRTL ? "القنصلية أم التقديم الداخلي في مدريد؟" : "Consulate vs. UGE Madrid",
        desc: isRTL ? "مقارنة تأشيرة السنة بإقامة 3 سنوات المباشرة." : "Comparing the 1-year visa to the 3-year permit.",
      },
      {
        group: "requirements",
        slug: "autonomo-freelancer-spain-digital-nomad-guide-2026",
        tag: isRTL ? "العمل الحر" : "Freelancers",
        title: isRTL ? "دليل التسجيل كمستقل وإدارة الفواتير" : "Autónomo registration & invoicing",
        desc: isRTL ? "اشتراك 80 € شهرياً وخصم المصاريف التشغيلية." : "The €80 Tarifa Plana and expense deductions.",
      },
      {
        group: "life",
        slug: "best-spanish-cities-digital-nomads-cost-comparison-2026",
        tag: isRTL ? "المدن والمعيشة" : "Cities",
        title: isRTL ? "مدريد أم فالنسيا أم مالقة؟" : "Madrid vs. Valencia vs. Málaga",
        desc: isRTL ? "الإيجار، سرعات الإنترنت، ومجتمعات العمل." : "Rents, fiber speeds, and daily living costs.",
      },
      {
        group: "requirements",
        slug: "seguro-medico-nomadas-digitales-espana-2026",
        tag: isRTL ? "التأمين الصحي" : "Health insurance",
        title: isRTL ? "شروط بوليصة التأمين الصحي المقبولة" : "Accepted health insurance rules",
        desc: isRTL ? "تأمين بدون دفع مشترك أو فترات انتظار." : "Zero copay and zero waiting-period policies.",
      },
      {
        group: "process",
        slug: "renovacion-residencia-nomada-digital-espana-2-anos",
        tag: isRTL ? "التجديد" : "Renewal",
        title: isRTL ? "تجديد إقامة العمل عن بُعد والضرائب" : "Renewing your nomad residency",
        desc: isRTL ? "شهادات خلو المديونيات وإثبات استمرار الدخل." : "Tax clearance and updated SMI checks.",
      },
      {
        group: "process",
        slug: "motivos-denegacion-visa-nomada-digital-espana-soluciones",
        tag: isRTL ? "الرفض والطعن" : "Appeals",
        title: isRTL ? "أسباب الرفض وكيفية الطعن أمام UGE" : "Common refusals & legal appeals",
        desc: isRTL ? "الرد على إخطار الاستكمال خلال 10 أيام." : "Answering 10-day requerimientos cleanly.",
      },
      {
        group: "life",
        slug: "spain-digital-nomad-visa-family-dependents",
        tag: isRTL ? "العائلة" : "Family",
        title: isRTL ? "إلحاق الزوج والأبناء وحقوق العمل" : "Bringing spouse & children",
        desc: isRTL ? "الدخل الإضافي المطلوب والمستندات الرسمية." : "Dependent income math and required records.",
      },
      {
        group: "process",
        slug: "remote-employee-vs-contractor-spain-digital-nomad-social-security",
        tag: isRTL ? "التأمينات" : "Social security",
        title: isRTL ? "الموظف مقابل المستقل والتغطية الاجتماعية" : "Employee vs. contractor coverage",
        desc: isRTL ? "تجاوز عقبة شهادة التغطية عبر عقود B2B." : "Handling missing bilateral coverage treaties.",
      },
      {
        group: "life",
        slug: "spain-digital-nomad-visa-permanent-residency-citizenship-travel-limits",
        tag: isRTL ? "الإقامة الدائمة" : "Long-term",
        title: isRTL ? "الإقامة الدائمة والجنسية وأيام الغياب" : "Permanent residency & travel limits",
        desc: isRTL ? "احتساب السنوات وحدود السفر خارج إسبانيا." : "5-year tracking and absence thresholds.",
      },
      {
        group: "life",
        slug: "renting-apartment-banking-padron-digital-nomads-spain",
        tag: isRTL ? "السكن والبنوك" : "Housing & banking",
        title: isRTL ? "استئجار شقة وفتح حساب واستخراج البادرون" : "Renting, banking & Padrón setup",
        desc: isRTL ? "السكن بدون راتب إسباني وتجهيز موعد البصمات." : "Finding a flat and booking TIE biometrics.",
      },
    ],
    [isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL ? "إقامة الرحل الرقميين في إسبانيا" : "Digital Nomad Residency Spain",
        serviceType: "Digital Nomad Visa & Legal Residency",
        provider: {
          "@type": "Organization",
          name: "CrossWorld",
          url: "https://www.crossworldspain.com",
        },
        areaServed: [
          { "@type": "Country", name: "Spain" },
          { "@type": "Country", name: "Egypt" },
          { "@type": "Country", name: "Saudi Arabia" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "Qatar" },
          { "@type": "Country", name: "Kuwait" },
        ],
        audience: {
          "@type": "Audience",
          audienceType: isRTL
            ? "الموظفون عن بُعد والمستقلون ومقيمو الخليج العربي والمهندسون التقنيون في مصر"
            : "Remote employees, independent contractors (Deel/Upwork/B2B), GCC expats, and Egyptian tech freelancers",
        },
        description: isRTL
          ? "خدمات قانونية لإقامة وتأشيرة الرحل الرقميين في إسبانيا (3 سنوات عبر UGE-CE خلال 20 يوم عمل) بدخل 3,001 يورو شهرياً، تشمل ملفات مقيمي الخليج (السعودية والإمارات وقطر والكويت) والمستقلين في مصر (عقود Deel وUpwork وتسجيل Autónomo باشتراك Tarifa Plana البالغ 80 يورو) وقانون بيكهام 24%."
          : "Legal representation for Spain's Digital Nomad Residency (3-year UGE-CE permit in 20 working days, €3,001/mo threshold, 24% Beckham Law), tailored for GCC expats (Saudi Arabia, UAE, Qatar, Kuwait) and Egyptian remote freelancers using Deel, Upwork, foreign LLCs, and Spanish Autónomo registration (€80/mo Tarifa Plana).",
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
        titleKey="seo.digitalNomad.title"
        descriptionKey="seo.digitalNomad.description"
        image="/images/services/card-digital-nomad.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "إقامة العمل عن بُعد" : "Digital Nomad Visa"}
        title={isRTL ? "إقامة العمل عن بُعد في إسبانيا" : "Spain Digital Nomad Visa"}
        subtitle={
          isRTL
            ? "مسار إقامة الرحل الرقميين لمدة 3 سنوات عبر وحدة الشركات الكبرى (UGE) في مدريد."
            : "Three-year residency for remote employees and freelancers via Spain's UGE in Madrid."
        }
        imageSrc="/images/services/hero-digital-nomad.webp"
        imageAlt={isRTL ? "العمل عن بعد من مقهى في مدريد" : "Remote worker at a sunny Madrid cafe terrace"}
        objectPosition="68% 22%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <section className="py-10 sm:py-14 lg:py-20 bg-[#F8FAFB] relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile / Tablet Section Jump Strip */}
          <nav
            aria-label={isRTL ? "انتقل إلى قسم" : "Jump to section"}
            className="lg:hidden mb-8 -mx-4 px-4 overflow-x-auto no-scrollbar"
          >
            <div className="flex items-center gap-2 w-max">
              {tocItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-semibold text-[#032C48] hover:border-[#F15F22] hover:text-[#F15F22] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-10 items-start">
            {/* Main Content Column — unified single dossier container */}
            <div className="min-w-0">
              <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-[0_1px_2px_rgba(3,44,72,0.04),0_14px_34px_-18px_rgba(3,44,72,0.1)] px-5 py-7 sm:p-8 lg:p-10 divide-y divide-[#E2E8F0]">
              {/* ═══ 1. OVERVIEW: Humanized intro + Architectural Ledger + Open Benefits + Calm Notice ═══ */}
              <div id="what-is" className="scroll-mt-28 space-y-7 pb-10 sm:pb-12">
                <EditorialHeading
                  title={
                    isRTL
                      ? "ما هي إقامة الرحل الرقميين في إسبانيا؟"
                      : "How Spain's Digital Nomad Visa works"
                  }
                  isRTL={isRTL}
                />

                <div
                  className="max-w-[66ch] text-base sm:text-[17px] text-[#334155] leading-[1.8] space-y-4"
                  style={{ textWrap: "pretty" }}
                >
                  <p>
                    {isRTL
                      ? "تسمح لك إقامة العمل عن بُعد بالعيش بشكل قانوني في إسبانيا مع أسرتك أثناء استمرار عملك لصالح شركتك أو عملائك خارج البلاد. أقرّها قانون الشركات الناشئة الإسباني لاستقطاب الموظفين عن بُعد والمستقلين من خارج الاتحاد الأوروبي."
                      : "This permit lets non-EU remote employees and freelancers live lawfully in Spain with their families while keeping their work abroad. Spain introduced it under the Startup Act to make long-term relocation straightforward for international talent."}
                  </p>
                  <p>
                    {isRTL
                      ? "يمكنك التقديم من بلدك عبر القنصلية الإسبانية (تأشيرة لسنة واحدة)، أو مباشرةً من داخل إسبانيا خلال زيارة سياحية للحصول على إقامة لمدة 3 سنوات. نجهّز يومياً ملفات المقيمين في الخليج (السعودية، الإمارات، قطر، الكويت) والمستقلين في مصر سواء بعقود عمل أو منصات العمل الحر وتسجيل Autónomo."
                      : "You can apply abroad at a Spanish consulate for a 1-year visa, or file directly inside Spain on a tourist entry for an immediate 3-year residence permit. We handle files daily for GCC residents (Saudi Arabia, UAE, Qatar, Kuwait) and Egyptian freelancers using direct contracts, Deel, Upwork, and Spanish Autónomo registration."}
                  </p>
                </div>

                {/* Key Terms Ledger */}
                <div id="facts" className="scroll-mt-28">
                  <SnapshotLedger items={snapshotItems} />
                </div>

                {/* Open-Canvas Benefits (zero nested card clutter) */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-2">
                  {benefits.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.title}
                        className="flex items-start gap-3.5 pb-5 border-b border-[#E2E8F0]"
                      >
                        <Icon className="w-5 h-5 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-[15px] font-bold text-[#032C48] leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed mt-1">
                            {item.desc}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Calm Parchment Legal Notice */}
                <div
                  id="alert"
                  className="flex items-start gap-3 p-4 sm:p-5 rounded-lg bg-[#FFF8F0] border border-orange-200/80 text-[#334155]"
                >
                  <Info className="w-4 h-4 text-[#F15F22] shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-xs sm:text-[13.5px] leading-relaxed">
                    <strong className="text-[#032C48] font-bold me-1.5">
                      {t("digitalNomad.alert.title", isRTL ? "تحديث مهم:" : "Heads up:")}
                    </strong>
                    {t(
                      "digitalNomad.alert.text",
                      isRTL
                        ? "تدقق وحدة الهجرة الإسبانية حالياً في مطابقة كشوف الحسابات البنكية (3,001 € شهرياً على الأقل) وعقود العمل وتغطية الضمان الاجتماعي."
                        : "Spanish immigration strictly checks bank statements (€3,001/mo minimum), active contracts, and social coverage or Autónomo registration."
                    )}
                  </div>
                </div>
              </div>

              {/* ═══ 2. ELIGIBILITY & INTERACTIVE INCOME CALCULATOR ═══ */}
              <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12">
                <EditorialHeading
                  title={isRTL ? "شروط الأهلية والدخل المطلوب" : "Who qualifies and how much you need"}
                  subtitle={
                    isRTL
                      ? "تحتاج لإثبات أمرين: خبرتك واستمرار عملك عن بُعد، ودخل شهري يغطي تكوين أسرتك."
                      : "You need to prove two things: your remote work track record, and steady income that covers your household."
                  }
                  isRTL={isRTL}
                />

                {/* Lightweight Professional Criteria Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-1">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#E9F5F0] text-[#0E6245] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm text-[#334155] leading-relaxed">
                      <strong className="text-[#032C48] block">
                        {isRTL ? "المؤهل أو الخبرة" : "Degree or experience"}
                      </strong>
                      {t(
                        "digitalNomad.eligibility.professional.degree",
                        isRTL
                          ? "شهادة جامعية معترف بها أو 3 سنوات خبرة مهنية موثقة في مجالك."
                          : "A recognized university degree, or 3 years of documented experience in your field."
                      )}
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#E9F5F0] text-[#0E6245] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm text-[#334155] leading-relaxed">
                      <strong className="text-[#032C48] block">
                        {isRTL ? "استمرارية التعاقد" : "Ongoing work history"}
                      </strong>
                      {t(
                        "digitalNomad.eligibility.professional.proof",
                        isRTL
                          ? "علاقة عمل سارية مع شركتك أو عملائك لمدة 3 أشهر على الأقل قبل التقديم."
                          : "At least 3 months of active employment or client work before you file."
                      )}
                    </p>
                  </div>
                </div>

                <IncomeCalculator
                  isRTL={isRTL}
                  tipText={t("digitalNomad.eligibility.financial.tip")}
                />
              </div>

              {/* ═══ 3. APPLICATION PATHWAYS (White vs Prestige Navy Pair) ═══ */}
              <div id="paths" className="scroll-mt-28 space-y-6 py-10 sm:py-12">
                <EditorialHeading
                  title={isRTL ? "من أين تتقدم بالطلب؟" : "Where to file your application"}
                  subtitle={
                    isRTL
                      ? "كلا المسارين قانونيان بالكامل، لكن التقديم من داخل إسبانيا يمنحك مدة أطول ورداً أسرع."
                      : "Both routes are legal. Filing inside Spain gives you a longer permit and a faster statutory deadline."
                  }
                  isRTL={isRTL}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                  {/* Path A — Calm Flat Card (borderless container) */}
                  <div className="p-6 sm:p-7 bg-[#F8FAFC] rounded-lg flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#64748B] bg-[#F1F5F9] px-3 py-1 rounded-lg">
                          {isRTL ? "المسار أ · من الخارج" : "Option A · Abroad"}
                        </span>
                        <span className="text-xs font-bold text-[#64748B] tabular-nums">
                          {isRTL ? "سنة واحدة" : "1 year"}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className={`text-lg sm:text-xl font-extrabold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {t(
                            "digitalNomad.paths.pathA.title",
                            isRTL ? "عبر القنصلية الإسبانية" : "Spanish consulate in your country"
                          )}
                        </h3>
                        <p className="text-sm text-[#475569] leading-relaxed">
                          {t("digitalNomad.paths.pathA.desc")}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8F0] text-xs font-semibold text-[#334155] flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#0E6245] shrink-0" aria-hidden="true" />
                      <span>
                        {isRTL
                          ? "مناسب لمن يفضّل استلام التأشيرة قبل السفر"
                          : "Good if you prefer visa approval before flying"}
                      </span>
                    </div>
                  </div>

                  {/* Path B — Featured Soft Mist Card (borderless container, no dark navy) */}
                  <div className="p-6 sm:p-7 bg-[#EEF4F8] rounded-lg flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#C2410C] bg-[#FCEEE7] border border-orange-200/80 px-3 py-1 rounded-lg">
                          {isRTL ? "المسار ب · الأكثر طلباً" : "Option B · Most chosen"}
                        </span>
                        <span className="text-xs font-bold text-[#032C48] tabular-nums">
                          {isRTL ? "3 سنوات" : "3 years"}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className={`text-lg sm:text-xl font-extrabold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {t(
                            "digitalNomad.paths.pathB.title",
                            isRTL ? "من داخل إسبانيا عبر UGE" : "Inside Spain via UGE Madrid"
                          )}
                        </h3>
                        <p className="text-sm text-[#334155] leading-relaxed">
                          {t("digitalNomad.paths.pathB.desc")}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#CBD5E1]/70 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#032C48]">
                        {isRTL ? "بت قانوني خلال 20 يوم عمل" : "Decision in 20 working days"}
                      </span>
                      <Link
                        to={`/${currentLang}/contact/?service=digital-nomad`}
                        className="font-bold text-[#C2410C] hover:text-[#032C48] inline-flex items-center gap-0.5 transition-colors shrink-0"
                      >
                        <span>{isRTL ? "ابدأ الآن" : "Get started"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Mobile / Tablet Mid-Page Advisory Prompt (warm parchment so it doesn't collide with Path B navy card) */}
                <div className="lg:hidden bg-[#FFF8F0] border border-orange-200/80 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className={`text-base font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {isRTL ? "غير متأكد أي مسار يناسبك؟" : "Not sure which route fits you?"}
                    </h3>
                    <p className="text-xs text-[#334155]">
                      {isRTL
                        ? "راجع عقودك ودخلك مجاناً مع فريقنا في مدريد."
                        : "Have our Madrid team review your contract and income for free."}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Link
                      to={`/${currentLang}/contact/?service=digital-nomad`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F15F22] hover:bg-[#d94f18] text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      <span>{isRTL ? "احجز مراجعة مجانية" : "Free review"}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-[#F8FAFC] text-[#032C48] border border-[#E2E8F0] text-xs font-bold rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#0E6245]" aria-hidden="true" />
                      <span>{isRTL ? "واتساب" : "WhatsApp"}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* ═══ 4. TAX REGIMES (Interactive Comparison Sheet) ═══ */}
              <div id="taxes" className="scroll-mt-28 space-y-6 py-10 sm:py-12">
                <EditorialHeading
                  title={isRTL ? "النظام الضريبي: أي خيار أوفر لك؟" : "Which tax regime saves you more?"}
                  subtitle={
                    isRTL
                      ? "تختار بين دفع الضريبة على صافي ربحك بعد المصاريف، أو نسبة ثابتة 24% بموجب قانون بيكهام."
                      : "Choose between progressive tax on net profit after deductions, or a flat 24% rate under the Beckham Law."
                  }
                  isRTL={isRTL}
                />
                <TaxRegimeSheet isRTL={isRTL} standard={standardTax} beckham={beckhamTax} />
              </div>

              {/* ═══ 5. VERIFIED OFFICIAL APPROVALS (Folio Gallery) ═══ */}
              <div id="proofs" className="scroll-mt-28 space-y-6 py-10 sm:py-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <EditorialHeading
                    title={isRTL ? "قرارات موافقة حقيقية لعملائنا" : "Official approvals from our clients"}
                    subtitle={
                      isRTL
                        ? "مستندات صادرة من مدريد مع حجب البيانات الشخصية احتراماً للخصوصية."
                        : "Issued by Madrid immigration authorities, with personal identifiers redacted."
                    }
                    isRTL={isRTL}
                  />
                </div>
                <ApprovalsGallery
                  isRTL={isRTL}
                  currentLang={currentLang}
                  proofs={clientProofs}
                  onInspect={setSelectedProof}
                />
              </div>

              {/* ═══ 7. FAQ (Open Hairline Accordion) ═══ */}
              <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12">
                <EditorialHeading
                  title={isRTL ? "أسئلة يتكرر طرحها قبل التقديم" : "Questions applicants ask first"}
                  isRTL={isRTL}
                />
                <HairlineFaq
                  faqs={faqs}
                  openFaq={openFaq}
                  onToggle={(idx) => setOpenFaq((prev) => (prev === idx ? null : idx))}
                  isRTL={isRTL}
                />
              </div>

              {/* ═══ 8. RELATED GUIDES (Filterable Reading Shelf) ═══ */}
              <div id="guides" className="scroll-mt-28 space-y-6 pt-10 sm:pt-12">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <EditorialHeading
                    title={isRTL ? "أدلة متعمقة لإقامة العمل عن بُعد" : "Read deeper before you apply"}
                    isRTL={isRTL}
                  />
                  <Link
                    to={`/${currentLang}/articles/`}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors shrink-0"
                  >
                    <span>{isRTL ? "كل المقالات" : "All articles"}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
                <GuidesShelf
                  isRTL={isRTL}
                  currentLang={currentLang}
                  guides={relatedGuides}
                />
              </div>
              </div>
            </div>

            {/* Sticky Sidebar Column */}
            <div className="lg:sticky lg:top-24 self-start">
              <Sidebar
                tocItems={tocItems}
                activeSection={activeSection}
                currentLang={currentLang}
                isRTL={isRTL}
                whatsappUrl={whatsappUrl}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Lightbox Modal for Approval Proofs ─── */}
      {selectedProof && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proof-modal-title"
          className="fixed inset-0 z-50 bg-[#021A2B]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain"
          onClick={() => setSelectedProof(null)}
        >
          <div
            className="bg-white rounded-lg max-w-3xl w-full overflow-hidden shadow-2xl relative my-auto flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#F8FAFC] px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3 shrink-0">
              <h3
                id="proof-modal-title"
                className={`text-sm font-bold text-[#032C48] line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}
              >
                {selectedProof.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="w-9 h-9 rounded-lg text-[#475569] hover:text-[#032C48] hover:bg-[#EEF4F8] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
                aria-label={isRTL ? "إغلاق النافذة" : "Close dialog"}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-[#EEF4F8]/60 overflow-y-auto flex items-center justify-center min-h-[280px]">
              <img
                src={getOptimizedImageUrl(selectedProof.image, { variant: "full", width: 960 })}
                alt={selectedProof.alt}
                className="max-h-[64vh] w-auto object-contain rounded-lg shadow-lg border border-[#E2E8F0] bg-white"
              />
            </div>

            <div className="px-5 py-4 bg-white border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] shrink-0">
              <div className="flex items-center gap-1.5 text-center sm:text-start">
                <ShieldCheck className="w-4 h-4 text-[#0E6245] shrink-0" aria-hidden="true" />
                <span>
                  {isRTL
                    ? "وثيقة رسمية معتمدة بعد حجب البيانات الشخصية."
                    : "Certified resolution with personal data redacted."}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Link
                  to={`/${currentLang}/article/${selectedProof.articleSlug}/`}
                  className="px-4 py-2 bg-[#032C48] hover:bg-[#083D61] text-white font-bold rounded-lg transition-colors inline-flex items-center gap-1"
                  onClick={() => setSelectedProof(null)}
                >
                  <span>{isRTL ? "قراءة القصة" : "Read case study"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedProof(null)}
                  className="px-4 py-2 border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#032C48] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {isRTL ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(NomadasDigitales);
