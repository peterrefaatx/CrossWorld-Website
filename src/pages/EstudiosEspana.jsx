import React, { memo, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Globe,
  Users,
  Award,
  Clock,
  Briefcase,
  Check,
  ArrowUpRight,
  Lightbulb,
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
  ServiceMobileCta,
  HairlineFaq,
  GuidesShelf,
  CheckBullet,
} from "../components/services/ServiceDossier";
import { getWhatsAppUrl } from "@/config/constants";

function EstudiosEspana() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("studySpain", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=study`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "ما هي إقامة الطالب؟" : "Student residency" },
      { id: "facts", label: isRTL ? "الأرقام والمعايير" : "Key terms" },
      { id: "eligibility", label: isRTL ? "الأهلية والملاءة المالية" : "Eligibility & IPREM" },
      { id: "paths", label: isRTL ? "مسارات التقديم" : "Application pathways" },
      { id: "transition", label: isRTL ? "التحويل لإقامة عمل" : "Work transition" },
      { id: "guides", label: isRTL ? "أدلة الدراسة" : "Study guides" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Metrics Data (Directly beneath hero in light blue bar)
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "٣٠ ساعة" : "30h Weekly" },
      { value: isRTL ? "تجديد سنوي" : "Annual Renewal" },
      { value: isRTL ? "٢٩ دولة" : "29 Countries" },
      { value: isRTL ? "تحويل مباشر" : "Direct Switch" },
    ],
    [isRTL]
  );

  // Core Pillars / Benefits (Open-canvas hairline list)
  const pillars = useMemo(
    () => [
      {
        icon: GraduationCap,
        title: isRTL ? "قبول جامعي رسمي معتمد" : "Accredited University Admission",
        desc: isRTL
          ? "التسجيل والدراسة في أعرق الجامعات الحكومية والخاصة والمعاهد العليا المعتمدة في إسبانيا لدرجات البكالوريوس والماجستير والدكتوراه والتكوين المهني، مما يؤهلك للحصول على التأشيرة من السفارة الإسبانية في دولتك."
          : "Enrollment in accredited public and private Spanish universities and higher institutes for Bachelor, Master, PhD, and vocational training, qualifying you to obtain the visa from the Spanish embassy in your country.",
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل حتى ٣٠ ساعة أسبوعياً" : "Up to 30h/Week Legal Work",
        desc: isRTL
          ? "تمنحك لوائح الهجرة الإسبانية المحدثة حق العمل القانوني بعقد رسمي متزامن مع دراستك بما يضمن لك دخلاً مستقلاً وتغطية نفقاتك."
          : "Spanish regulations grant students direct authorization to work up to 30 hours per week under official employment contracts.",
      },
      {
        icon: Award,
        title: isRTL ? "التحويل المباشر لإقامة عمل" : "Direct Work Permit Conversion",
        desc: isRTL
          ? "بموجب التعديل الجديد لقانون الهجرة، يمكنك تعديل إقامة الطالب فور التخرج إلى إقامة وعمل قانونية دون الحاجة للانتظار ٣ سنوات."
          : "Under modern immigration reforms, graduates can modify their student permit directly into a full residence and work permit without the old 3-year wait.",
      },
      {
        icon: Users,
        title: isRTL ? "إلحاق ومرافقة أفراد الأسرة" : "Family Accompaniment",
        desc: isRTL
          ? "إمكانية مرافقة الزوج/الزوجة والأطفال القُصَّر والحصول على تصريح إقامة مرافق متزامن طوال فترة دراستك في إسبانيا في حالة الدراسة ما بعد الجامعة مثل الماجستير أو الدكتوراه."
          : "Include your spouse, registered partner, and dependent children under simultaneous legal dependent status in case of postgraduate studies such as Master's or PhD.",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة الأوروبية" : "Schengen Travel Freedom",
        desc: isRTL ? (
          <>
            السفر بدون تأشيرة والتنقل بحرية كاملة عبر <span className="tabular-nums">29</span> دولة في منطقة الشنغن الأوروبية طوال سريان بطاقة الإقامة الدراسية (<bdi dir="ltr">TIE</bdi>).
          </>
        ) : (
          "Enjoy visa-free movement and travel across 29 Schengen member countries throughout your academic stay in Spain."
        ),
      },
      {
        icon: Clock,
        title: isRTL ? "إمكانية التقديم من داخل إسبانيا" : "Apply Directly Within Spain",
        desc: isRTL ? (
          <>
            يمكنك الدخول كسائح والتقديم رسمياً على إقامة الطالب من داخل إسبانيا خلال أول <span className="tabular-nums">60</span> يوماً، مع معالجة قانونية سريعة.
          </>
        ) : (
          "Enter Spain as a tourist and file your student residency application directly with immigration offices within your first 60 days."
        ),
      },
    ],
    [isRTL]
  );

  // Quick Facts Snapshot Ledger (6 balanced 3x2 items)
  const quickFacts = useMemo(
    () => [
      {
        label: isRTL ? "الصلاحية والتجديد" : "Validity & Renewal",
        value: isRTL ? "سنة كاملة" : "1 Year",
        note: isRTL
          ? "تُجدَّد سنوياً طوال مدة البرنامج"
          : "Renewed annually for program duration",
      },
      {
        label: isRTL ? "ساعات العمل المسموحة" : "Permitted Work Hours",
        value: isRTL ? "حتى 30 ساعة" : "Up to 30h / week",
        note: isRTL
          ? "أسبوعياً بعقد عمل رسمي"
          : "With a valid employment contract",
      },
      {
        label: isRTL ? "الملاءة المالية (IPREM)" : "Financial Requirement",
        value: "100% IPREM",
        dir: "ltr",
        note: isRTL
          ? "نحو 600 € شهرياً أو ضمان عائلي"
          : "~€600/month or family guarantee",
      },
      {
        label: isRTL ? "مسار التقديم المتاح" : "Application Pathways",
        value: isRTL ? "قنصلية أو من إسبانيا" : "Consulate or In-Spain",
        note: isRTL
          ? "من الداخل بتأشيرة لا تقل عن 60 يوماً"
          : "With a valid visa of at least 60 days",
      },
      {
        label: isRTL ? "التأمين الصحي الإسباني" : "Health Insurance",
        value: isRTL ? "خاص شامل" : "Comprehensive Private",
        note: isRTL ? (
          <>
            إلزامي بدون دفع مشترك (<bdi dir="ltr">Sin copago</bdi>)
          </>
        ) : (
          "Mandatory with no copay (Sin copago)"
        ),
      },
      {
        label: isRTL ? "معادلة الشهادات" : "Diploma Homologation",
        value: isRTL ? "إلزامية للثانوية" : "Mandatory",
        note: isRTL ? (
          <>
            للجامعة والتكوين المهني (<bdi dir="ltr">Homologación</bdi>)
          </>
        ) : (
          "Secondary diplomas for university & FP"
        ),
      },
    ],
    [isRTL]
  );

  // IPREM Financial Table Rows
  const ipremRows = useMemo(
    () => [
      {
        label: isRTL ? (
          <>
            الطالب بمفرده (<bdi dir="ltr">100% IPREM</bdi>)
          </>
        ) : (
          "Student (100% IPREM)"
        ),
        key: "student",
        monthly: isRTL ? "600 €" : "€600",
        annual: isRTL ? "7,200 €" : "€7,200",
      },
      {
        label: isRTL ? (
          <>
            + الزوج / الشريك (<bdi dir="ltr">75% IPREM</bdi>)
          </>
        ) : (
          "+ Spouse (75% IPREM)"
        ),
        key: "spouse",
        monthly: isRTL ? "450 €" : "€450",
        annual: isRTL ? "5,400 €" : "€5,400",
      },
      {
        label: isRTL ? (
          <>
            + كل طفل إضافي (<bdi dir="ltr">50% IPREM</bdi>)
          </>
        ) : (
          "+ Each Child (50% IPREM)"
        ),
        key: "child",
        monthly: isRTL ? "+300 €" : "+€300",
        annual: isRTL ? "+3,600 €" : "+€3,600",
      },
    ],
    [isRTL]
  );

  // Related Legal Guides (all 5 preserved)
  const guides = useMemo(
    () => [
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
    ],
    [isRTL]
  );

  // FAQs (all 5 preserved verbatim for FAQPage schema parity)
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
        name: isRTL ? "الدراسة في إسبانيا وتأشيرة الطالب" : "Study in Spain & Student Visa",
        serviceType: "Student Visa & Higher Education Relocation",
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
          ? "خدمات متكاملة للطلاب الدوليين والعرب للدراسة في إسبانيا، القبول الجامعي، وتصريح إقامة الطالب."
          : "Direct legal and admissions guidance for international students studying in Spain.",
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

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: isRTL ? "هل ترغب بالدراسة في إسبانيا؟" : "Plan Your Studies in Spain?",
      ctaDesc: isRTL
        ? "نساعدك في اختيار التخصص والجامعة المعتمدة، وإنهاء إجراءات القبول والتأشيرة مع حق العمل القانوني."
        : "We guide your university admission, visa paperwork, and student work rights from Madrid.",
      ctaLabel: isRTL ? "احجز استشارتك المجانية" : "Book Free Consultation",
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: isRTL ? "تواصل عبر واتساب" : "Chat on WhatsApp",
      timeframeLabel: isRTL ? "60 يوماً من الداخل" : "60-day in-Spain window",
    }),
    [isRTL, contactUrl, whatsappUrl]
  );

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.studySpain.title"
        descriptionKey="seo.studySpain.description"
        canonicalPath={`/${currentLang}/estudiar-en-espana/`}
        image="/images/services/card-study-spain.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "الدراسة في إسبانيا" : "Study in Spain"}
        title={isRTL ? "تأشيرة الدراسة في إسبانيا" : "Spain Student Visa & Residency"}
        subtitle={
          isRTL
            ? "القبول الأكاديمي وتأشيرة الطالب وتجديد الإقامة وتعديلها للعمل في إسبانيا."
            : "Academic admissions, student visa filing, renewal, and work permit modification in Spain."
        }
        imageSrc="/images/services/hero-study-spain.webp"
        imageAlt={isRTL ? "مكتبة جامعية تاريخية في إسبانيا" : "Historic Spanish university library"}
        objectPosition="62% 62%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ═══ 1. WHAT IS STUDENT RESIDENCY ═══ */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "ما هي إقامة وتأشيرة الطالب في إسبانيا؟"
                : "What is the Spanish Student Residency?"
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
                  تصريح الإقامة للدراسة (<bdi dir="ltr">Estancia por Estudios</bdi>) هو الوضع القانوني
                  المعتمد في إسبانيا الذي يتيح للمواطنين من خارج الاتحاد الأوروبي الإقامة القانونية
                  الكاملة بهدف متابعة دراستهم الجامعية أو العليا، أو التدريب المهني المتقدم، أو دراسة
                  اللغة الإسبانية في مراكز معتمدة.
                </>
              ) : (
                "The Spanish Student Residence Permit (Estancia por Estudios) is an official legal status granted to non-EU citizens pursuing undergraduate, master's, doctoral degrees, approved vocational training, or accredited intensive language programs in Spain."
              )}
            </p>
            <p>
              {isRTL ? (
                <>
                  شهدت اللائحة التنفيذية لقانون الهجرة الإسباني إصلاحات جذرية منحت الطلاب امتيازات
                  قانونية واضحة، أهمها الترخيص المباشر للعمل حتى{" "}
                  <span className="tabular-nums">30</span> ساعة أسبوعياً دون طلب تصاريح منفصلة،
                  وإلغاء شرط الانتظار <span className="tabular-nums">3</span> سنوات للتحويل لإقامة عمل.
                </>
              ) : (
                "Recent reforms to Spain's immigration regulations modernized student rights, granting automatic authorization to work up to 30 hours per week and removing the historic 3-year waiting barrier to modify into regular employment residency."
              )}
            </p>
          </div>

          <OpenBenefitsList items={pillars} />

          <CalmNotice
            id="alert"
            title={
              isRTL
                ? "إصلاح قانون الهجرة الطلابي:"
                : "Legal Alert: Student Immigration Reform:"
            }
            text={
              isRTL
                ? "أصبح بإمكان الخريجين في إسبانيا الآن التحويل المباشر من إقامة طالب إلى تصريح إقامة وعمل رسمي بمجرد التعاقد مع شركة أو تأسيس نشاط مهني، دون اشتراط قضاء ٣ سنوات مسبقة أو مغادرة الأراضي الإسبانية."
                : "International graduates in Spain can now transition directly from a student permit to a legal residency and work permit upon securing an employment contract, without fulfilling the old 3-year prior stay requirement."
            }
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 2. QUICK FACTS LEDGER ═══ */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "نظرة سريعة ومعايير أساسية: دراسة ٢٠٢٦"
                : "Quick Facts & Core Criteria (2026)"
            }
            isRTL={isRTL}
          />

          <SnapshotLedger items={quickFacts} />
        </div>

        {/* ═══ 3. ELIGIBILITY & IPREM FINANCIAL MEANS ═══ */}
        <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "شروط الأهلية والقدرة المالية المعتمدة"
                : "Eligibility & Financial Means"
            }
            subtitle={
              isRTL
                ? "يتطلب الحصول على تأشيرة وإقامة الطالب استيفاء المعايير الأكاديمية والمالية والصحية المقررة من مكتب الهجرة الإسباني."
                : "Obtaining a student permit requires meeting academic registration standards alongside certified financial and healthcare criteria."
            }
            isRTL={isRTL}
          />

          {/* Academic Criteria Checklist */}
          <div className="space-y-4">
            <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL
                ? "١. متطلبات القبول والتسجيل الأكاديمي"
                : "1. Academic Enrollment & Prerequisites"}
            </h3>

            <div className="space-y-3">
              <CheckBullet>
                {isRTL ? (
                  <>
                    خطاب قبول رسمي وتأكيد تسجيل من مركز تعليمي أو جامعة معتمدة في إسبانيا بدوام كامل
                    (لا يقل عن <span className="tabular-nums">20</span> ساعة أسبوعياً).
                  </>
                ) : (
                  "Official admission letter and full-time enrollment confirmation from an accredited educational center or university (minimum 20 hours/week)."
                )}
              </CheckBullet>
              <CheckBullet>
                {isRTL
                  ? "سداد الرسوم الدراسية المقررة وتقديم إيصال الدفع البنكي الرسمي."
                  : "Tuition fee payment confirmation and official university payment voucher."}
              </CheckBullet>
              <CheckBullet>
                {isRTL
                  ? "شهادة خلو من السوابق الجنائية مصدقة ومترجمة ترجمة محلفة من إسبانيا."
                  : "A clean apostilled criminal record certificate with certified sworn translation into Spanish."}
              </CheckBullet>
              <CheckBullet>
                {isRTL ? (
                  <>
                    تأمين صحي إسباني خاص بدون مدفوعات مشتركة (<bdi dir="ltr">Sin copago</bdi>) وشامل
                    لكافة التغطيات.
                  </>
                ) : (
                  "Full private Spanish medical insurance without copayments, equivalent to National Health System coverage."
                )}
              </CheckBullet>
            </div>
          </div>

          {/* Financial Table (IPREM Index) */}
          <div className="space-y-3 pt-2">
            <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
              {isRTL ? (
                <>
                  ٢. جدول متطلبات الملاءة المالية الشهرية والسنوية (مؤشر <bdi dir="ltr">IPREM</bdi>)
                </>
              ) : (
                "2. Monthly & Annual Financial Means (IPREM Standard)"
              )}
            </h3>

            <div className="rounded-lg border border-[#E2E8F0] overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F1F5F9] text-[#475569]">
                    <th scope="col" className="py-3 px-5 text-start font-semibold">
                      {isRTL ? "مقدم الطلب" : "Applicant Category"}
                    </th>
                    <th scope="col" className="py-3 px-4 text-center font-semibold">
                      {isRTL ? "المتطلب الشهري" : "Monthly Requirement"}
                    </th>
                    <th scope="col" className="py-3 px-5 text-end font-semibold">
                      {isRTL ? "الإجمالي السنوي الموصى به" : "Annual Total"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {ipremRows.map((row) => (
                    <tr key={row.key} className="bg-white">
                      <td className="py-3.5 px-5 font-semibold text-[#032C48]">{row.label}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-[#F15F22] tabular-nums whitespace-nowrap">
                        <bdi dir="ltr">{row.monthly}</bdi>
                      </td>
                      <td className="py-3.5 px-5 text-end font-bold text-[#032C48] tabular-nums whitespace-nowrap">
                        <bdi dir="ltr">{row.annual}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-[#FFF8F0] border border-orange-200/80 text-xs sm:text-[13px] text-[#334155]">
              <Lightbulb className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                {isRTL
                  ? "نصيحة خبرائنا في مدريد: يمكن إثبات الملاءة المالية إما بحساب بنكي شخصي للطالب أو عبر كفالة رسمية موثقة من أحد الوالدين مصحوبة بكشوفات حسابهم البنكية."
                  : "Expert Tip: Financial capability can be proven through the student's personal bank account or through an official parental sponsorship letter with bank statements."}
              </p>
            </div>
          </div>
        </div>

        {/* ═══ 4. TWO APPLICATION PATHWAYS ═══ */}
        <div id="paths" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "مسارات التقديم على إقامة الطالب في إسبانيا"
                : "Two Application Pathways"
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {/* Path A - Borderless soft slate well */}
            <div className="p-6 bg-[#F8FAFC] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#475569] block">
                  {isRTL ? "المسار أ · من الخارج" : "Pathway A · From abroad"}
                </span>
                <h3 className={`text-lg sm:text-[19px] font-bold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL ? "عبر القنصلية الإسبانية في بلدك" : "Via Spanish Consulate Abroad"}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {isRTL
                    ? "حجز موعد رسمي بالقنصلية الإسبانية في بلد إقامتك وتقديم الملف كاملاً للحصول على تأشيرة طالب ملصقة بجواز سفرك تتيح لك السفر ودخول إسبانيا نظامياً."
                    : "Book an appointment at the Spanish consulate in your home country and obtain a student visa sticker granting legal entry and initial residence authorization."}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#032C48] pt-3 border-t border-[#E2E8F0]">
                <Check className="w-4 h-4 text-[#0E6245] shrink-0" aria-hidden="true" />
                <span>
                  {isRTL
                    ? "السفر بتأشيرة رسمية جاهزة قبل الإقلاع"
                    : "Ideal for traveling with verified visa in hand"}
                </span>
              </div>
            </div>

            {/* Path B - Borderless soft mist well */}
            <div className="p-6 bg-[#EEF4F8] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#F15F22] block">
                  {isRTL ? "المسار ب · الأكثر سرعة" : "Pathway B · Direct in Spain"}
                </span>
                <h3 className={`text-lg sm:text-[19px] font-bold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL ? "التقديم المباشر من داخل إسبانيا" : "Direct Filing Inside Spain"}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {isRTL ? (
                    <>
                      الدخول إلى إسبانيا بتأشيرة سياحية والتقديم إلكترونياً أمام مكتب الهجرة الإسباني
                      المختص خلال أول <span className="tabular-nums">60</span> يوماً، دون الحاجة
                      للعودة لبلدك الأصلي.
                    </>
                  ) : (
                    "Enter Spain under a Schengen tourist visa and submit your complete student residency file directly to immigration authorities within your first 60 days."
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F15F22] pt-3 border-t border-[#CBD5E1]/70">
                <Check className="w-4 h-4 text-[#F15F22] shrink-0" aria-hidden="true" />
                <span>
                  {isRTL
                    ? "معالجة أسرع وتفادي مواعيد القنصليات المعقدة"
                    : "Faster resolution without consulate waiting queues"}
                </span>
              </div>
            </div>
          </div>

          <ServiceMobileCta
            title={isRTL ? "هل ترغب بالدراسة في إسبانيا؟" : "Plan Your Studies in Spain?"}
            desc={
              isRTL
                ? "نراجع ملفك الأكاديمي ونجهز القبول والتأشيرة من مكتبنا في مدريد."
                : "We prepare your admission and student visa file from Madrid."
            }
            ctaLabel={isRTL ? "احجز استشارة" : "Book consultation"}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={isRTL ? "واتساب" : "WhatsApp"}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 5. POST-GRADUATION WORK TRANSITION ═══ */}
        <div id="transition" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  التحويل لإقامة عمل بعد التخرج (<bdi dir="ltr">Modificación</bdi>)
                </>
              ) : (
                "Direct Post-Graduation Work Permit (Modificación)"
              )
            }
            subtitle={
              isRTL
                ? "تعتبر إسبانيا حالياً واحدة من أكثر الوجهات الأوروبية تشجيعاً لاستبقاء الكفاءات الدولية وخريجي الجامعات، حيث تم تيسير آليات التحويل القانوني إلى إقامة عمل نظامية."
                : "Spain has emerged as one of the most accessible European nations for international graduates wishing to transition into the professional workforce."
            }
            isRTL={isRTL}
          />

          <div className="p-6 sm:p-8 bg-[#EEF4F8] rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-2.5">
                <span className="text-xs font-bold text-[#F15F22] block">
                  {isRTL ? "ميزة التعديل القانوني الفوري" : "Instant Modification Benefit"}
                </span>
                <h3 className={`text-xl sm:text-[22px] font-bold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL
                    ? "إلغاء شرط الانتظار ٣ سنوات للتعديل"
                    : "No 3-Year Wait for Employment Permit"}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                  {isRTL
                    ? "بمجرد إتمام برنامجك الدراسي بنجاح، يمكنك التقديم على إقامة عمل نظامية لمدة سنتين قابلة للتجديد بموجب عقد عمل، أو تأسيس مشروعك الخاص، واحتساب الفترات لاحقاً ضمن متطلبات الجنسية الإسبانية والإقامة الدائمة."
                    : "Upon graduation, modify directly into a 2-year renewable work residency based on an employment offer or self-employed business plan, directly counting towards Spanish permanent residency."}
                </p>
              </div>

              <div className="md:col-span-4 bg-white rounded-lg p-5 text-center space-y-1">
                <div className={`text-2xl sm:text-[28px] font-extrabold text-[#032C48] leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {isRTL ? "تحويل مباشر" : "Direct"}
                </div>
                <div className="text-xs font-semibold text-[#64748B]">
                  {isRTL ? "إلى تصريح إقامة وعمل كامل" : "To Full Work Residency"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ 6. RELATED GUIDES ═══ */}
        <div id="guides" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <EditorialHeading
              title={
                isRTL
                  ? "أدلة وإرشادات الدراسة والعمل في إسبانيا"
                  : "Practical Study & Work Guides in Spain"
              }
              isRTL={isRTL}
            />
            <Link
              to={`/${currentLang}/articles/`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors shrink-0"
            >
              <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <GuidesShelf isRTL={isRTL} currentLang={currentLang} guides={guides} />
        </div>

        {/* ═══ 7. FAQ ═══ */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "الأسئلة الشائعة حول إقامة وتأشيرة الطالب"
                : "Frequently Asked Questions"
            }
            isRTL={isRTL}
          />

          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(EstudiosEspana);
