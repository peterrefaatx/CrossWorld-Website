import React, { memo, useState } from "react";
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
  ExternalLink,
  MessageCircle,
  Scale,
  Landmark,
  BadgeCheck
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Sidebar for Quick Actions and Navigation
const Sidebar = memo(() => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.translationLegalization ||
      "مرحباً CrossWorld، أود الاستفسار عن خدمة الترجمة المحلفة وتوثيق المستندات في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const navItems = [
    { id: "overview", label: isRTL ? "نظرة عامة على الخدمة" : "Service Overview" },
    { id: "government-bodies", label: isRTL ? "الجهات الحكومية المعتمدة" : "Accredited Ministries & Consulates" },
    { id: "door-to-door", label: isRTL ? "خدمة الشحن من الباب للباب" : "Door-to-Door Courier Delivery" },
    { id: "how-it-works", label: isRTL ? "خطوات العمل (الرد في 24 ساعة)" : "Workflow (24h Review)" },
    { id: "documents", label: isRTL ? "المستندات التي نترجمها ونوثقها" : "Eligible Documents" },
    { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions" },
  ];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* Primary Conversion Card */}
      <div className="bg-gradient-to-br from-brand-primary via-[#0f2444] to-brand-primary text-white rounded-2xl p-6 shadow-xl border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-2 text-brand-gold text-xs font-bold uppercase tracking-wider mb-2">
          <BadgeCheck className="w-4 h-4" />
          <span>{isRTL ? "مترجمون محلفون معتمدون" : "Official Sworn Translators"}</span>
        </div>
        <h3 className="text-xl font-bold mb-2">
          {isRTL ? "أرسل مستنداتك للفحص الفوري" : "Send Documents for Review"}
        </h3>
        <p className="text-white/80 text-sm mb-4 leading-relaxed">
          {isRTL
            ? "ندرس أوراقك بدقة ونوافيك ببيان التكلفة ومدة التنفيذ الرسمية في خلال 24 ساعة عمل."
            : "We audit your documents and deliver a precise quote and execution timeline within 24 working hours."}
        </p>

        <div className="space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isRTL ? "إرسال الأوراق عبر واتساب" : "Send via WhatsApp"}</span>
          </a>
          <a
            href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(
              isRTL ? "طلب تسعير ترجمة وتوثيق مستندات" : "Document Translation & Legalization Request"
            )}`}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition text-sm"
          >
            <Mail className="w-4 h-4" />
            <span>{isRTL ? "إرسال عبر الإيميل" : "Send via Email"}</span>
          </a>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-gold" />
            {isRTL ? "رد رسمي خلال 24 ساعة" : "Official reply within 24h"}
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            {isRTL ? "سرية تامة 100%" : "100% Confidential"}
          </span>
        </div>
      </div>

      {/* On-Page Navigation */}
      <nav className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          {isRTL ? "محتويات الصفحة" : "On This Page"}
        </p>
        <ul className="space-y-2 text-sm">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="block py-1.5 px-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-brand-gold/10 hover:text-brand-primary dark:hover:text-brand-gold transition"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

export default function TraduccionLegalizacion() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.translationLegalization ||
      "مرحباً CrossWorld، أود الاستفسار عن خدمة الترجمة المحلفة وتوثيق المستندات في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const faqs = [
    {
      q: isRTL
        ? "هل الترجمة معتمدة رسمياً ومقبولة لدى مكاتب الهجرة والجامعات الإسبانية؟"
        : "Is your sworn translation officially accepted by Spanish Immigration and universities?",
      a: isRTL
        ? "نعم بنسبة 100%. تصدر الترجمة عن مترجم محلف معتمد ومقيد رسمياً لدى وزارة الشؤون الخارجية والاتحاد الأوروبي والتعاون الإسبانية (MAEC)، وتحمل الختم والتوقيع الرسمي مع رقم الاعتماد القانوني، وهي صالحة قانونياً أمام كافة مكاتب الهجرة (Extranjería)، المحاكم، والجامعات الإسبانية."
        : "Yes, 100%. Our translations are executed by sworn translators officially certified and registered with Spain's Ministry of Foreign Affairs, European Union and Cooperation (MAEC). They include the official stamp, signature, and license number, legally valid before all Immigration offices, courts, and universities in Spain."
    },
    {
      q: isRTL
        ? "هل أحتاج للسفر إلى مدريد لتوثيق أوراقي لدى السفارة أو الوزارات؟"
        : "Do I need to travel to Madrid in person to legalize documents at ministries or the embassy?",
      a: isRTL
        ? "لا، إطلاقاً. تتولى CrossWorld تمثيلك القانوني وإتمام كافة جولات التصديق شخصياً في مدريد: وزارة العدل، وزارة الخارجية (MAEC)، وسفارة جمهورية مصر العربية أو القنصليات المعنية، ونقوم بإعادة تسليم المستندات الموثقة حتى باب بيتك دون أن تتكبد عناء السفر وتكاليف الإقامة."
        : "No, absolutely not. CrossWorld acts on your behalf, handling all official legalization circuits in Madrid: Ministry of Justice, Ministry of Foreign Affairs (MAEC), and the Egyptian Embassy or relevant consulates, delivering fully authenticated documents directly to your doorstep."
    },
    {
      q: isRTL
        ? "كيف يتم التوصيل من الباب للباب (داخل وخارج إسبانيا)؟"
        : "How does door-to-door courier delivery work inside Spain and internationally?",
      a: isRTL
        ? "نتعامل مع كبرى شركات الشحن السريع والمؤمن (SEUR, MRW, DHL, FedEx). نرسل مندوباً لاستلام المستندات الورقية من عنوانك (أو ترسلها إلينا)، وفور إتمام الترجمة والتوثيق، يتم شحنها إلى عنوانك داخل أي مدينة في إسبانيا أو دولياً إلى مصر أو أي دولة في العالم مع رقم تتبع فوري (Tracking Number)."
        : "We partner with premier secured couriers (SEUR, MRW, DHL, FedEx). A courier collects physical documents from your address, and upon completion of translation and government legalizations, files are shipped with live tracking to any Spanish municipality or worldwide destination."
    },
    {
      q: isRTL
        ? "متى أتلقى الرد بالتكلفة ومدة التنفيذ بعد إرسال المستندات؟"
        : "When will I receive the cost assessment and execution timeframe after submitting my documents?",
      a: isRTL
        ? "نلتزم بدراسة ملفك والرد عليك ببيان التكلفة ومدة التنفيذ بدقة تامة في خلال 24 ساعة عمل من لحظة إرسال المستندات عبر واتساب أو البريد الإلكتروني."
        : "We are committed to reviewing your dossier and providing a complete cost quotation and precise completion schedule within 24 working hours from the moment you send your files via WhatsApp or email."
    },
    {
      q: isRTL
        ? "هل توفرون نسخة رقمية معتمدة بالتوقيع الإلكتروني (Firma Digital)؟"
        : "Do you provide certified digital copies with legal electronic signatures (Firma Digital)?",
      a: isRTL
        ? "نعم، يحق للعميل استلام نسخة PDF معتمدة وموقعة إلكترونياً بالتوقيع الرقمي الرسمي للمترجم المحلف كود التحقق الآمن (CSV)، وهي مقبولة ومفضلة للتقديم الفوري عبر منصات الهجرة الإلكترونية (Mercurio) وبوابات الجامعات دون انتظار الشحن الورقي."
        : "Yes. Clients receive an officially certified PDF bearing the sworn translator's verified digital signature and secure verification code (CSV), widely accepted for instant electronic filings on Mercurio immigration platforms and university portals."
    }
  ];

  return (
    <>
      <SEO
        title={
          isRTL
            ? "ترجمة محلفة وتوثيق المستندات في إسبانيا من الباب للباب"
            : "Certified Translation & Document Legalization in Spain (Door-to-Door)"
        }
        description={
          isRTL
            ? "ترجمة محلفة معتمدة (MAEC) وتوثيق رسمي لدى وزارة العدل والخارجية والسفارة المصرية بمدريد مع شحن مباشر لباب بيتك داخل إسبانيا وحول العالم. رد رسمي خلال 24 ساعة."
            : "MAEC-certified sworn translation and official document legalizations at the Ministry of Justice, Foreign Affairs, and Egyptian Embassy in Madrid. Door-to-door courier worldwide."
        }
        keywords={
          isRTL
            ? "ترجمة محلفة اسبانيا, توثيق السفارة المصرية مدريد, تصديق وزارة الخارجية الاسبانية, ابوستيل لاهاي, ترجمة معتمدة MAEC, شحن مستندات اسبانيا"
            : "sworn translation spain, legalizacion maec madrid, egyptian embassy madrid legalizations, apostille spain, certified translation door to door"
        }
      />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb Header */}
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <Link to={`/${currentLang}`} className="hover:text-brand-primary dark:hover:text-brand-gold transition">
              {isRTL ? "الرئيسية" : "Home"}
            </Link>
            <span>/</span>
            <span className="text-slate-400 dark:text-slate-500">
              {isRTL ? "الخدمات" : "Services"}
            </span>
            <span>/</span>
            <span className="text-brand-primary dark:text-brand-gold font-medium">
              {isRTL ? "الترجمة المحلفة والتوثيق الحكومي" : "Certified Translation & Legalization"}
            </span>
          </nav>

          {/* Hero Section */}
          <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-primary via-[#0d223f] to-brand-primary text-white p-8 sm:p-12 lg:p-16 mb-12 shadow-2xl border border-white/10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-gold/20 text-brand-gold border border-brand-gold/30 text-xs sm:text-sm font-semibold mb-6">
                <Stamp className="w-4 h-4" />
                <span>{isRTL ? "معتمدون لدى وزارة الخارجية الإسبانية (MAEC)" : "MAEC Officially Certified"}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-6">
                {isRTL ? (
                  <>
                    نترجم ونوثق مستنداتك في إسبانيا{" "}
                    <span className="text-brand-gold">من الباب للباب</span>
                  </>
                ) : (
                  <>
                    Certified Translation & Legalization in Spain{" "}
                    <span className="text-brand-gold">Door-to-Door</span>
                  </>
                )}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 dark:text-slate-300 leading-relaxed mb-8">
                {isRTL
                  ? "ترجمة محلفة معتمدة رسمياً لكافة المستندات والشهادات وتوصيلها لجميع أنحاء إسبانيا والعالم، مع توثيق الأوراق الحكومية لدى وزارة العدل، وزارة الخارجية، والسفارة المصرية بمدريد دون أن تغادر منزلك."
                  : "Official sworn translations delivered across Spain and globally. Full concierge authentication before the Ministry of Justice, Ministry of Foreign Affairs, and the Egyptian Embassy in Madrid without leaving your home."}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg shadow-emerald-900/30 text-base"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{isRTL ? "أرسل أوراقك للفحص والتقييم" : "Send Documents for Review"}</span>
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition border border-white/20 text-base"
                >
                  <span>{isRTL ? "كيف تسير الخدمة؟" : "How It Works"}</span>
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </a>
              </div>

              {/* 24-Hour Assurance Banner */}
              <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-6 text-sm text-white/80">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-gold" />
                  <span>{isRTL ? "رد رسمي بالتكلفة والمدة خلال 24 ساعة" : "Formal review & schedule within 24h"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-brand-gold" />
                  <span>{isRTL ? "شحن محلي ودولي مؤمّن" : "Secured local & international shipping"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{isRTL ? "قبول قانوني مضمون 100%" : "100% Guaranteed Acceptance"}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            
            {/* Content Area (2 Cols) */}
            <main className="lg:col-span-2 space-y-12">

              {/* 1. Overview */}
              <section id="overview" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-4">
                  <Sparkles className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "خدمة ترجمة وتوثيق شاملة تنهي عناء السفر" : "Comprehensive Legalization Concierge"}
                  </h2>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {isRTL
                    ? "غالباً ما تمثل إجراءات الترجمة المحلفة وتصديق الأوراق الدبلوماسية العقبة الأكبر أمام إتمام معاملات الإقامة، الدراسة، أو الزواج في إسبانيا، نظراً لصعوبة حجز المواعيد في مدريد وبعد المسافات. مع CrossWorld، قمنا بحل هذه المعادلة تماماً من خلال منظومة متكاملة تستلم أوراقك من باب منزلك، وتنهي كافة التوثيقات الرسمية والترجمة المعتمدة، ثم تعيدها إليك جاهزة للتقديم المباشر."
                    : "Navigating official sworn translations and ministry stamps is often the most stressful bottleneck for residency, study, or marriage dossiers in Spain. CrossWorld streamlines this entire journey: we receive your files at your door, secure all mandatory governmental and consular authentications in Madrid, and return them ready for official submission."}
                </p>

                {/* 3 Core Value Props */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <Stamp className="w-8 h-8 text-brand-primary dark:text-brand-gold mb-3" />
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">
                      {isRTL ? "مترجم محلف MAEC" : "Sworn MAEC Translators"}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isRTL ? "اعتماد رسمي مع رقم القيد والختم القانوني الصالح أمام كافة الجهات." : "Official registration with stamp and license number valid nationwide."}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <Building2 className="w-8 h-8 text-brand-primary dark:text-brand-gold mb-3" />
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">
                      {isRTL ? "توثيق الوزارات والسفارة" : "Ministries & Embassies"}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isRTL ? "إنهاء معاملات العدل والخارجية والسفارة المصرية بمدريد حضورياً." : "Direct in-person filings at Justice, MAEC, and the Egyptian Embassy."}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <Truck className="w-8 h-8 text-brand-primary dark:text-brand-gold mb-3" />
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1 text-sm sm:text-base">
                      {isRTL ? "شحن من الباب للباب" : "Door-to-Door Delivery"}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {isRTL ? "شحن مؤمن لجميع المدن الإسبانية ومختلف أنحاء العالم مع كود التتبع." : "Insured courier across all Spanish provinces and worldwide destinations."}
                    </p>
                  </div>
                </div>
              </section>

              {/* 2. Government Bodies */}
              <section id="government-bodies" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-4">
                  <Landmark className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "الجهات الحكومية والقنصلية التي نتولى التوثيق لديها" : "Governmental & Consular Bodies We Cover"}
                  </h2>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {isRTL
                    ? "يتولى فريقنا القانوني في العاصمة الإسبانية مدريد مراجعة وتوثيق أوراقك الرسمية لدى الجهات ذات الاختصاص بحسب نوع الوثيقة والبلد المستهدف:"
                    : "Our specialized legal representatives in Madrid execute direct in-person authentications before competent statutory authorities:"}
                </p>

                <div className="space-y-4">
                  {/* Justice */}
                  <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Scale className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
                        {isRTL ? "وزارة العدل الإسبانية (Ministerio de Justicia)" : "Spanish Ministry of Justice (Apostille)"}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "استخراج أختام أبوستيل لاهاي (Apostilla de La Haya) للأحكام القضائية، شهادات السجل العدلي الإسباني، والوثائق الصادرة عن المحاكم والسجلات المدنية."
                          : "Procuring the Hague Apostille on court resolutions, Spanish criminal background certificates, and civil registry documents."}
                      </p>
                    </div>
                  </div>

                  {/* MAEC */}
                  <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
                        {isRTL ? "وزارة الشؤون الخارجية الإسبانية (MAEC)" : "Spanish Ministry of Foreign Affairs (MAEC)"}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "تصديق وتأشير الوثائق التجارية، شهادات الدراسة، والوثائق الرسمية الموجهة للاستخدام خارج إسبانيا أو الصادرة من السفارات المعتمدة."
                          : "Diplomatic legalization and authentication of academic, commercial, and vital documents intended for cross-border recognition."}
                      </p>
                    </div>
                  </div>

                  {/* Egyptian Embassy */}
                  <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-slate-900 dark:text-white text-base">
                          {isRTL ? "سفارة وقنصلية جمهورية مصر العربية بمدريد 🇪🇬" : "Embassy & Consulate of Egypt in Madrid 🇪🇬"}
                        </h3>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                          {isRTL ? "خدمة متميزة" : "Featured"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "توثيق التوكيلات الرسمية، عقود الزواج، شهادات الميلاد، الشهادات الجامعية، وتصديق المستندات التجارية والمصادقات القنصلية بالكامل دون تكبد مشقة السفر لمدريد."
                          : "Complete consular legalizations for powers of attorney, marriage certificates, university degrees, and commercial papers without travelling to Madrid."}
                      </p>
                    </div>
                  </div>

                  {/* Arab & International Consulates */}
                  <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                      <Globe2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
                        {isRTL ? "القنصليات العربية والأجنبية المعتمدة في مدريد" : "Arab & International Consulates in Madrid"}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "إجراءات التصديق والتأشير القنصلي لدى سائر القنصليات العربية (المغرب، السعودية، الإمارات، قطر، وغيرها) بحسب بلد تقديم المستند النهائي."
                          : "Consular authentications before Arab and international embassies based in Madrid according to the target jurisdiction."}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. Door-to-Door & Digital Delivery */}
              <section id="door-to-door" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-4">
                  <Truck className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "الشحن والتوصيل من الباب للباب (محلياً ودولياً)" : "Door-to-Door Courier Delivery (Spain & Global)"}
                  </h2>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  {isRTL
                    ? "نضمن وصول مستنداتك الأصلية والمترجمة إلى يدك أينما كنت بأقصى درجات الأمان والسرعة:"
                    : "We guarantee the safe, expedited transit of your vital records right to your hands, wherever you reside:"}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/80 dark:from-slate-800/40 dark:to-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-brand-primary dark:text-brand-gold font-bold mb-2">
                      <MapPin className="w-5 h-5" />
                      <span>{isRTL ? "داخل إسبانيا" : "Inside Spain"}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                      {isRTL
                        ? "شحن سريع إلى كافة المدن والأقاليم الإسبانية (برشلونة، فالنسيا، مالقة، إشبيلية، بيلباو، وجزر الكناري والباليار) مع إمكانية استلام الأوراق من منزلك."
                        : "Express courier to every Spanish province (Barcelona, Valencia, Málaga, Seville, Basque Country, Canary & Balearic Islands) with home pickup options."}
                    </p>
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-brand-primary/10 dark:bg-brand-gold/10 text-brand-primary dark:text-brand-gold">
                      {isRTL ? "تسليم خلال 24 - 48 ساعة" : "24 - 48h Courier Delivery"}
                    </span>
                  </div>

                  <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/80 dark:from-slate-800/40 dark:to-slate-800/70 border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-brand-primary dark:text-brand-gold font-bold mb-2">
                      <Globe2 className="w-5 h-5" />
                      <span>{isRTL ? "حول العالم (دولي)" : "Worldwide International"}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                      {isRTL
                        ? "شحن دولي مؤمّن وموثوق عبر DHL أو FedEx إلى مصر، دول الخليج العربي، أوروبا، وأمريكا الشمالية مع رقم تتبع فوري حتى باب بيتك."
                        : "Secured international express air courier via DHL or FedEx to Egypt, the GCC, Europe, and North America with live parcel tracking."}
                    </p>
                    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {isRTL ? "شحن دولي مؤمن ومغلق" : "Insured International Express"}
                    </span>
                  </div>
                </div>

                {/* Digital Delivery Callout */}
                <div className="mt-6 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 flex items-start gap-3">
                  <FileCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-blue-900 dark:text-blue-200 leading-relaxed">
                    <strong>{isRTL ? "التسليم الرقمي الفوري:" : "Instant Certified PDF:"} </strong>
                    {isRTL
                      ? "بجانب النسخة الورقية، نرسل لك نسخة رقمية معتمدة بختم وتوقيع إلكتروني رسمي (Firma Digital con CSV) تتيح لك رفع الملف فوراً على منصات الهجرة دون انتظار وصول الشحنة."
                      : "Alongside physical paper sets, we issue certified electronic PDFs signed digitally with secure verification codes (CSV), ready for immediate online upload."}
                  </p>
                </div>
              </section>

              {/* 4. How It Works (24-Hour Commitment) */}
              <section id="how-it-works" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-2">
                  <Clock className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "آلية العمل: رد ودراسة خلال 24 ساعة" : "How It Works: 24-Hour Formal Assessment"}
                  </h2>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-8 text-sm sm:text-base">
                  {isRTL
                    ? "خطوات واضحة وبسيطة تم تصميمها لتوفير وقتك وجهدك وضمان أعلى معايير الدقة القانونية:"
                    : "A transparent, structured workflow designed to safeguard your time and ensure flawless legal compliance:"}
                </p>

                <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 rtl:before:left-auto rtl:before:right-5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800 before:pointer-events-none">
                  
                  {/* Step 1 */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-sm shrink-0 z-10 shadow-md">
                      1
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                        {isRTL ? "أرسل صور أو ملفات المستندات" : "1. Submit Scanned Files"}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "قم بتصوير المستندات بجودة واضحة (PDF أو صور عالية الدقة) وأرسلها عبر واتساب أو البريد الإلكتروني مع ذكر الجهة المطلوبة ومكان إقامتك."
                          : "Send clear PDF scans or high-res images via WhatsApp or email, specifying your target authority and your current city."}
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-gold text-slate-950 flex items-center justify-center font-bold text-sm shrink-0 z-10 shadow-md">
                      2
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          {isRTL ? "المراجعة وتحديد التكلفة خلال 24 ساعة" : "2. Assessment & Quote within 24 Hours"}
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-gold/20 text-brand-gold border border-brand-gold/30">
                          {isRTL ? "تعهد بالوقت" : "24h Commitment"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "يدرس خبراؤنا ومترجمونا المعتمدون الأوراق بدقة، ونوافيك رسمياً ببيان التكلفة وخطة التوثيق والمدة الزمنية في غضون 24 ساعة عمل."
                          : "Our sworn translators and legal team audit your files and issue a binding quotation, legalization route, and timeline within 24 working hours."}
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-sm shrink-0 z-10 shadow-md">
                      3
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                        {isRTL ? "الترجمة المحلفة والتصديق الحكومي في مدريد" : "3. Sworn Translation & Government Legalization"}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "يبدأ المترجم المحلف الترجمة القانونية، ويتولى مندوبنا في مدريد إنهاء التصديقات في وزارة العدل، الخارجية، والسفارة المصرية أو القنصليات."
                          : "The sworn translator executes the official translation while our Madrid concierges handle physical ministerial and consular authentications."}
                      </p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="relative flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 z-10 shadow-md">
                      4
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
                      <h4 className="font-bold text-slate-900 dark:text-white mb-1">
                        {isRTL ? "التسليم حتى باب منزلك مع كود التتبع" : "4. Doorstep Delivery with Live Tracking"}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isRTL
                          ? "تستلم النسخة الرقمية فوراً، ويتم تسليم أصول المستندات الموثقة والمترجمة إلى يدك عبر البريد السريع داخل إسبانيا أو حول العالم."
                          : "Instant dispatch of the certified digital copy, with physical sets delivered directly to your hands via premier courier worldwide."}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 5. Documents We Translate & Legalize */}
              <section id="documents" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-4">
                  <FileText className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "المستندات الأكثر طلباً للترجمة والتوثيق" : "Documents We Regularly Translate & Legalize"}
                  </h2>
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
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-1.5 text-sm sm:text-base">
                        <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                        <span>{isRTL ? doc.titleAr : doc.titleEn}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                        {isRTL ? doc.descAr : doc.descEn}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 6. FAQ Section */}
              <section id="faq" className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3 text-brand-primary dark:text-brand-gold mb-6">
                  <HelpCircle className="w-6 h-6" />
                  <h2 className="text-2xl font-bold">
                    {isRTL ? "الأسئلة الشائعة حول الترجمة والتوثيق" : "Frequently Asked Questions"}
                  </h2>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, index) => {
                    const isOpen = openFaq === index;
                    return (
                      <div
                        key={index}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition"
                      >
                        <button
                          onClick={() => setOpenFaq(isOpen ? -1 : index)}
                          className="w-full flex items-center justify-between p-5 text-start bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition gap-4"
                        >
                          <span className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-slate-400 transition-transform shrink-0 ${
                              isOpen ? "rotate-180 text-brand-gold" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="p-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Bottom Sticky Mobile Action */}
              <div className="block lg:hidden bg-gradient-to-r from-brand-primary to-[#0f2444] text-white p-6 rounded-3xl shadow-xl border border-white/10 text-center">
                <h3 className="text-lg font-bold mb-2">
                  {isRTL ? "هل لديك مستندات ترغب في ترجمتها وتوثيقها؟" : "Have Documents Ready to Translate & Legalize?"}
                </h3>
                <p className="text-sm text-white/80 mb-4">
                  {isRTL ? "أرسلها الآن واستلم تقييماً رسمياً شاملاً خلال 24 ساعة عمل." : "Submit today to receive your full assessment and quote within 24 working hours."}
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-lg text-sm"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>{isRTL ? "إرسال المستندات عبر واتساب" : "Send via WhatsApp"}</span>
                </a>
              </div>

            </main>

            {/* Sidebar Desktop (1 Col) */}
            <div className="lg:col-span-1">
              <Sidebar />
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
