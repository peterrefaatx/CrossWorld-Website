import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  BookOpen,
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
  Lightbulb,
} from "lucide-react";
import SEO from "../components/SEO";
import { CONTACT, WHATSAPP_MESSAGES } from "@/config/constants";

// Sticky Architectural Sidebar matching NomadasDigitales design
const Sidebar = memo(() => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.default || "مرحباً، أود الاستفسار عن الدراسة وتأشيرة الطالب في إسبانيا"
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`;

  const tocItems = [
    { id: "what-is", label: isRTL ? "ما هي إقامة وتأشيرة الطالب؟" : "What is Student Residency?" },
    { id: "facts", label: isRTL ? "نظرة سريعة ومعايير ٢٠٢٦" : "Quick Facts & 2026 Standards" },
    { id: "eligibility", label: isRTL ? "شروط الأهلية والقدرة المالية" : "Eligibility & Financial Means" },
    { id: "paths", label: isRTL ? "مسارات التقديم (قنصلية أو داخل إسبانيا)" : "Application Pathways" },
    { id: "transition", label: isRTL ? "التحويل لإقامة عمل بعد التخرج" : "Post-Graduation Work Transition" },
    { id: "guides", label: isRTL ? "أدلة وتقارير قانونية" : "Legal Guides" },
    { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "Frequently Asked Questions" },
  ];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 self-start hidden lg:block">
      {/* Primary Action Card */}
      <div className="bg-[#032C48] text-white p-7 rounded-[5px] border-0 shadow-xl relative overflow-hidden">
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-[5px] bg-[#F15F22] text-white tracking-wide mb-4">
            {isRTL ? "تقييم أكاديمي وقانوني مجاني" : "Free Assessment"}
          </span>

          <h3 className="text-xl font-bold text-white mb-2 leading-snug">
            {isRTL ? "هل ترغب بالدراسة في إسبانيا؟" : "Plan Your Studies in Spain?"}
          </h3>

          <p className="text-sm text-white/80 leading-relaxed mb-6">
            {isRTL
              ? "نساعدك في اختيار التخصص والجامعة المعتمدة، وإنهاء إجراءات القبول والتأشيرة مع حق العمل القانوني."
              : "We guide your university admission, visa paperwork, and student work rights from Madrid."}
          </p>

          <div className="space-y-3">
            <Link
              to={`/${currentLang}/contact?service=study`}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#F15F22] hover:bg-[#d94f18] text-white font-bold text-sm transition-colors rounded-[5px] shadow-md"
            >
              <span>{isRTL ? "احجز إستشارتك المجانية" : "Book Free Consultation"}</span>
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
          <a href={`mailto:${CONTACT.email}`} className="hover:text-[#F15F22] transition-colors">
            {CONTACT.email}
          </a>
        </div>
      </div>
    </aside>
  );
});

Sidebar.displayName = "Sidebar";

function EstudiosEspana() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  // 4 Key Metrics Data (Directly beneath hero in light blue bar)
  const keyStats = useMemo(
    () => [
      {
        value: isRTL ? "٣٠ ساعة / أسبوع" : "30h / Week",
        label: isRTL ? "حق العمل القانوني أثناء الدراسة" : "Legal Work Permission",
      },
      {
        value: isRTL ? "سنة قابلة للتجديد" : "Annual Renewal",
        label: isRTL ? "صلاحية تصريح الإقامة الأكاديمية" : "Academic Residency Validity",
      },
      {
        value: isRTL ? "٢٩ دولة" : "29 Nations",
        label: isRTL ? "حرية السفر عبر الشنغن" : "Schengen Visa-Free Mobility",
      },
      {
        value: isRTL ? "تحويل مباشر" : "Direct Transition",
        label: isRTL ? "إلى إقامة وعمل فور التخرج" : "Direct Post-Grad Work Permit",
      },
    ],
    [isRTL]
  );

  // Core Pillars / Benefits Bento Cards
  const pillars = useMemo(
    () => [
      {
        icon: GraduationCap,
        title: isRTL ? "قبول جامعي رسمي معتمد" : "Accredited University Admission",
        desc: isRTL
          ? "التسجيل والدراسة في أعرق الجامعات الحكومية والخاصة والمعاهد العليا المعتمدة في إسبانيا لدرجات البكالوريوس والماجستير والدكتوراه والتكوين المهني، مما يؤهلك للحصول علي التأشيرة من سفارة الاسبانية في دولتك."
          : "Enrollment in accredited public and private Spanish universities and higher institutes for Bachelor, Master, PhD, and vocational training, qualifying you to obtain the visa from the Spanish embassy in your country.",
        bg: "bg-[#EEF4F8]",
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل حتى ٣٠ ساعة أسبوعياً" : "Up to 30h/Week Legal Work",
        desc: isRTL
          ? "تمنحك لوائح الهجرة الإسبانية المحدثة حق العمل القانوني بعقد رسمي متزامن مع دراستك بما يضمن لك دخلاً مستقلاً وتغطية نفقاتك."
          : "Spanish regulations grant students direct authorization to work up to 30 hours per week under official employment contracts.",
        bg: "bg-[#EAEFF5]",
      },
      {
        icon: Award,
        title: isRTL ? "التحويل المباشر لإقامة عمل" : "Direct Work Permit Conversion",
        desc: isRTL
          ? "بموجب التعديل الجديد لقانون الهجرة، يمكنك تعديل إقامة الطالب فور التخرج إلى إقامة وعمل قانونية دون الحاجة للانتظار ٣ سنوات."
          : "Under modern immigration reforms, graduates can modify their student permit directly into a full residence and work permit without the old 3-year wait.",
        bg: "bg-[#E4ECE7]",
      },
      {
        icon: Users,
        title: isRTL ? "إلحاق ومرافقة أفراد الأسرة" : "Family Accompaniment",
        desc: isRTL
          ? "إمكانية مرافقة الزوج/الزوجة والأطفال القُصَّر والحصول على تصريح إقامة مرافق متزامن طوال فترة دراستك في إسبانيا في حالة الدراسة ما بعد الجامعة مثل الماجيستير او الدكتوراه."
          : "Include your spouse, registered partner, and dependent children under simultaneous legal dependent status in case of postgraduate studies such as Master's or PhD.",
        bg: "bg-[#EDEFEA]",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة الأوروبية" : "Schengen Travel Freedom",
        desc: isRTL
          ? "السفر بدون تأشيرة والتنقل بحرية كاملة عبر ٢٩ دولة في منطقة الشنغن الأوروبية طوال سريان بطاقة الإقامة الدراسية (TIE)."
          : "Enjoy visa-free movement and travel across 29 Schengen member countries throughout your academic stay in Spain.",
        bg: "bg-[#DFE9F4]",
      },
      {
        icon: Clock,
        title: isRTL ? "إمكانية التقديم من داخل إسبانيا" : "Apply Directly Within Spain",
        desc: isRTL
          ? "يمكنك الدخول كسائح والتقديم رسمياً على إقامة الطالب من داخل إسبانيا خلال أول ٦٠ يوماً، مع معالجة قانونية سريعة."
          : "Enter Spain as a tourist and file your student residency application directly with immigration offices within your first 60 days.",
        bg: "bg-[#EAEFF5]",
      },
    ],
    [isRTL]
  );

  // Quick Facts Grid
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "الصلاحية والتجديد" : "Validity & Renewal",
        value: isRTL ? "سنة كاملة تُجدَّد سنوياً طوال مدة البرنامج" : "1 Year, renewed annually for program duration",
        icon: Calendar,
      },
      {
        label: isRTL ? "ساعات العمل المسموحة" : "Permitted Work Hours",
        value: isRTL ? "حتى ٣٠ ساعة أسبوعياً بعقد عمل رسمي" : "Up to 30 hours / week with valid contract",
        icon: Briefcase,
      },
      {
        label: isRTL ? "الملاءة المالية المطلوبة (IPREM)" : "Financial Requirement",
        value: isRTL ? "١٠٠٪ من الحد الأدنى (~٦٠٠€ شهرياً أو ضمان عائلي)" : "100% IPREM (~€600/month or family guarantee)",
        icon: DollarSign,
      },
      {
        label: isRTL ? "مسار التقديم المتاح" : "Application Pathways",
        value: isRTL
          ? "عبر القنصلية بالخارج أو مباشرة من داخل إسبانيا في حالة وجود تأشيرة لا تقل عن 60 يوم"
          : "Via consulate abroad or directly from Spain (with a valid visa of at least 60 days)",
        icon: FileCheck2,
      },
      {
        label: isRTL ? "التأمين الصحي الإسباني" : "Health Insurance",
        value: isRTL
          ? "تأمين طبي الزامي شامل خاص معتمد بدون دفع مشترك (Sin copago)"
          : "Mandatory comprehensive private medical insurance with no copay (Sin copago)",
        icon: ShieldCheck,
      },
      {
        label: isRTL ? "معادلة الشهادات (Homologación)" : "Diploma Homologation",
        value: isRTL
          ? "مطلوب و الزامي معادلة شهادات الثانوية للدراسة الجامعية و التكوين المهني"
          : "Mandatory homologation of secondary school diplomas for university and vocational training",
        icon: BookOpen,
      },
    ],
    [isRTL]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: isRTL
          ? "هل يمكنني التقديم على إقامة الطالب وأنا متواجد داخل إسبانيا؟"
          : "Can I apply for student residency while already inside Spain?",
        a: isRTL
          ? "نعم، يسمح القانون الإسباني بالدخول كسائح والتقديم على إقامة الطالب إلكترونياً من داخل الأراضي الإسبانية، بشرط تقديم الطلب مع وجود تأشيرة تسمح بالاقامة لمدة ٦٠ يوماً اضافية من تاريخ دخولك القانوني."
          : "Yes. Spanish immigration law permits foreign nationals entering as tourists to submit student residency applications directly inside Spain, provided the application is submitted with a visa that allows for at least 60 additional days of legal stay from your entry date.",
      },
      {
        q: isRTL
          ? "هل يحق لي العمل قانونياً في إسبانيا أثناء دراستي؟"
          : "Am I legally authorized to work in Spain while studying?",
        a: isRTL
          ? "نعم، بموجب التحديثات الأخيرة لقانون الهجرة، يحصل حامل إقامة الطالب على تصريح عمل تلقائي يتيح له العمل حتى ٣٠ ساعة أسبوعياً، بشرط ألا تتعارض ساعات العمل مع أوقات المحاضرات والدراسة المقررة."
          : "Yes. Recent legal reforms grant students automatic work permission for up to 30 hours per week, provided working hours do not overlap with scheduled classes.",
      },
      {
        q: isRTL
          ? "كيف يتم تحويل إقامة الطالب إلى إقامة وعمل نظامية بعد التخرج؟"
          : "How do I transition from student residency to a work permit upon graduation?",
        a: isRTL
          ? "تم إلغاء شرط الانتظار القديم لـ ٣ سنوات؛ والآن بمجرد التخرج بنجاح من برنامج دراسي تأهيلي أو جامعي، يمكنك التقديم مباشرة على تعديل الإقامة إلى 'إقامة وعمل لحساب الغير أو لحسابك الخاص' (Modificación a Residencia y Trabajo) بمجرد حصولك على عقد عمل رسمي."
          : "The old mandatory 3-year stay requirement has been abolished. Once you successfully graduate, you can apply directly for a residence and work permit (Modificación) with a valid employment offer, without leaving Spain.",
      },
      {
        q: isRTL
          ? "ما هو المبلغ المالي المطلوب إثباته في الحساب البنكي؟"
          : "What financial proof is required in the bank account?",
        a: isRTL
          ? "يُشترط إثبات توفر ما يعادل ١٠٠٪ من المؤشر الإسباني IPREM شهرياً (حوالي ٦٠٠€ شهرياً أو ما يعادل ٧٬٢٠٠€ سنوياً)، ويمكن إثبات ذلك عبر حساب بنكي شخصي أو كفالة مالية رسمية من أحد الوالدين."
          : "You must demonstrate availability of 100% of Spain's IPREM index monthly (approximately €600/month or €7,200 annually), proved via bank statements or an official parental financial guarantee.",
      },
      {
        q: isRTL
          ? "هل يمكنني اصطحاب زوجتي وأطفالي بتأشيرة الطالب؟"
          : "Can I bring my family members with a student visa?",
        a: isRTL
          ? "نعم، يحق لطالب الماجيستير و الدكتوراة التقديم على تصاريح إقامة لمرافقيه (الزوج/الزوجة والأبناء القُصَّر) بالتزامن مع طلبه أو بعد استقراره، مع إثبات ملاءة مالية إضافية بنسبة ٧٥٪ من IPREM للمرافق الأول و٥٠٪ لكل طفل إضافي."
          : "Yes. Master's and PhD students are eligible to apply for residency permits for their dependents (spouse and minor children) simultaneously with their application or after settling, demonstrating additional financial means of 75% of IPREM for the first dependent and 50% for each additional child.",
      },
    ],
    [isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        "name": isRTL ? "الدراسة في إسبانيا وتأشيرة الطالب" : "Study in Spain & Student Visa",
        "serviceType": "Student Visa & Higher Education Relocation",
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
          ? "خدمات متكاملة للطلاب الدوليين والعرب للدراسة في إسبانيا، القبول الجامعي، وتصريح إقامة الطالب."
          : "Comprehensive legal and admissions guidance for international students studying in Spain.",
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
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      <SEO
        titleKey="seo.studySpain.title"
        descriptionKey="seo.studySpain.description"
        canonicalPath={`/${currentLang}/estudiar-en-espana`}
        image="/images/services/study-spain.jpg"
        schema={structuredData}
      />

      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section with Historic Spanish University Library Photo
         ───────────────────────────────────────────────────────────── */}
      {/* ─────────────────────────────────────────────────────────────
          1. Hero Section (Image Banner)
         ───────────────────────────────────────────────────────────── */}
      <section className="relative pt-20 sm:pt-24 h-[180px] sm:h-[240px] lg:h-[280px] w-full overflow-hidden">
        {/* Historic University Library Background */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/images/services/study-spain.jpg"
            alt="Study in Spain Student Visa"
            className="w-full h-full object-cover object-[center_68%] transition-transform duration-200"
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
              className={`text-2xl sm:text-3xl lg:text-4xl xl:text-[38px] font-black tracking-tight text-white leading-tight drop-shadow-sm ${
                isRTL ? "font-cairo" : "font-roboto"
              }`}
            >
              {isRTL
                ? "إقامة وتأشيرة الدراسة في إسبانيا"
                : "Study in Spain & Student Visa Residency"}
            </h1>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. Key Highlights / Bullets Bar (1 Line in Mobile View)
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
          3. Main Content & Sticky Sidebar Grid
         ───────────────────────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#F8FAFB] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-start">
            
            {/* Main Content Column (8 cols) */}
            <div className="lg:col-span-8 space-y-14 sm:space-y-18">

              {/* ─── SECTION: What is Student Residency? ─── */}
              <div id="what-is" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "ما هي إقامة وتأشيرة الطالب في إسبانيا؟"
                      : "What is the Spanish Student Residency?"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="text-base sm:text-lg text-[#1E293B] leading-relaxed sm:leading-loose space-y-4">
                  <p>
                    {isRTL
                      ? "تصريح الإقامة للدراسة (Estancia por Estudios) هو الوضع القانوني المعتمد في إسبانيا الذي يتيح للمواطنين من خارج الاتحاد الأوروبي الإقامة القانونية الكاملة بهدف متابعة دراستهم الجامعية أو العليا، أو التدريب المهني المتقدم، أو دراسة اللغة الإسبانية في مراكز معتمدة."
                      : "The Spanish Student Residence Permit (Estancia por Estudios) is an official legal status granted to non-EU citizens pursuing undergraduate, master's, doctoral degrees, approved vocational training, or accredited intensive language programs in Spain."}
                  </p>
                  <p className="text-[#032C48]/80">
                    {isRTL
                      ? "شهدت اللائحة التنفيذية لقانون الهجرة الإسباني إصلاحات جذرية منحت الطلاب امتيازات استثنائية غير مسبوقة؛ أهمها الترخيص القانوني المباشر للعمل بما لا يتجاوز ٣٠ ساعة أسبوعياً دون طلب تصاريح منفصلة، وإلغاء شرط الانتظار ٣ سنوات للتحويل لإقامة عمل."
                      : "Recent landmark reforms to Spain's immigration regulations have modernized student rights, granting automatic authorization to work up to 30 hours per week and removing the historic 3-year waiting barrier to modify into regular employment residency."}
                  </p>
                </div>

                {/* Benefits Bento Cards Grid */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-3">
                  {pillars.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-3 sm:p-6 ${pillar.bg} rounded-[5px] border-0 shadow-2xs flex flex-col justify-between hover:shadow-md transition-all duration-300`}
                      >
                        <div>
                          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-[5px] bg-white text-[#F15F22] flex items-center justify-center mb-2 sm:mb-4 shadow-xs">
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

              {/* ─── SECTION: 2026 Legal Reform Alert ─── */}
              <div
                id="alert"
                className="bg-[#FFF8F0] border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#F15F22] p-6 sm:p-7 rounded-[5px] shadow-xs"
              >
                <div className="flex items-center gap-3 mb-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#F15F22] shrink-0" />
                  <h3 className="text-sm sm:text-base font-bold text-[#032C48] uppercase tracking-wider">
                    {isRTL
                      ? "إصلاح قانون الهجرة الطلابي — التحديث القانوني الجديد"
                      : "Legal Alert — Student Immigration Reform"}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-[#032C48]/85 leading-relaxed">
                  {isRTL
                    ? "أصبح بإمكان الخريجين في إسبانيا الآن التحويل المباشر من إقامة طالب إلى تصريح إقامة وعمل رسمي بمجرد التعاقد مع شركة أو تأسيس نشاط مهني، دون اشتراط قضاء ٣ سنوات مسبقة أو مغادرة الأراضي الإسبانية."
                    : "International graduates in Spain can now transition directly from a student permit to a legal residency and work permit upon securing an employment contract, without fulfilling the old 3-year prior stay requirement."}
                </p>
              </div>

              {/* ─── SECTION: Quick Facts Bento Grid ─── */}
              <div id="facts" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "نظرة سريعة ومعايير أساسية — دراسة ٢٠٢٦"
                      : "Quick Facts & Core Criteria — 2026"}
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
                        <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-[5px] bg-[#EEF4F8] text-[#032C48] flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#F15F22]" />
                        </div>
                        <div className="min-w-0 flex-1 w-full">
                          <div className="text-[10px] sm:text-xs font-semibold text-[#032C48]/60 uppercase tracking-wider truncate">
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

              {/* ─── SECTION: Eligibility & Financial Breakdown ─── */}
              <div id="eligibility" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "شروط الأهلية والقدرة المالية المعتمدة"
                      : "Eligibility & Financial Means"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "يتطلب الحصول على تأشيرة وإقامة الطالب استيفاء المعايير الأكاديمية والمالية والصحية المقررة من مكتب الهجرة الإسباني:"
                    : "Obtaining a student permit requires meeting academic registration standards alongside certified financial and healthcare criteria:"}
                </p>

                {/* Academic Criteria Checklist */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#032C48] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#F15F22]" />
                    <span>
                      {isRTL
                        ? "١. متطلبات القبول والتسجيل الأكاديمي"
                        : "1. Academic Enrollment & Prerequisites"}
                    </span>
                  </h3>
                  <ul className="space-y-2.5 text-sm sm:text-base text-[#032C48]/85 leading-relaxed ps-7 list-disc marker:text-[#F15F22]">
                    <li>
                      {isRTL
                        ? "خطاب قبول رسمي وتأكيد تسجيل من مركز تعليمي أو جامعة معتمدة في إسبانيا بدوام كامل (لا يقل عن ٢٠ ساعة أسبوعياً)."
                        : "Official admission letter and full-time enrollment confirmation from an accredited educational center or university (minimum 20 hours/week)."}
                    </li>
                    <li>
                      {isRTL
                        ? "سداد الرسوم الدراسية المقررة وتقديم إيصال الدفع البنكي الرسمي."
                        : "Tuition fee payment confirmation and official university payment voucher."}
                    </li>
                    <li>
                      {isRTL
                        ? "شهادة خلو من السوابق الجنائية مصدقة ومترجمة ترجمة محلفة من إسبانيا."
                        : "A clean apostilled criminal record certificate with certified sworn translation into Spanish."}
                    </li>
                    <li>
                      {isRTL
                        ? "تأمين صحي إسباني خاص بدون مدفوعات مشتركة (Sin copago) وشامل لكافة التغطيات."
                        : "Full private Spanish medical insurance without copayments, equivalent to National Health System coverage."}
                    </li>
                  </ul>
                </div>

                {/* Financial Table (IPREM Index) */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#032C48]">
                    {isRTL
                      ? "٢. جدول متطلبات الملاءة المالية الشهرية والسنوية (مؤشر IPREM)"
                      : "2. Monthly & Annual Financial Means (IPREM Standard)"}
                  </h3>

                  <div className="rounded-[5px] border border-[#032C48]/15 overflow-hidden shadow-xs">
                    <div className="grid grid-cols-3 bg-[#032C48] text-white p-3.5 text-xs sm:text-sm font-bold text-center">
                      <div>{isRTL ? "مقدم الطلب" : "Applicant Category"}</div>
                      <div>{isRTL ? "المتطلب الشهري" : "Monthly Requirement"}</div>
                      <div>{isRTL ? "الإجمالي السنوي الموصى به" : "Annual Total"}</div>
                    </div>

                    {[
                      {
                        label: isRTL ? "الطالب بمفرده (١٠٠٪ IPREM)" : "Student (100% IPREM)",
                        monthly: isRTL ? "٦٠٠€" : "€600",
                        annual: isRTL ? "٧٬٢٠٠€" : "€7,200",
                        highlight: false,
                      },
                      {
                        label: isRTL ? "+ الزوج / الشريك (٧٥٪ IPREM)" : "+ Spouse (75% IPREM)",
                        monthly: isRTL ? "٤٥٠€" : "€450",
                        annual: isRTL ? "٥٬٤٠٠€" : "€5,400",
                        highlight: false,
                      },
                      {
                        label: isRTL ? "+ كل طفل إضافي (٥٠٪ IPREM)" : "+ Each Child (50% IPREM)",
                        monthly: isRTL ? "+ ٣٠٠€" : "+ €300",
                        annual: isRTL ? "+ ٣٬٦٠٠€" : "+ €3,600",
                        highlight: true,
                      },
                    ].map((row, i) => (
                      <div
                        key={i}
                        className={`grid grid-cols-3 p-4 text-center text-xs sm:text-sm border-t border-[#032C48]/10 items-center ${
                          i % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="font-semibold text-[#032C48]">{row.label}</div>
                        <div className="font-bold text-[#F15F22] text-sm sm:text-base">{row.monthly}</div>
                        <div className="font-bold text-[#032C48]">{row.annual}</div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 sm:p-4 bg-[#EEF4F8] rounded-[5px] border border-[#032C48]/10 text-xs sm:text-sm text-[#032C48]/85 font-medium flex items-start gap-3">
                    <span className="p-1.5 rounded bg-[#F15F22]/10 text-[#F15F22] shrink-0 mt-0.5 inline-flex items-center justify-center">
                      <Lightbulb className="w-4 h-4" />
                    </span>
                    <p className="leading-relaxed">
                      {isRTL
                        ? "نصيحة خبرائنا في مدريد: يمكن إثبات الملاءة المالية إما بحساب بنكي شخصي للطالب أو عبر كفالة رسمية موثقة من أحد الوالدين مصحوبة بكشوفات حسابهم البنكية."
                        : "Expert Tip: Financial capability can be proven through the student's personal bank account or through an official parental sponsorship letter with bank statements."}
                    </p>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Two Application Pathways ─── */}
              <div id="paths" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "مسارات التقديم على إقامة الطالب في إسبانيا"
                      : "Two Application Pathways"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Path A */}
                  <div className="p-7 bg-[#EAEFF5] border-t-4 border-t-[#032C48] rounded-[5px] shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#032C48] uppercase tracking-wider block mb-2 font-mono">
                        {isRTL ? "المسار الأول" : "Pathway A"}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-[#032C48] mb-3 leading-snug">
                        {isRTL ? "عبر القنصلية الإسبانية في بلدك" : "Via Spanish Consulate Abroad"}
                      </h3>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed mb-6">
                        {isRTL
                          ? "حجز موعد رسمي بالقنصلية الإسبانية في بلد إقامتك وتقديم الملف كاملاً للحصول على تأشيرة طالب ملصقة بجواز سفرك تتيح لك السفر ودخول إسبانيا نظامياً."
                          : "Book an appointment at the Spanish consulate in your home country and obtain a student visa sticker granting legal entry and initial residence authorization."}
                      </p>
                    </div>
                    <div className="text-xs font-semibold text-[#032C48]/60 border-t border-[#032C48]/10 pt-3">
                      ✓ {isRTL ? "السفر بتأشيرة رسمية جاهزة قبل الإقلاع" : "Ideal for traveling with verified visa in hand"}
                    </div>
                  </div>

                  {/* Path B */}
                  <div className="p-7 bg-[#EEF4F8] border-t-4 border-t-[#F15F22] rounded-[5px] shadow-xs flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#F15F22] uppercase tracking-wider block mb-2 font-mono">
                        {isRTL ? "المسار الثاني (الأكثر سرعة)" : "Pathway B (Direct in Spain)"}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-[#032C48] mb-3 leading-snug">
                        {isRTL ? "التقديم المباشر من داخل إسبانيا" : "Direct Filing Inside Spain"}
                      </h3>
                      <p className="text-sm text-[#032C48]/75 leading-relaxed mb-6">
                        {isRTL
                          ? "الدخول إلى إسبانيا بتأشيرة سياحية والتقديم إلكترونياً أمام مكتب الهجرة الإسباني المختص خلال أول ٦٠ يوماً، دون الحاجة للعودة لبلدك الأصلي."
                          : "Enter Spain under a Schengen tourist visa and submit your complete student residency file directly to immigration authorities within your first 60 days."}
                      </p>
                    </div>
                    <div className="text-xs font-semibold text-[#F15F22] border-t border-[#032C48]/10 pt-3">
                      ★ {isRTL ? "معالجة أسرع وتفادي مواعيد القنصليات المعقدة" : "Faster resolution without consulate waiting queues"}
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Post-Graduation Work Transition ─── */}
              <div id="transition" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "التحويل لإقامة عمل بعد التخرج (Modificación)"
                      : "Direct Post-Graduation Work Permit (Modificación)"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <p className="text-base sm:text-lg text-[#1E293B] leading-relaxed">
                  {isRTL
                    ? "تعتبر إسبانيا حالياً واحدة من أكثر الوجهات الأوروبية تشجيعاً لاستبقاء الكفاءات الدولية وخريجي الجامعات، حيث تم تيسير آليات التحويل القانوني إلى إقامة عمل دائمة ونظامية:"
                    : "Spain has emerged as one of the most accessible European nations for international graduates wishing to transition into the professional workforce:"}
                </p>

                {/* Transition Feature Bento Card */}
                <div className="p-8 sm:p-10 bg-gradient-to-br from-[#124570] via-[#165282] to-[#0F3C62] text-white rounded-[5px] shadow-xl relative overflow-hidden">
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

                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-8 space-y-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-[#F15F22] text-white rounded-[5px]">
                        {isRTL ? "ميزة التعديل القانوني الفوري" : "Instant Modification Benefit"}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {isRTL
                          ? "إلغاء شرط الانتظار ٣ سنوات للتعديل"
                          : "No 3-Year Wait for Employment Permit"}
                      </h3>
                      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                        {isRTL
                          ? "بمجرد إتمام برنامجك الدراسي بنجاح، يمكنك التقديم على إقامة عمل نظامية لمدة سنتين قابلة للتجديد بموجب عقد عمل، أو تأسيس مشروعك الخاص، واحتساب الفترات لاحقاً ضمن متطلبات الجنسية الإسبانية والإقامة الدائمة."
                          : "Upon graduation, modify directly into a 2-year renewable work residency based on an employment offer or self-employed business plan, directly counting towards Spanish permanent residency."}
                      </p>
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center justify-center p-6 bg-white/10 rounded-[5px] border border-white/15 backdrop-blur-xs text-center">
                      <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                        {isRTL ? "تحويل مباشر" : "Direct"}
                      </div>
                      <div className="text-xs text-white/80 font-bold uppercase tracking-wider mt-1.5 text-center">
                        {isRTL ? "إلى تصريح إقامة وعمل كامل" : "To Full Work Residency"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
              <div id="guides" className="scroll-mt-28 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F15F22] mb-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>{isRTL ? "مكتبة المعرفة الأكاديمية" : "Academic Knowledge Base"}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                      {isRTL ? "أدلة وتقارير شاملة للدراسة والعمل في إسبانيا" : "Comprehensive Study & Work Guides in Spain"}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {[
                    {
                      slug: "study-visa-spain-complete-guide-requirements-2026",
                      tag: isRTL ? "شروط التأشيرة" : "Visa Requirements",
                      title: isRTL
                        ? "دليل تأشيرة الدراسة في إسبانيا 2026: شروط التقديم من داخل إسبانيا خلال 60 يوماً"
                        : "Spain Student Visa Guide 2026: In-Spain 60-Day Application vs. Consulate",
                      desc: isRTL
                        ? "كيف تقدم على إقامة الطالب من داخل إسبانيا، قبولات معاهد ثربانتس، والقدرة المالية (IPREM)."
                        : "How to apply directly inside Spain in 60 days, Instituto Cervantes criteria, and finances.",
                    },
                    {
                      slug: "student-work-rights-spain-30-hours-law",
                      tag: isRTL ? "عمل الطلاب 30 ساعة" : "Student Work 30h",
                      title: isRTL
                        ? "حقوق عمل الطلاب في إسبانيا: كيف تعمل 30 ساعة أسبوعياً وفق التعديل الجديد؟"
                        : "Student Work Rights in Spain: Working 30 Hours Weekly Under the New Law",
                      desc: isRTL
                        ? "إلغاء تراخيص العمل المعقدة، التصريح التلقائي للتعليم العالي، ومتوسط دخل الطالب في إسبانيا."
                        : "Automatic work rights on your TIE card, allowed weekly hours, and typical student wages.",
                    },
                    {
                      slug: "homologacion-titulos-universitarios-bachillerato-espana",
                      tag: isRTL ? "معادلة الشهادات" : "Homologation",
                      title: isRTL
                        ? "دليل معادلة الشهادات الثانوية والجامعية في إسبانيا: الخطوات، الأبوستيل، والمترجم المحلف"
                        : "Degree Homologation Guide in Spain: High School & University Qualifications",
                      desc: isRTL
                        ? "خطوات معادلة الثانوية العامة (Volante Condicional)، والفرق بين المعادلة والاعتراف الأكاديمي."
                        : "High school Bachillerato recognition, university degrees, Hague Apostille, and translations.",
                    },
                    {
                      slug: "best-universities-spain-international-students-tuition",
                      tag: isRTL ? "الجامعات والرسوم" : "Universities & Tuition",
                      title: isRTL
                        ? "أفضل الجامعات الإسبانية للطلاب الدوليين 2026: الرسوم وتكلفة المعيشة وشروط القبول"
                        : "Best Spanish Universities for International Students 2026: Tuition & Costs",
                      desc: isRTL
                        ? "مقارنة رسوم الجامعات الحكومية والخاصة، وتكلفة السكن والمعيشة بين مدريد وبرشلونة وغرناطة."
                        : "Tuition fee comparisons for non-EU students and monthly living expenses across cities.",
                    },
                    {
                      slug: "convert-student-visa-to-work-residence-spain",
                      tag: isRTL ? "التحويل لإقامة عمل" : "Work Permit Switch",
                      title: isRTL
                        ? "تحويل إقامة الطالب إلى إقامة عمل بعد التخرج: إلغاء شرط الانتظار 3 سنوات"
                        : "Converting Student Visa to Work Permit: Elimination of the 3-Year Wait",
                      desc: isRTL
                        ? "التحويل الفوري بعقد عمل فور التخرج، وتأشيرة البحث عن عمل (1 إلى 2 سنة) للخريجين."
                        : "Immediate modification to work residency upon graduation and the 1-2 year job search visa.",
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
                        <p className="text-xs sm:text-[13px] text-[#032C48]/70 leading-relaxed line-clamp-3">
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

              {/* ─── SECTION: Frequently Asked Questions ─── */}
              <div id="faq" className="scroll-mt-28 space-y-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#032C48] tracking-tight leading-tight">
                    {isRTL
                      ? "الأسئلة الشائعة حول إقامة وتأشيرة الطالب"
                      : "Frequently Asked Questions"}
                  </h2>
                  <div className="h-1 w-12 bg-[#F15F22] mt-3 rounded-[5px]" />
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-white rounded-[5px] border border-[#032C48]/10 overflow-hidden shadow-2xs transition-colors"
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
                          <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-[#032C48]/80 leading-relaxed border-t border-[#032C48]/5">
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
    </div>
  );
}

export default memo(EstudiosEspana);
