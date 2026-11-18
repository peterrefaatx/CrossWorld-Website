import React, { memo, useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Laptop,
  ShieldCheck,
  Globe,
  Users,
  Award,
  AlertTriangle,
  FileCheck2,
  Calendar,
  DollarSign,
  TrendingDown,
  Clock,
  Briefcase,
  ChevronDown,
  CheckCircle2,
  MessageCircle,
  Mail,
  MapPin,
  HelpCircle,
  ArrowUpRight,
  Lightbulb,
  ZoomIn,
  X,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";
import { getOptimizedImageUrl } from "@/utils/imageOptimizer";

// Sticky Architectural Sidebar matching HomeNew aesthetic with rounded-2xl
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.digitalNomad || "مرحباً، أود الاستفسار عن إقامة وتأشيرة الرحل الرقميين"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: t("digitalNomad.sidebar.toc.whatIs", "ما هي إقامة الرحل الرقميين؟") },
    { id: "facts", label: t("digitalNomad.sidebar.toc.facts", "نظرة سريعة ومعايير ٢٠٢٦") },
    { id: "eligibility", label: t("digitalNomad.sidebar.toc.eligibility", "شروط الأهلية والدخل المطلوب") },
    { id: "paths", label: t("digitalNomad.sidebar.toc.paths", "مسارات التقديم (قنصلية أو داخل إسبانيا)") },
    { id: "gulf-egypt", label: t("digitalNomad.sidebar.toc.gulfEgypt", isRTL ? "لمقيمي الخليج والـ Tech Freelancers" : "Gulf Expats & Egypt Tech Talent") },
    { id: "proofs", label: isRTL ? "موافقات رسمية معتمدة" : "Client Approvals" },
    { id: "taxes", label: t("digitalNomad.sidebar.toc.taxes", "الضرائب وقانون بيكهام ٢٤٪") },
    { id: "guides", label: isRTL ? "أدلة وإرشادات الإقامة" : "Residency Guides" },
    { id: "faq", label: t("digitalNomad.sidebar.toc.faq", "الأسئلة الشائعة") },
  ];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* Primary Action Card */}
      <div className="bg-[#032C48] text-white p-7 rounded-2xl border-0 shadow-xl relative overflow-hidden">
        {/* Subtle Watermark */}
        <div
          className="absolute -bottom-10 -right-10 rtl:-left-10 rtl:right-auto w-40 h-40 opacity-10 pointer-events-none select-none"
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

        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md bg-[#F15F22] text-white tracking-wide mb-4 shadow-2xs">
            {isRTL ? "تقييم أولي مجاني" : "Free Assessment"}
          </span>

          <h3 className={`text-xl font-bold text-white mb-2 leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
            {t("digitalNomad.sidebar.cta.title", "هل أنت مؤهل للتقديم؟")}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {t(
              "digitalNomad.sidebar.cta.desc",
              "راجع ملفك وعقود عملك ودخلك الشهري مع فريقنا قبل التقديم الرسمي."
            )}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact/?service=digital-nomad`}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-all duration-200 rounded-full shadow-md hover:-translate-y-0.5"
            >
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("digitalNomad.sidebar.cta.button", "احجز إستشارتك المجانية")}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-white/10 hover:bg-white/15 text-white border border-white/20 backdrop-blur-xs font-bold text-sm transition-all duration-200 rounded-full shadow-xs hover:-translate-y-0.5 active:scale-98"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span className={isRTL ? "font-cairo" : "font-heading"}>{t("digitalNomad.sidebar.cta.whatsapp", "تواصل عبر واتساب")}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h4 className={`text-sm font-bold text-[#032C48] mb-4 pb-2.5 border-b border-slate-100 flex items-center justify-between ${isRTL ? "font-cairo" : "font-heading"}`}>
          <span>{t("digitalNomad.sidebar.toc.title", "محتويات الدليل")}</span>
          <span className="w-2 h-2 rounded-full bg-[#F15F22]" />
        </h4>
        <ul className="space-y-1.5">
          {tocItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="flex items-center gap-2.5 px-3 py-2 text-xs sm:text-[13px] text-[#032C48]/75 hover:text-[#F15F22] hover:bg-slate-50 transition-colors rounded-xl font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#032C48]/50 shrink-0" />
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

function NomadasDigitales() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);
  const [selectedProof, setSelectedProof] = useState(null);

  // Lock body scroll and handle ESC key for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedProof(null);
    };
    if (selectedProof) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProof]);

  // Verified Official Approvals Data (Small Cards)
  const clientProofs = useMemo(
    () => [
      {
        id: "nomad-silencio-positivo",
        tag: isRTL ? "صمت إداري إيجابي · UGE مدريد" : "Positive Silence · UGE Madrid",
        title: isRTL
          ? "موافقة إقامة ٣ سنوات: بالصمت الإداري الإيجابي (Autónomo)"
          : "3-Year Residence Grant: Positive Administrative Silence",
        image: "/images/articles/approval-digital-nomad-egypt-silencio-positivo.jpg",
        alt: isRTL
          ? "قرار موافقة إقامة الرحل الرقميين في إسبانيا 3 سنوات بالصمت الإداري الإيجابي"
          : "Official Spain Digital Nomad 3-Year Residence Approval via Positive Administrative Silence",
        authority: "UGE-CE (Madrid)",
        validity: isRTL ? "٣ سنوات حتى ٢٠٢٩" : "3 Years (Nov 2029)",
        articleSlug: isRTL
          ? "aprobacion-nomada-digital-espana-silencio-administrativo-positivo"
          : "spain-digital-nomad-visa-approved-positive-administrative-silence",
      },
      {
        id: "nomad-family-approval",
        tag: isRTL ? "إقامة عائلة الرحالة · UGE مدريد" : "Nomad Family · UGE Madrid",
        title: isRTL
          ? "موافقة إقامة أفراد عائلة الرحالة الرقمي حتى ٢٠٢٩ (Ley 14/2013)"
          : "Family Residence Approval: Digital Nomad (Until 2029)",
        image: "/images/articles/approval-nomada-digital-familiares-espana.jpg",
        alt: isRTL
          ? "قرار موافقة إقامة أفراد عائلة الرحالة الرقمي في إسبانيا حتى 2029"
          : "Official Spain Digital Nomad Family Member Residence Approval Until 2029",
        authority: "UGE-CE (Madrid)",
        validity: isRTL ? "٣ سنوات حتى ٢٠٢٩" : "3+ Years (March 2029)",
        articleSlug: isRTL
          ? "aprobacion-residencia-familiares-teletrabajador-nomada-digital-espana"
          : "spain-digital-nomad-family-residency-approved-law-14-2013",
      },
      {
        id: "nomad-egypt",
        tag: isRTL ? "إقامة العمل عن بعد · UGE-CE" : "Digital Nomad · UGE Madrid",
        title: isRTL
          ? "موافقة إقامة ٣ سنوات: كـ Freelancer (Autónomo)"
          : "3-Year Residence Approval: Remote Freelancer",
        image: "/images/articles/approval-digital-nomad-egypt-autonomo.jpg",
        alt: isRTL ? "موافقة رسمية لإقامة الرحل الرقميين في إسبانيا" : "Official Spain Digital Nomad Resolution",
        authority: "UGE-CE (Madrid)",
        validity: isRTL ? "٣ سنوات مباشرة" : "Direct 3 Years",
        articleSlug: isRTL ? "caso-real-aprobacion-nomada-digital-egipto-autonomo-3-anos" : "real-case-approval-spain-digital-nomad-egypt-freelancer",
      },
      {
        id: "nomad-autonomo-uge",
        tag: isRTL ? "إقامة العمل عن بعد · UGE مدريد" : "Digital Nomad · UGE Madrid",
        title: isRTL
          ? "موافقة إقامة ٣ سنوات عن بُعد كـ Freelancer (Autónomo)"
          : "3-Year Residence Grant: Remote Freelancer",
        image: "/images/articles/approval-digital-nomad-egypt-autonomo-uge.jpg",
        alt: isRTL ? "قرار منح رسمي لإقامة العمل عن بعد في إسبانيا لمدة 3 سنوات لمستقل" : "Official Spanish Digital Nomad 3-Year Residence Grant",
        authority: "UGE-CE (Madrid)",
        validity: isRTL ? "٣ سنوات مباشرة" : "Direct 3 Years",
        articleSlug: isRTL ? "concesion-oficial-residencia-nomada-digital-egipto-autonomo-madrid" : "official-concession-spain-digital-nomad-residency-autonomo",
      },
      {
        id: "menor-espana",
        tag: isRTL ? "تسوية وضع عائلي · Extranjería" : "Family Regularization · Extranjería",
        title: isRTL
          ? "موافقة إقامة نظامية لمولود في إسبانيا وعائلته"
          : "Residency Approval: Minor Born in Spain & Family",
        image: "/images/articles/approval-residencia-menor-nacido-espana.jpg",
        alt: isRTL ? "موافقة رسمية لتسوية إقامة طفل مولود في إسبانيا" : "Official Spanish Residency Approval for Minor Born in Spain",
        authority: "Extranjería",
        validity: isRTL ? "إقامة وحق عمل" : "Residency & Work Rights",
        articleSlug: isRTL ? "aprobacion-residencia-menor-nacido-espana-nacionalidad-un-ano" : "approval-residency-child-born-spain-spanish-citizenship-one-year",
      },
    ],
    [isRTL]
  );

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  // 4 Key Metrics Data
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "٣ سنوات" : "3 Years",
        label: t("digitalNomad.hero.stats.validity", "صلاحية الإقامة المباشرة"),
      },
      {
        value: isRTL ? "٢٬٨٥٠€ / شهر" : "€2,850 / mo",
        label: t("digitalNomad.hero.stats.income", "الحد الأدنى للدخل الشهري"),
      },
      {
        value: isRTL ? "٢٩ دولة" : "29 Nations",
        label: t("digitalNomad.hero.stats.freedom", "حرية السفر عبر الشنغن"),
      },
      {
        value: isRTL ? "٢٤٪" : "24%",
        label: t("digitalNomad.hero.stats.tax", "ضريبة ثابتة (قانون بيكهام)"),
      },
    ],
    [t, isRTL]
  );

  // Benefits pillars
  const pillars = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "إقامة قانونية نظامية" : "Official Legal Residency",
        desc: isRTL
          ? "تصريح إقامة قانوني كامل يمنحك بطاقة إقامة بيومترية (TIE) ورقم هوية أجنبي رسمي (NIE)."
          : "Full legal residency granting you a biometric TIE card and official Spanish NIE number.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Laptop,
        title: isRTL ? "العمل عن بُعد بحرية" : "100% Remote Work Freedom",
        desc: isRTL
          ? "ممارسة عملك لصالح شركات أو عملاء خارج إسبانيا مع إمكانية تحقيق حتى ٢٠٪ من دخلك من عملاء داخل إسبانيا."
          : "Work remotely for global clients and companies, with up to 20% allowed from Spanish clients.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Clock,
        title: isRTL ? "معالجة سريعة (٢٠ يوم عمل)" : "20-Day Fast-Track",
        desc: isRTL
          ? "عند التقديم من داخل إسبانيا، يتم فحص الملف بموجب قانون الشركات الناشئة مع حل قانوني سريع."
          : "Applying from within Spain grants expedited processing by UGE-CE within 20 working days.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: Users,
        title: isRTL ? "إلحاق أفراد الأسرة" : "Family Inclusion",
        desc: isRTL
          ? "إمكانية ضم الزوج/الزوجة والأطفال والحصول على تصاريح إقامة وعمل متزامنة لجميع المرافقين."
          : "Include your spouse, partner, and dependent children with simultaneous residency and work rights.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة الأوروبية" : "Schengen Mobility",
        desc: isRTL
          ? "السفر بدون تأشيرة والإقامة عبر ٢٩ دولة في منطقة الشنغن الأوروبية دون أي قيود."
          : "Travel visa-free across 29 Schengen member states for business and leisure.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Award,
        title: isRTL ? "طريق الإقامة الدائمة والجنسية" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحسب سنوات الإقامة بالكامل ضمن فترة السنوات الـ ٥ المؤهلة للإقامة الدائمة في إسبانيا."
          : "All years count fully towards the 5-year requirement for Spanish Permanent Residency.",
        bg: "bg-[#EAEFF3]",
      },
    ],
    [isRTL]
  );

  // Quick Facts Data
  const quickFacts = useMemo(
    () => [
      {
        label: t("digitalNomad.quickFacts.validity", "صلاحية أولية"),
        value: t("digitalNomad.quickFacts.validityValue", "سنة (قنصلية) أو ٣ سنوات (داخل إسبانيا)"),
        icon: Calendar,
      },
      {
        label: t("digitalNomad.quickFacts.renewal", "التجديد"),
        value: t("digitalNomad.quickFacts.renewalValue", "قابلة للتمديد لسنتين حتى ٥ سنوات"),
        icon: FileCheck2,
      },
      {
        label: t("digitalNomad.quickFacts.minIncome", "الحد الأدنى للدخل"),
        value: t("digitalNomad.quickFacts.minIncomeValue", "٢٬٨٥٠€+ شهرياً (٢٠٠٪ من الحد الأدنى للأجور SMI)"),
        icon: DollarSign,
      },
      {
        label: t("digitalNomad.quickFacts.taxBenefit", "الميزة الضريبية"),
        value: t("digitalNomad.quickFacts.taxBenefitValue", "مؤهل لقانون بيكهام (ضريبة ثابتة ٢٤٪)"),
        icon: TrendingDown,
      },
      {
        label: t("digitalNomad.quickFacts.processing", "مدة دراسة الملف"),
        value: t("digitalNomad.quickFacts.processingValue", "٢٠ يوم عمل من داخل إسبانيا أو ٤٥ يوم بالقنصلية"),
        icon: Clock,
      },
      {
        label: t("digitalNomad.quickFacts.spanishClients", "التعاقد مع عملاء إسبان"),
        value: t("digitalNomad.quickFacts.spanishClientsValue", "مسموح قانونياً حتى ٢٠٪ من إجمالي الدخل"),
        icon: Briefcase,
      },
    ],
    [t]
  );

  // FAQs (Enhanced for High-Intent Organic Search Queries & Rich Snippets)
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
        q: t("digitalNomad.faq.q3.q", isRTL ? "هل تؤدي إقامة الرحل الرقميين في إسبانيا إلى الإقامة الدائمة والجنسية الإسبانية؟" : "Can Spain Digital Nomad Visa lead to permanent residency and citizenship?"),
        a: t("digitalNomad.faq.q3.a", isRTL
          ? "نعم، تُحتسب سنوات إقامة العمل عن بعد (ديجيتال نوماد) بنسبة 100% ضمن فترة الـ 5 سنوات المطلوبة قانونياً للتقديم على الإقامة الدائمة في الاتحاد الأوروبي (Larga Duración)، كما تؤهل حامليها للتقديم على الجنسية الإسبانية وجواز السفر بعد استيفاء المدة القانونية المقررة."
          : "Yes. All years spent on Spain's Digital Nomad Residence permit count 100% toward the 5-year requirement for Spanish and EU Permanent Residency (Residencia de Larga Duración), as well as Spanish citizenship and passport eligibility."),
      },
      {
        q: t("digitalNomad.faq.q4.q", isRTL ? "ما هو الفرق بين التقديم عبر قنصلية إسبانيا والتقديم من داخل إسبانيا عبر UGE؟" : "What is the difference between applying at a Spanish consulate vs. inside Spain via UGE?"),
        a: t("digitalNomad.faq.q4.a", isRTL
          ? "التقديم عبر القنصلية يمنحك تأشيرة لسنة واحدة ويخضع لمواعيد قنصلية قد تتأخر لشهور. بينما التقديم من داخل إسبانيا (بتأشيرة شنغن سياحية) يمنحك تصريح إقامة مباشراً لمدة 3 سنوات تصدره وحدة كبار المستثمرين بمدريد (UGE-CE) خلال 20 يوم عمل فقط مع تطبيق قاعدة الصمت الإداري الإيجابي (Silencio Positivo)."
          : "Consular applications grant a 1-year visa and are subject to embassy appointment queues. Applying from within Spain (on a tourist Schengen visa) grants an immediate 3-year residency permit processed directly by the UGE-CE in Madrid in 20 working days under the favorable administrative silence doctrine."),
      },
      {
        q: t("digitalNomad.faq.q5.q", isRTL ? "هل الأفضل لي اختيار قانون بيكهام (24%) أم نظام ضرائب الأوتونومو على صافي الربح؟" : "Which is better for me: the Beckham Law (24%) or the standard Autónomo tax regime on net profit?"),
        a: t("digitalNomad.faq.q5.a", isRTL
          ? "يعتمد ذلك على حجم دخلك ونفقاتك: إذا كان دخلك يتجاوز 55,000€–60,000€ سنوياً ومصروفاتك المهنية منخفضة، فإن قانون بيكهام (24% ثابتة) يوفر لك مبالغ طائلة مقارنة بشرائح IRPF التصاعدية (التي تصل إلى 47%). أما إذا كان دخلك معتدلاً أو لديك نفقات عمل تشغيلية مرتفعة قابلة للخصم، فإن نظام الأوتونومو يتيح لك خصم كافة المصاريف وسداد الضريبة على صافي الربح فقط، مما يجعل نسبتك الفعلية أقل بكثير. يجري خبراؤنا محاكاة ضريبية مسبقة لتحديد الأوفر لك."
          : "It depends on your gross revenue and overhead: If you earn over €55,000–€60,000 annually with low business costs, the Beckham Law (24% flat rate) saves you substantial taxes compared to standard progressive brackets reaching 47%. Conversely, if your income is moderate or you have significant deductible business expenses, the standard Autónomo regime allows you to deduct expenses and pay tax solely on net profits, yielding an effective rate below 24%. Our tax team runs a pre-filing simulation to identify your best option."),
      },
      {
        q: t("digitalNomad.faq.q6.q", isRTL ? "هل تقبل الهجرة الإسبانية عقود وفواتير العمل الحر عبر منصات مثل Deel وUpwork؟" : "Does Spain accept remote contractor agreements from platforms like Deel and Upwork?"),
        a: t("digitalNomad.faq.q6.a", isRTL
          ? "نعم رسمياً، تعتمد وحدة الهجرة الإسبانية (UGE) عقود العمل الحر وفواتير المنصات الرقمية مثل Deel وUpwork وFiverr Workspace والشركات الأجنبية، شريطة إثبات استمرار التعاقد لأكثر من 3 أشهر وتقديم كشف حساب بنكي يثبت استلام 2,850€ شهرياً على الأقل."
          : "Yes. The Spanish UGE officially recognizes remote contractor agreements, invoices, and payment summaries from platforms like Deel, Upwork, and foreign LLCs, provided contracts have been active for at least 3 months with bank statements proving income of at least €2,850/month."),
      },
      {
        q: t("digitalNomad.faq.q7.q", isRTL ? "ما هي شروط التأمين الطبي المطلوب لفيزا الرحل الرقميين في إسبانيا؟" : "What private health insurance is required for Spain's Digital Nomad Visa?"),
        a: t("digitalNomad.faq.q7.a", isRTL
          ? "يُشترط تقديم وثيقة تأمين صحي إسباني خاص من شركة مرخصة في إسبانيا، يغطي كامل مدة الإقامة، وشاملاً لجميع الخدمات الطبية بدون دفع مشترك (Sin Copago) وبدون فترات انتظار (Sin Carencia) مساوياً للتغطية الوطنية الإسبانية."
          : "Applicants must provide a comprehensive private health insurance policy from an authorized Spanish insurer with zero copay (Sin Copago), zero waiting periods (Sin Carencia), and full coverage equivalent to the Spanish National Health System."),
      },
    ],
    [t, isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "إقامة الرحل الرقميين في إسبانيا" : "Digital Nomad Residency Spain",
        "serviceType": "Digital Nomad Visa & Legal Residency",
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
          ? "خدمات استشارية وقانونية متخصصة للحصول على إقامة وتأشيرة العمل عن بعد (Digital Nomad) في إسبانيا."
          : "Specialized legal and consulting services to obtain Spain's Digital Nomad Residence Permit.",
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
        titleKey="seo.digitalNomad.title"
        descriptionKey="seo.digitalNomad.description"
        image="/images/digitalnomadhero.png"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Full Sunlit Laptop Workspace Photo Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/digitalnomadhero.png"
            alt={isRTL ? "مكتب عمل حديث للرحل الرقميين في إسبانيا" : "Modern remote workspace for digital nomads in Spain"}
            fetchPriority="high"
            decoding="async"
            width="1920"
            height="560"
            className="w-full h-full object-cover object-[center_55%] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. Title & Description Section (Navy Blue Background)
         ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#032C48] text-white py-6 sm:py-8 lg:py-10 relative overflow-hidden shadow-md">
        {/* Subtle Stencil Watermark */}
        <div
          className="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto w-24 h-24 sm:w-32 sm:h-32 opacity-10 pointer-events-none select-none"
          aria-hidden="true"
        >
          <img
            src="/images/logostencil.svg"
            alt=""
            width="128"
            height="128"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="w-full max-w-6xl text-center mx-auto space-y-3">
            {/* Main Headline with Cairo */}
            <h1 className={`text-xl sm:text-2xl md:text-3xl lg:text-[30px] xl:text-[36px] font-black tracking-tight text-white leading-snug sm:leading-tight lg:leading-tight break-words lg:break-normal lg:whitespace-nowrap text-balance px-1 ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? (
                <>
                  إقامة وفيزا الرحل الرقميين في إسبانيا{" "}
                  <span className="inline-block whitespace-nowrap">(ديجيتال نوماد 2026)</span>
                </>
              ) : (
                <>
                  Spain Digital Nomad Visa & 3-Year Residency{" "}
                  <span className="inline-block whitespace-nowrap">Guide (2026)</span>
                </>
              )}
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-white/85 leading-relaxed max-w-4xl mx-auto break-words text-balance px-1">
              {isRTL
                ? "الدليل القانوني الشامل للحصول على تصريح إقامة العمل عن بُعد لمدة 3 سنوات عبر UGE بمدريد، شروط الدخل 2,850€، ومزايا قانون بيكهام الضريبي (24%)."
                : "Complete legal roadmap to Spain's 3-year remote work permit via UGE Madrid, €2,850 monthly income criteria, and 24% Beckham Law flat tax shield."}
            </p>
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
                <div className="text-xs sm:text-lg lg:text-2xl xl:text-[28px] font-black text-[#032C48] tracking-tight text-center leading-tight">
                  {st.value}
                </div>
                <div className="text-[9px] sm:text-xs lg:text-sm text-[#032C48]/75 font-semibold mt-0.5 sm:mt-1 leading-tight text-center break-words">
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

              {/* ─── SECTION: What is Digital Nomad Visa? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.whatIs.title", isRTL ? "ما هي إقامة وفيزا ديجيتال نوماد في إسبانيا (Digital Nomad Visa)؟" : "What is Spain's Digital Nomad Visa & Remote Work Permit?")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>{t("digitalNomad.whatIs.intro1")}</p>
                  <p className="text-[#032C48]/80">{t("digitalNomad.whatIs.intro2")}</p>
                  <p>{t("digitalNomad.whatIs.intro3")}</p>
                </div>

                {/* Benefits Bento Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-3">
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
                          <h3 className={`text-xs sm:text-base lg:text-lg font-bold text-[#032C48] mb-1 sm:mb-2 leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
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
                className="bg-[#FFF8F0] border border-orange-200/80 p-5 sm:p-7 rounded-2xl shadow-xs relative overflow-hidden"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#F15F22]/10 text-[#F15F22] flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-[#F15F22]" />
                  </div>
                  <h3 className={`text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.alert.title", "تنبيه قانوني: تحديث متطلبات ٢٠٢٦")}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {t(
                    "digitalNomad.alert.text",
                    "تفرض وزارة الهجرة الإسبانية الآن مراجعة دقيقة ومطابقة إلكترونية لشهادات الدخل البنكي (٢٬٨٤٩€ شهرياً كحد أدنى) وعقود العمل السارية واتفاقيات الضمان الاجتماعي الدولية."
                  )}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts Bento Grid ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.quickFacts.title", isRTL ? "معايير وأرقام إقامة العمل عن بعد في إسبانيا (تحديث 2026)" : "Spain Digital Nomad Visa Key Facts & Benchmarks (2026)")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {quickFacts.map((fact, idx) => {
                    const Icon = fact.icon;
                    return (
                      <div
                        key={idx}
                        className="p-3.5 sm:p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 hover:border-[#032C48]/25 transition-all duration-200"
                      >
                        <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-slate-100 text-[#032C48] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#F15F22]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] sm:text-xs font-semibold text-[#032C48]/75 uppercase tracking-wider">
                            {fact.label}
                          </div>
                          <div className={`text-xs sm:text-base font-bold text-[#032C48] mt-0.5 sm:mt-1 leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                            {fact.value}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ─── SECTION: Eligibility & Financial Breakdown ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.eligibility.title", isRTL ? "شروط فيزا الرحل الرقميين في إسبانيا والحد الأدنى للدخل (2,850€)" : "Spain Digital Nomad Visa Requirements & Income Criteria (€2,850/mo)")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {t(
                    "digitalNomad.eligibility.intro",
                    "يتطلب قبول الملف استيفاء معيارين رئيسيين: الكفاءة المهنية، والقدرة المالية الموثقة."
                  )}
                </p>

                {/* Professional Criteria Bullets (Without Container Box) */}
                <div className="space-y-3 pt-2">
                  <h3 className={`text-base sm:text-lg font-bold text-[#032C48] flex items-center gap-2 ${isRTL ? "font-cairo" : "font-heading"}`}>
                    <CheckCircle2 className="w-5 h-5 text-[#F15F22]" />
                    <span>{t("digitalNomad.eligibility.professional.title", "١. الملف المهني والخبرة")}</span>
                  </h3>
                  <ul className="space-y-2.5 text-sm sm:text-base text-[#032C48]/85 leading-relaxed ps-7 list-disc marker:text-[#F15F22]">
                    <li>{t("digitalNomad.eligibility.professional.degree", "شهادة جامعية معترف بها، أو ٣ سنوات خبرة مهنية موثقة في مجالك الحالي.")}</li>
                    <li>{t("digitalNomad.eligibility.professional.proof", "إثبات العمل مع شركتك أو عملائك لمدة لا تقل عن ٣ أشهر قبل التقديم.")}</li>
                  </ul>
                </div>

                {/* Financial Table */}
                <div className="space-y-3 pt-2">
                  <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.eligibility.financial.title", "٢. جدول متطلبات الدخل الشهري والسنوي")}
                  </h3>

                  <div className="rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
                    <div className="grid grid-cols-3 bg-[#032C48] text-white p-3.5 text-xs sm:text-sm font-bold text-center">
                      <div>{t("digitalNomad.eligibility.financial.tableHeaders.family", "تكوين الأسرة")}</div>
                      <div>{t("digitalNomad.eligibility.financial.tableHeaders.monthly", "المتطلب الشهري")}</div>
                      <div>{t("digitalNomad.eligibility.financial.tableHeaders.annual", "الإجمالي السنوي")}</div>
                    </div>

                    {[
                      {
                        label: t("digitalNomad.eligibility.financial.rows.main", "المتقدم الرئيسي بمفرده"),
                        monthly: isRTL ? "٢٬٨٥٠€" : "€2,850",
                        annual: isRTL ? "٣٤٬٢٠٠€" : "€34,200",
                        highlight: false,
                      },
                      {
                        label: t("digitalNomad.eligibility.financial.rows.spouse", "+ الزوج / الشريك"),
                        monthly: isRTL ? "٣٬٨٨٩€" : "€3,889",
                        annual: isRTL ? "٤٦٬٦٦٨€" : "€46,668",
                        highlight: false,
                      },
                      {
                        label: t("digitalNomad.eligibility.financial.rows.child", "+ كل طفل إضافي"),
                        monthly: isRTL ? "+ ٣٥٦€" : "+ €356",
                        annual: isRTL ? "+ ٤٬٢٧٢€" : "+ €4,272",
                        highlight: true,
                      },
                    ].map((row, i) => (
                      <div
                        key={i}
                        className={`grid grid-cols-3 p-4 text-center text-xs sm:text-sm border-t border-slate-100 items-center ${
                          i % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="font-semibold text-[#032C48]">{row.label}</div>
                        <div className="font-bold text-[#F15F22] text-sm sm:text-base">{row.monthly}</div>
                        <div className="font-bold text-[#032C48]">{row.annual}</div>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 bg-[#EEF4F8]/80 rounded-2xl border border-slate-200/60 text-xs sm:text-sm text-[#032C48]/85 font-medium flex items-start gap-3">
                    <span className="p-1.5 rounded-lg bg-[#F15F22]/10 text-[#F15F22] shrink-0 mt-0.5 inline-flex items-center justify-center">
                      <Lightbulb className="w-4 h-4" />
                    </span>
                    <p className="leading-relaxed">
                      {t("digitalNomad.eligibility.financial.tip", "نصيحة الخبراء: نوصي بإظهار كشوف حساب بنكي لا تقل عن ٣٬٠٠٠€ شهرياً لضمان سرعة وسلاسة صدور الموافقة.")}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Two Application Pathways ─── */}
              <div id="paths" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.paths.title", isRTL ? "مسارات التقديم: قنصلية إسبانيا أم التقديم الداخلي السريع عبر UGE مدريد؟" : "Application Pathways: Spanish Consulate vs. Fast-Track UGE Madrid")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {/* Path A */}
                  <div className="p-4 sm:p-7 bg-[#EAEFF5] rounded-2xl shadow-xs border border-slate-300/80 flex flex-col justify-between hover:border-[#032C48]/30 transition-all duration-200">
                    <div>
                      <span className="text-[10px] sm:text-xs font-bold text-[#032C48] uppercase tracking-wider block mb-1 sm:mb-2 font-mono">
                        {t("digitalNomad.paths.pathA.label", "المسار الأول")}
                      </span>
                      <h3 className={`text-base sm:text-lg lg:text-xl font-bold text-[#032C48] mb-1.5 sm:mb-3 leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                        {t("digitalNomad.paths.pathA.title", "عبر القنصلية الإسبانية (تأشيرة سنة)")}
                      </h3>
                      <p className="text-[11px] sm:text-sm text-[#032C48]/75 leading-relaxed mb-3 sm:mb-6">
                        {t(
                          "digitalNomad.paths.pathA.desc",
                          "يُقدَّم في قنصلية إسبانيا في بلد إقامتك الحالي. يمنحك تأشيرة دخول وصلاحية لمدة سنة واحدة تمكنك من السفر والاستقرار في إسبانيا ثم تحويلها لاحقاً إلى بطاقة إقامة."
                        )}
                      </p>
                    </div>
                    <div className="text-[10px] sm:text-xs font-semibold text-[#032C48]/75 border-t border-[#032C48]/10 pt-2 sm:pt-3">
                      ✓ {isRTL ? "مناسب لمن يريد السفر بتأشيرة جاهزة مسبقاً" : "Ideal for applying before traveling to Spain"}
                    </div>
                  </div>

                  {/* Path B */}
                  <div className="p-4 sm:p-7 bg-[#EEF4F8] rounded-2xl shadow-xs border border-orange-200/90 flex flex-col justify-between hover:border-[#F15F22]/40 transition-all duration-200">
                    <div>
                      <span className="text-[10px] sm:text-xs font-bold text-[#F15F22] uppercase tracking-wider block mb-1 sm:mb-2 font-mono">
                        {t("digitalNomad.paths.pathB.label", "المسار الثاني (الأكثر طلباً)")}
                      </span>
                      <h3 className={`text-base sm:text-lg lg:text-xl font-bold text-[#032C48] mb-1.5 sm:mb-3 leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                        {t("digitalNomad.paths.pathB.title", "من داخل إسبانيا (إقامة ٣ سنوات مباشرة)")}
                      </h3>
                      <p className="text-[11px] sm:text-sm text-[#032C48]/75 leading-relaxed mb-3 sm:mb-6">
                        {t(
                          "digitalNomad.paths.pathB.desc",
                          "الدخول بتأشيرة سياحية والتقديم إلكترونياً مباشرة أمام وحدة كبار المستثمرين (UGE-CE) بمدريد. يمنحك إقامة ٣ سنوات فورية بمعالجة سريعة خلال ٢٠ يوم عمل."
                        )}
                      </p>
                    </div>
                    <div className="text-[10px] sm:text-xs font-semibold text-[#F15F22] border-t border-[#032C48]/10 pt-2 sm:pt-3">
                      ★ {isRTL ? "معالجة أسرع + إقامة أطول مباشرة (٣ سنوات)" : "Fastest resolution + direct 3-year permit"}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Specialized Focus for Gulf Expats & Egyptian Tech Talent ─── */}
              <div id="gulf-egypt" className="scroll-mt-28 space-y-8 bg-white p-4 sm:p-8 lg:p-10 rounded-2xl border border-slate-200/80 shadow-2xs">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {isRTL
                      ? "إقامة الرحل الرقميين لمقيمي الخليج العربي وكبار الـ Tech Freelancers في مصر (ديجيتال نوماد 2026)"
                      : "Spain Digital Nomad Residency for GCC Expats & Remote Tech Talent (2026)"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "صُمم هذا المسار الاستراتيجي خصيصاً للكوادر المهنية من Tech Consultants، و Project Managers، والـ Software Engineers، ورواد الأعمال والـ Founders الذين يحققون دخلاً بالعملات الأجنبية (USD / EUR / SAR / AED) ويبحثون عن خطة استقرار أوروبية بديلة (Plan B) وتأمين مستقبل عائلاتهم وحرية حركتهم في فضاء شنغن دون التنازل عن أعمالهم أو عقودهم الحالية."
                    : "This strategic pathway is engineered specifically for consultants, senior tech engineers, and entrepreneurs earning foreign income (USD / EUR / SAR / AED) who seek a reliable European Plan B, permanent family security, and unhindered Schengen mobility without interrupting their existing contracts."}
                </p>

                {/* Part 1: Gulf Expats Narrative */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className={`text-base sm:text-lg lg:text-xl font-bold text-[#032C48] leading-snug flex items-start gap-2.5 break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F15F22] shrink-0 mt-1.5" />
                    <span>
                      {isRTL
                        ? "أولاً: لمقيمي دول الخليج العربي: الانتقال من الإقامات المؤقتة إلى الاستقرار الأوروبي الدائم عبر UGE"
                        : "1. For GCC Residents: Moving from Temporary Work Visas to Permanent European Stability via UGE"}
                    </span>
                  </h3>

                  <div className="text-sm sm:text-base text-slate-700 leading-relaxed sm:leading-loose space-y-3.5">
                    <p>
                      {isRTL ? (
                        <>
                          يواجه العديد من الـ <strong>Senior Consultants، و Project Managers، والكوادر التنفيذية (Executives & Founders)</strong> المقيمين في <strong>المملكة العربية السعودية، دولة الإمارات، قطر، والكويت</strong> مفارقة مهنية شائعة: تحقيق دخل شهري مرتفع واستقرار وظيفي ممتاز، في مقابل حقيقة قانونية ثابتة تتمثل في غياب أي أفق للحصول على إقامة دائمة غير مشروطة أو جنسية تكفل أمان العائلة واستقرار الأبناء على المدى الطويل.
                        </>
                      ) : (
                        <>
                          Many senior consultants, project managers, and executives residing across <strong>Saudi Arabia, the UAE, Qatar, and Kuwait</strong> face a well-known paradox: high monthly earnings in hard currency (SAR / AED / USD) paired with the reality of temporary employer-sponsored visas with no pathway to permanent residency or citizenship for their children.
                        </>
                      )}
                    </p>

                    <p>
                      {isRTL ? (
                        <>
                          هنا تمثل <strong>إقامة الرحل الرقميين في إسبانيا (ديجيتال نوماد 2026)</strong> البديل القانوني الأمثل؛ حيث يتيح لك القانون الإسباني الدخول بتأشيرة شنغن سياحية والتقديم المباشر من داخل إسبانيا أمام <strong>وحدة الشركات الكبرى (UGE-CE) بمدريد</strong>، للحصول على <strong>إقامة قانونية مباشرة لمدة 3 سنوات قابلة للتجديد خلال 20 يوم عمل فقط</strong>، متجاوزاً المواعيد القنصلية الطويلة والتعقيدات البيروقراطية في السفارات بالخارج.
                        </>
                      ) : (
                        <>
                          <strong>Spain's Digital Nomad Visa (2026 Framework)</strong> offers the ultimate strategic solution. Spanish immigration law allows GCC residents holding a valid Schengen tourist visa to apply directly from inside Spain before the <strong>Large Business Unit (UGE-CE) in Madrid</strong>, securing a direct <strong>3-year residence permit within 20 working days</strong>, bypassing backlogged consular queues in Riyadh or Dubai.
                        </>
                      )}
                    </p>

                    <p>
                      {isRTL ? (
                        <>
                          يضمن هذا المسار حماية مالية استثنائية عبر مظلة <strong>قانون بيكهام الضريبي (ضريبة 24% ثابتة)</strong> على الدخل حتى 600 ألف يورو سنوياً لمدة 6 سنوات، متفادياً الشرائح التصاعدية الأوروبية المرتفعة، مع شمول الزوجة والأبناء ببطاقات إقامة بيومترية (TIE) تمنح الزوجة حق العمل الفوري وتكفل للأبناء التعليم المجاني والرعاية الصحية الأوروبية الشاملة وحرية التنقل الدائم في 29 دولة أوروبية.
                        </>
                      ) : (
                        <>
                          Financially, applicants benefit from Spain's <strong>Beckham Law tax regime (24% flat rate)</strong> on income up to €600,000 annually for 6 full years (protecting hard currency earnings against high progressive European brackets), while granting spouses immediate open work rights and children access to accredited European education and healthcare throughout the 29 Schengen member states.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Part 2: Egyptian Top Freelancers & Tech Engineers Narrative */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className={`text-base sm:text-lg lg:text-xl font-bold text-[#032C48] leading-snug flex items-start gap-2.5 break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                    <span>
                      {isRTL
                        ? "ثانياً: للـ Senior Software Engineers والـ Tech Freelancers في مصر: اعتماد عقود Deel وUpwork ونظام Autónomo"
                        : "2. For Senior Egyptian Tech Freelancers & Developers: Deel/Upwork Contracts, Autónomo & Global Banking"}
                    </span>
                  </h3>

                  <div className="text-sm sm:text-base text-slate-700 leading-relaxed sm:leading-loose space-y-3.5">
                    <p>
                      {isRTL ? (
                        <>
                          بالنسبة لكبار الـ <strong>Software Engineers، و Cloud Architects، والـ DevOps Engineers، والـ Tech Freelancers في مصر</strong> الذين يتقاضون أجورهم بالدولار أو اليورو من عملاء وشركات في أمريكا الشمالية وأوروبا، فإن التحدي الفعلي لا يتعلق بالملاءة المالية، إذ يتجاوز دخلهم عادة شرط <strong>الحد الأدنى للدخل (2,850€ شهرياً أو ما يعادل 3,100$ تقريباً)</strong>، بل يرتبط بالقيود المصرفية المحلية على حركة العملات الأجنبية والحاجة الملحة لتحقيق استقرار مصرفي وعائلي مستدام.
                        </>
                      ) : (
                        <>
                          For senior <strong>software engineers, cloud architects, and tech contractors in Egypt</strong> earning hard currency from clients across North America, Europe, and the Gulf, the primary hurdle is rarely the income threshold, as they comfortably exceed the statutory <strong>minimum requirement of €2,850/month (~$3,100 USD)</strong>, but rather face domestic foreign exchange banking constraints and the desire for international mobility.
                        </>
                      )}
                    </p>

                    <p>
                      {isRTL ? (
                        <>
                          من الناحية القانونية، تعتمد وحدة الهجرة الإسبانية (UGE) عقود العمل الحر وفواتير المنصات الرقمية مثل <strong>Deel وUpwork والشركات الدولية</strong> متى أثبتت الاستمرارية لأكثر من 3 أشهر مصحوبة بكشوف الحسابات البنكية المطابقة. ولتجاوز عقبة عدم وجود اتفاقية تأمينات ثنائية بين مصر وإسبانيا، يتولى مكتبنا في مدريد تسجيلك رسمياً كـ <strong>Autónomo</strong> مع الاستفادة من اشتراك الضمان الاجتماعي المخفض المدعوم حكومياً <strong>(Tarifa Plana بقيمة 80€ شهرياً فقط)</strong> دون الحاجة لفرض أي التزامات ضريبية أو تأمينية على عملائك بالخارج.
                        </>
                      ) : (
                        <>
                          Under Spanish immigration doctrine, the UGE officially recognizes remote contractor agreements and platform invoices from <strong>Deel, Upwork, and foreign LLCs</strong> provided contracts are at least 3 months old and backed by matching bank statements. To resolve the absence of a bilateral social security agreement between Egypt and Spain, our Madrid team registers you as an independent contractor (<strong>Autónomo</strong>) under the government-subsidized <strong>Tarifa Plana (€80/month flat social security contribution)</strong>, requiring zero payroll or tax compliance from your foreign clients.
                        </>
                      )}
                    </p>

                    <p>
                      {isRTL ? (
                        <>
                          يمكّنك هذا المسار من فتح <strong>حسابات بنكية أوروبية برقم IBAN رسمي</strong>، وربط بوابات الدفع العالمية مثل Stripe وPayPal دون أي وسيط أو قيود تحويل، مع العيش في أفضل المدن التقنية مثل فالنسيا، مدريد، ومالقة، ووضع أولى خطوات الحصول على الإقامة الدائمة الأوروبية لك ولأسرتك.
                        </>
                      ) : (
                        <>
                          This unlocks unrestricted European banking with an <strong>official Spanish IBAN</strong>, seamless integration with global payment processors like Stripe and PayPal without currency devaluation risk, and the ability to establish your home in thriving tech hubs like Valencia, Madrid, or Málaga while placing your family on the direct path to permanent EU residency.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Verified Official Approvals & Proofs (Small Cards) ─── */}
              <div id="proofs" className="scroll-mt-28 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className={`text-xl sm:text-2xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {isRTL ? "إثباتات وموافقات رسمية معتمدة" : "Verified Client Approvals"}
                    </h2>
                    <div className="h-1 w-10 bg-[#F15F22] mt-2 rounded-full" />
                  </div>
                  <span className="text-xs text-[#032C48]/75 font-medium">
                    {isRTL ? "تم حجب البيانات الشخصية حفاظاً على الخصوصية" : "Personal data redacted for privacy"}
                  </span>
                </div>

                {/* Small Compact Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {clientProofs.map((proof) => (
                    <div
                      key={proof.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs hover:border-[#F15F22]/30 hover:shadow-md transition-all duration-200 flex gap-3.5 items-center justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProof(proof)}
                        className="relative group w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border border-slate-200/80 bg-[#F8FAFC] shrink-0 cursor-pointer shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] block"
                      >
                        <img
                          src={getOptimizedImageUrl(proof.image, { variant: "thumb", width: 520 })}
                          alt={proof.alt}
                          loading="lazy"
                          decoding="async"
                          width="80"
                          height="96"
                          className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#032C48]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <ZoomIn className="w-4 h-4 text-white" />
                        </div>
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                        <div>
                          <span className="text-[10px] font-bold text-[#F15F22] uppercase tracking-wider block font-mono">
                            {proof.tag}
                          </span>
                          <h3 className={`text-xs sm:text-sm font-bold text-[#032C48] mt-0.5 leading-snug line-clamp-2 break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                            {proof.title}
                          </h3>
                          <p className="text-[11px] text-[#032C48]/60 mt-1 truncate">
                            {proof.authority} · {proof.validity}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProof(proof)}
                            className="inline-flex items-center justify-center px-3.5 py-1 bg-[#032C48] hover:bg-[#071F32] text-white text-[11px] font-bold rounded-full transition-all duration-200 cursor-pointer shadow-2xs active:scale-[0.98] whitespace-nowrap shrink-0"
                          >
                            {isRTL ? "معاينة الوثيقة" : "Inspect"}
                          </button>
                          <Link
                            to={`/${currentLang}/article/${proof.articleSlug}/`}
                            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#032C48] hover:text-[#F15F22] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>{isRTL ? "التفاصيل" : "Details"}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Taxes: Net Profit (IRPF) vs. Beckham Law ─── */}
              <div id="taxes" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.taxes.title", isRTL ? "ضرائب الرحل الرقميين في إسبانيا: نظام صافي الربح (IRPF) أم قانون بيكهام (24%)؟" : "Spain Digital Nomad Taxes: Standard Net Profit (IRPF) vs. Beckham Law (24%)")}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-full" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {t(
                    "digitalNomad.taxes.intro",
                    isRTL
                      ? "لا تفرض إسبانيا نظاماً ضريبياً إجبارياً واحداً على العاملين عن بُعد والمستقلين؛ بل يتيح لك القانون الإسباني اختيار المسار الضريبي الأوفر بناءً على حجم دخلك ونفقات عملك القابلة للخصم:"
                      : "Spain does not impose a single mandatory tax regime on remote workers and contractors. Spanish law allows you to choose the most advantageous tax route based on your gross income and deductible business expenses:"
                  )}
                </p>

                {/* Two Tax Systems Comparison Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
                  {/* Regime 1: Standard Autónomo Net Profit (IRPF) */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-xs hover:border-[#032C48]/30 transition-all flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-end">
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60">
                          {isRTL ? "خصم كافة النفقات" : "100% Deductions"}
                        </span>
                      </div>

                      <div>
                        <h3 className={`text-lg sm:text-xl font-bold text-[#032C48] leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {t("digitalNomad.taxes.standard.title", isRTL ? "الضريبة على «صافي الربح» بعد خصم المصروفات (IRPF)" : "Tax on «Net Profit» After Expense Deductions (IRPF)")}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed mt-1">
                          {t("digitalNomad.taxes.standard.subtitle", isRTL ? "تُحسب الضريبة فقط على صافي الأرباح بعد خصم كافة نفقات العمل وتكاليف نشاطك المهني." : "You only pay tax on your actual net profits after deducting all qualifying business and operational expenses.")}
                        </p>
                      </div>

                      <ul className="space-y-2.5 text-xs sm:text-sm text-[#032C48]/85 leading-relaxed border-t border-slate-100 pt-3">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.standard.p1", isRTL ? "خصم كامل تكاليف العمل: اشتراكات البرمجيات والسحابة (AWS, GitHub, ChatGPT)، شراء الحواسيب والمعدات، ومساحات العمل (Coworking)." : "Full Deduction of Business Expenses: Software subscriptions, cloud hosting (AWS, GitHub, ChatGPT), hardware, laptops, and coworking memberships.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.standard.p2", isRTL ? "خصم مصاريف المنزل (Home Office): خصم قانوني يصل حتى 30% من استهلاك فواتير المنزل (كهرباء، مياه، إنترنت) المخصصة للعمل." : "Home Office Expense Deductions: Legally deduct up to 30% of residential utilities (electricity, water, internet) allocated to your home workspace.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.standard.p3", isRTL ? "إعفاءات شخصية وعائلية أساسية: أول 5,550€ من صافي الدخل معفاة تماماً (0%)، وتزداد قيمة الإعفاء في وجود أطفال أو زوج غير عامل." : "Personal & Family Allowances: The first €5,550 of net income is completely tax-free (0% bracket), increasing automatically with dependent family members.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.standard.p4", isRTL ? "خصم إضافي 5% إلى 7%: يُخصم تلقائياً لمقابلة المصروفات العامة صعبة الإثبات (Gastos de Difícil Justificación)." : "Automatic 5% to 7% Generic Deduction: Applied automatically for hard-to-document operational expenses (Gastos de Difícil Justificación).")}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-3.5 bg-[#F8FAFC] rounded-xl border border-slate-100 text-xs text-[#032C48]/85 leading-relaxed font-medium mt-5">
                      <span className="font-bold text-[#032C48] block mb-0.5">{isRTL ? "الأنسب لمن؟" : "Best Suited For:"}</span>
                      {t("digitalNomad.taxes.standard.verdict", isRTL ? "أصحاب النفقات التشغيلية المرتفعة، أو لمن يقل دخلهم الصافي عن 50,000€–55,000€ سنوياً، حيث تكون الضريبة الفعلية أقل بكثير من 24%." : "Remote professionals with deductible operating expenses or net annual earnings below €50,000–€55,000, where the effective tax rate is substantially below 24%.")}
                    </div>
                  </div>

                  {/* Regime 2: Beckham Law (24% Flat Rate) */}
                  <div className="p-6 sm:p-7 bg-gradient-to-br from-[#124570] via-[#165282] to-[#0F3C62] text-white rounded-2xl shadow-xl relative overflow-hidden border-0 flex flex-col justify-between">
                    <div
                      className="absolute -bottom-10 -right-10 rtl:-left-10 rtl:right-auto w-40 h-40 opacity-10 pointer-events-none"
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

                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center justify-end">
                        <span className="text-xl sm:text-2xl font-black font-mono text-white bg-white/10 px-3 py-0.5 rounded-lg border border-white/20">
                          24%
                        </span>
                      </div>

                      <div>
                        <h3 className={`text-lg sm:text-xl font-bold text-white leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {t("digitalNomad.taxes.beckham.title", isRTL ? "ضريبة ثابتة 24% على الإجمالي (قانون بيكهام)" : "Fixed 24% Flat Rate on Gross Income (Beckham Law)")}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/80 leading-relaxed mt-1">
                          {t("digitalNomad.taxes.beckham.subtitle", isRTL ? "حماية المداخيل المرتفعة من الشرائح التصاعدية الأوروبية (التي تصل إلى 47%)." : "Shield high earnings from progressive Spanish tax brackets that reach up to 47%.")}
                        </p>
                      </div>

                      <ul className="space-y-2.5 text-xs sm:text-sm text-white/90 leading-relaxed border-t border-white/10 pt-3">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.beckham.p1", isRTL ? "نسبة ضريبية مقطوعة 24% على الدخل حتى 600,000€ سنوياً مضمونة لمدة 6 سنوات متتالية." : "Fixed 24% flat rate applied on income up to €600,000/year, guaranteed for 6 continuous tax years.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.beckham.p2", isRTL ? "إعفاء كامل من ضريبة الثروة على الأصول والممتلكات والعقارات الموجودة خارج إسبانيا." : "Complete Wealth Tax Exemption on worldwide assets, properties, and capital held outside of Spanish territory.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.beckham.p3", isRTL ? "إعفاء من نموذج الإفصاح المالي الخارجي (Modelo 720) الخاص بالممتلكات خارج إسبانيا." : "Form 720 Exemption: Full waiver from the mandatory annual declaration of foreign bank accounts and overseas assets.")}</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" />
                          <span>{t("digitalNomad.taxes.beckham.p4", isRTL ? "لا يسمح بخصم المصروفات المهنية أو النفقات، حيث تُسدد الضريبة على إجمالي الدخل." : "No Expense Deductions: Tax is assessed directly on gross earnings without the ability to deduct operating costs.")}</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-3.5 bg-white/10 rounded-xl border border-white/15 text-xs text-white/95 leading-relaxed font-medium mt-5 relative z-10 backdrop-blur-xs">
                      <span className="font-bold text-white block mb-0.5">{isRTL ? "الأنسب لمن؟" : "Best Suited For:"}</span>
                      {t("digitalNomad.taxes.beckham.verdict", isRTL ? "كبار الـ Senior Consultants و Software Engineers ذوي الدخل المرتفع (أكثر من 55,000€–60,000€ سنوياً) مع نفقات عمل منخفضة." : "Senior tech executives, consultants, and contractors earning over €55,000–€60,000/year with minimal business overhead.")}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
              <div id="guides" className="scroll-mt-28 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                      {isRTL ? "أدلة وإرشادات شاملة للرحل الرقميين" : "Comprehensive Guides for Digital Nomads"}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {[
                    {
                      slug: "digital-nomad-visa-spain-requirements-2026",
                      tag: isRTL ? "شروط الدخل والعقود" : "Income & Contracts",
                      title: isRTL
                        ? "الدليل الشامل لشروط فيزا الرحل الرقميين 2026: الدخل المطلوب والعقود"
                        : "Complete Requirements Guide: 2026 Salary & Remote Contracts",
                      desc: isRTL
                        ? "حساب الحد الأدنى للدخل (2,849€)، إثبات المعالين، وشروط الشركات الأجنبية المعتمدة."
                        : "Detailed calculation of the €2,849 threshold, dependent rules, and contract verification.",
                    },
                    {
                      slug: "beckham-law-digital-nomad-spain-taxes-2026",
                      tag: isRTL ? "النظام الضريبي" : "Tax Optimization",
                      title: isRTL
                        ? "ضرائب الديجيتال نوماد وقانون بيكهام (Beckham Law): هل تدفع 24% فقط؟"
                        : "Digital Nomad Taxes & Beckham Law: Do You Only Pay 24%?",
                      desc: isRTL
                        ? "كيف تستفيد من نسبة 24% الثابتة لـ 6 سنوات وتتجنب الازدواج الضريبي قانونياً."
                        : "How to qualify for the 24% flat tax rate for 6 years and avoid double taxation.",
                    },
                    {
                      slug: "digital-nomad-spain-consulate-vs-uge-application-2026",
                      tag: isRTL ? "مسار التقديم" : "Application Routes",
                      title: isRTL
                        ? "التقديم من القنصلية أم من داخل إسبانيا؟ أسرع طريق لإقامة 3 سنوات"
                        : "Consulate vs. In-Spain (UGE): Fastest Path to 3-Year Residency",
                      desc: isRTL
                        ? "مقارنة حاسمة بالمدد الزمنية، الصمت الإداري الإيجابي 20 يوماً، ولم الشمل الفوري."
                        : "Direct comparison between the 1-year consular visa and 3-year direct UGE application.",
                    },
                    {
                      slug: "autonomo-freelancer-spain-digital-nomad-guide-2026",
                      tag: isRTL ? "العمل الحر" : "Freelancers",
                      title: isRTL
                        ? "دليل المستقلين (Autónomos): كيف تعمل كفريلانسر وتدير فواتيرك؟"
                        : "Freelancers (Autónomos) in Spain: Working Legally & Invoicing",
                      desc: isRTL
                        ? "خطوات التسجيل، الاستفادة من اشتراك 80€ المخفض (Tarifa Plana)، وخصم المصاريف."
                        : "Registration steps, the €80 Tarifa Plana discount, and deductible business expenses.",
                    },
                    {
                      slug: "best-spanish-cities-digital-nomads-cost-comparison-2026",
                      tag: isRTL ? "المدن والمعيشة" : "Cities & Living",
                      title: isRTL
                        ? "أفضل المدن الإسبانية للرحل الرقميين: مقارنة مدريد وفالنسيا ومالقة"
                        : "Best Spanish Cities for Nomads: Madrid, Valencia & Málaga Compared",
                      desc: isRTL
                        ? "مقارنة تكلفة المعيشة الواقعية، إيجار الشقق، سرعات الألياف الضوئية، ومجتمعات العمل."
                        : "Detailed comparison of living costs, rental prices, internet speeds, and coworking spaces.",
                    },
                    {
                      slug: "seguro-medico-nomadas-digitales-espana-2026",
                      tag: isRTL ? "التأمين الصحي" : "Health Insurance",
                      title: isRTL
                        ? "التأمين الصحي المطلوب لفيزا الرحل الرقميين 2026: شروط البوليصة (Sin Copago)"
                        : "Required Health Insurance 2026: Sin Copago & Full Coverage Rules",
                      desc: isRTL
                        ? "تفادي رفض التأمين، شروط إلغاء فترات الانتظار، وأفضل الشركات المعتمدة (Sanitas / Adeslas)."
                        : "Avoiding insurance rejection, zero co-payments, and approved Spanish insurers.",
                    },
                    {
                      slug: "renovacion-residencia-nomada-digital-espana-2-anos",
                      tag: isRTL ? "تجديد الإقامة" : "Residency Renewal",
                      title: isRTL
                        ? "دليل تجديد إقامة الرحل الرقميين بعد سنتين أو 3 سنوات: الامتثال الضريبي"
                        : "Nomad Residency Renewal (2 Years): Tax & Social Security Compliance",
                      desc: isRTL
                        ? "شروط الاستمرارية، شهادات خلو المديونيات من الضرائب والضمان، والوصول للإقامة الدائمة."
                        : "Maintaining income thresholds, Hacienda and Social Security clearance, and permanent residency.",
                    },
                    {
                      slug: "motivos-denegacion-visa-nomada-digital-espana-soluciones",
                      tag: isRTL ? "أسباب الرفض والطعن" : "Appeals & Solutions",
                      title: isRTL
                        ? "أسباب رفض فيزا الرحل الرقميين وكيفية تفاديها: دليل الطعن الإداري أمام UGE"
                        : "Digital Nomad Visa Rejections & Appeals: Guide to UGE Recurso de Alzada",
                      desc: isRTL
                        ? "الأسباب الخمسة الأكثر شيوعاً، كيفية الرد على إخطارات الاستكمال (10 أيام)، وصياغة الطعن."
                        : "Top 5 refusal causes, responding to 10-day requerimientos, and filing legal appeals.",
                    },
                    {
                      slug: "spain-digital-nomad-visa-family-dependents",
                      tag: isRTL ? "إلحاق العائلة" : "Family & Dependents",
                      title: isRTL
                        ? "دليل إلحاق العائلة بتأشيرة العمل عن بعد: الشروط، الدخل، وحقوق عمل الزوج/ة"
                        : "Digital Nomad Family & Dependents: Income Rules & Spousal Work Rights",
                      desc: isRTL
                        ? "حساب الدخل الإضافي (75% للزوج و25% للأبناء)، المستندات المطلوبة، وحق العمل المباشر في إسبانيا."
                        : "Calculating the additional 75% SMI for spouses and 25% for children, required documents, and work rights.",
                    },
                    {
                      slug: "remote-employee-vs-contractor-spain-digital-nomad-social-security",
                      tag: isRTL ? "الموظف مقابل الفريلانسر" : "Employee vs Contractor",
                      title: isRTL
                        ? "العمل كموظف (Employee) مقابل فريلانسر: كيف تتجاوز عقبة التأمينات الاجتماعية؟"
                        : "Remote Employee vs Contractor: Overcoming the Social Security Obstacle",
                      desc: isRTL
                        ? "عقبة شهادة التغطية للدول غير الموقعة، تحويل العقود إلى B2B، والتسجيل في نظام المستقلين RETA."
                        : "Certificate of coverage obstacles, converting to B2B contracts, and RETA registration with Tarifa Plana.",
                    },
                    {
                      slug: "spain-digital-nomad-visa-permanent-residency-citizenship-travel-limits",
                      tag: isRTL ? "الإقامة الدائمة والجنسية" : "Residency & Citizenship",
                      title: isRTL
                        ? "هل تؤهل إقامة العمل عن بعد للإقامة الدائمة والجنسية الإسبانية؟ أيام السفر المسموحة"
                        : "Does Nomad Visa Lead to Permanent Residency & Citizenship? Travel Limits",
                      desc: isRTL
                        ? "احتساب السنوات نحو الإقامة الدائمة (5 سنوات) والجنسية، والحد الأقصى للغياب خارج إسبانيا."
                        : "How nomad years count toward 5-year permanent residency and citizenship, plus strict travel absence limits.",
                    },
                    {
                      slug: "renting-apartment-banking-padron-digital-nomads-spain",
                      tag: isRTL ? "السكن والبنوك والبادرون" : "Housing, Banking & Padrón",
                      title: isRTL
                        ? "دليل السكن وفتح الحساب البنكي للرحالة الرقمي: استئجار شقة واستخراج شهادة Padrón"
                        : "Housing, Banking & Padrón in Spain: Renting Without Spanish Payslips",
                      desc: isRTL
                        ? "استئجار شقة بدون Nómina إسبانية، أهمية البادرون لموعد البصمات TIE، وتجنب تجميد الحسابات."
                        : "Renting without local payroll, securing municipal Padrón for your TIE biometrics, and opening Spanish bank accounts.",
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
                          <ArrowUpRight className="w-4 h-4 text-[#032C48]/40 group-hover:text-[#F15F22] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>
                        <h3 className={`text-base font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                          {guide.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed">
                          {guide.desc}
                        </p>
                      </div>
                      <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#F15F22]">
                        <span>{isRTL ? "اقرأ الدليل كاملاً" : "Read Full Guide"}</span>
                        <span className="text-[#032C48]/70 font-mono text-[11px]">2026</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className={`text-xl sm:text-2xl lg:text-3xl font-black text-[#032C48] tracking-tight leading-snug break-words ${isRTL ? "font-cairo" : "font-heading"}`}>
                    {t("digitalNomad.faq.title", isRTL ? "الأسئلة الشائعة حول إقامة وفيزا الرحل الرقميين في إسبانيا" : "Frequently Asked Questions About Spain's Digital Nomad Visa")}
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
                          id={`faq-button-${idx}`}
                          aria-expanded={isOpen}
                          aria-controls={`faq-answer-${idx}`}
                          onClick={() => toggleFaq(idx)}
                          className="w-full p-4 sm:p-6 text-right rtl:text-right ltr:text-left flex items-start justify-between gap-3 font-bold text-sm sm:text-base lg:text-lg text-[#032C48] hover:text-[#F15F22] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
                        >
                          <div className="flex items-start gap-2.5 sm:gap-3 flex-1 min-w-0">
                            <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#F15F22] shrink-0 mt-0.5" />
                            <span className={`break-words ${isRTL ? "font-cairo" : "font-heading"}`}>{faq.q}</span>
                          </div>
                          <ChevronDown
                            className={`w-5 h-5 text-[#032C48]/40 shrink-0 transition-transform duration-200 mt-0.5 ${
                              isOpen ? "rotate-180 text-[#F15F22]" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div
                            id={`faq-answer-${idx}`}
                            role="region"
                            aria-labelledby={`faq-button-${idx}`}
                            className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 text-sm sm:text-base text-[#032C48]/80 leading-relaxed border-t border-slate-100 break-words"
                          >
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
              <Sidebar />
            </div>

          </div>
        </div>
      </section>
      {/* ─── Lightbox Modal for Approval Proofs (Minimal & Clean, No Tag) ─── */}
      {selectedProof && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proof-modal-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150 motion-reduce:animate-none"
          onClick={() => setSelectedProof(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative my-auto border-0 flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Minimal Clean Header Without FAVORABLE Tag */}
            <div className="bg-white px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <h3
                id="proof-modal-title"
                className={`text-xs sm:text-sm font-bold text-[#032C48] break-words line-clamp-2 ${isRTL ? "font-cairo" : "font-heading"}`}
              >
                {selectedProof.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="w-10 h-10 rounded-full text-[#032C48]/75 hover:text-[#032C48] hover:bg-neutral-100 flex items-center justify-center transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
                aria-label={isRTL ? "إغلاق النافذة" : "Close dialog"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Clean Image Canvas */}
            <div className="p-4 sm:p-6 bg-[#F8FAFC] overflow-y-auto flex items-center justify-center min-h-[300px]">
              <img
                src={getOptimizedImageUrl(selectedProof.image, { variant: "full", width: 960 })}
                alt={selectedProof.alt}
                className="max-h-[64vh] w-auto object-contain rounded-xl shadow-sm border border-slate-200/80 bg-white"
              />
            </div>

            {/* Minimal Clean Footer */}
            <div className="px-5 py-3 bg-white border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#032C48]/75 shrink-0">
              <div className="flex items-center gap-1.5 text-center sm:text-start text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                <span>
                  {isRTL
                    ? "وثيقة معتمدة: حُجبت البيانات الشخصية للخصوصية."
                    : "Certified resolution: personal data redacted for privacy."}
                </span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Link
                  to={`/${currentLang}/article/${selectedProof.articleSlug}/`}
                  className="px-4 py-2 bg-[#032C48] hover:bg-[#071F32] text-white font-bold rounded-full transition-all duration-200 inline-flex items-center gap-1 shadow-xs hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
                  onClick={() => setSelectedProof(null)}
                >
                  <span className={isRTL ? "font-cairo" : "font-heading"}>{isRTL ? "قراءة دراسة الحالة" : "Read Case Study"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedProof(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-neutral-50 text-[#032C48] font-bold rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#032C48]"
                >
                  <span className={isRTL ? "font-cairo" : "font-heading"}>{isRTL ? "إغلاق" : "Close"}</span>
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
