import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Briefcase,
  ShieldCheck,
  Globe,
  Users,
  Award,
  Clock,
  ArrowUpRight,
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
import { getWhatsAppUrl } from "@/config/constants";

function ArraigoSociolaboral() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("arraigoSociolaboral", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=arraigo-sociolaboral`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة والأرقام" : "Overview & terms" },
      { id: "eligibility", label: isRTL ? "شروط الأهلية" : "Eligibility" },
      { id: "checklist", label: isRTL ? "خطوات التقديم" : "Application steps" },
      { id: "comparison", label: isRTL ? "مقارنة الأنواع" : "Compare pathways" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "١ سنة" : "1 Year" },
      { value: isRTL ? "عقد عمل" : "Job Contract" },
      { value: isRTL ? "سنتان إقامة" : "Two Years" },
      { value: isRTL ? "داخل إسبانيا" : "Inside Spain" },
    ],
    [isRTL]
  );

  // Benefits (open-canvas hairline list)
  const benefits = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "تسوية نظامية كاملة" : "Complete Legal Regularization",
        desc: isRTL ? (
          <>
            الانتقال القانوني من الوضع غير النظامي إلى حائز رسمي لبطاقة إقامة بيومترية (
            <bdi dir="ltr">TIE</bdi>) ورقم <bdi dir="ltr">NIE</bdi>.
          </>
        ) : (
          "Full transition to official legal status with biometric TIE residency card and NIE number."
        ),
      },
      {
        icon: Briefcase,
        title: isRTL ? "تصريح عمل كامل ومباشر" : "Direct Full Work Permit",
        desc: isRTL
          ? "حق العمل القانوني لحساب الغير في أي قطاع وظيفي، مع التسجيل الفوري بنظام الضمان الاجتماعي الإسباني."
          : "Full legal right to work as an employee with immediate Spanish Social Security registration.",
      },
      {
        icon: Clock,
        title: isRTL ? "معالجة مباشرة داخل إسبانيا" : "Direct In-Country Processing",
        desc: isRTL ? (
          <>
            يتم تقديم وفحص الملف بالكامل عبر مكاتب الهجرة (
            <bdi dir="ltr">Oficina de Extranjería</bdi>) دون الحاجة للعودة لبلدك.
          </>
        ) : (
          "Filing and adjudication executed directly with Spanish immigration without leaving the country."
        ),
      },
      {
        icon: Users,
        title: isRTL ? "حقوق الاندماج ولم الشمل" : "Family Integration & Rights",
        desc: isRTL
          ? "الاستفادة الكاملة من الرعاية الصحية العامة، وحق استقدام أفراد الأسرة عند استيفاء شروط التجديد."
          : "Full access to public healthcare and future family reunification rights upon residency renewal.",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية السفر عبر الشنغن" : "Schengen Visa-Free Travel",
        desc: isRTL ? (
          <>
            بمجرد استلام بطاقة <bdi dir="ltr">TIE</bdi>، يمكنك السفر بحرية تامة والتنقل عبر{" "}
            <span className="tabular-nums">29</span> دولة في منطقة الشنغن الأوروبية.
          </>
        ) : (
          "Enjoy unrestrained European mobility across 29 Schengen member states with your valid TIE."
        ),
      },
      {
        icon: Award,
        title: isRTL ? "طريق الإقامة الدائمة والجنسية" : "Path to Permanent Residency",
        desc: isRTL ? (
          <>
            تُحتسب مدة الإقامة بالكامل ضمن فترة السنوات الـ <span className="tabular-nums">5</span>{" "}
            اللازمة للحصول على الإقامة الدائمة الإسبانية.
          </>
        ) : (
          "Residency duration counts fully toward the 5-year requirement for Spanish Permanent Residency."
        ),
      },
    ],
    [isRTL]
  );

  // Snapshot Ledger Items (preserving all quickFacts t() keys)
  const snapshotItems = useMemo(
    () => [
      {
        label: t("arraigoSociolaboralPage.quickFacts.validity", "صلاحية الإقامة الممنوحة"),
        value: t("arraigoSociolaboralPage.quickFacts.validityValue", "سنة واحدة أولية"),
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.renewal", "شروط التجديد"),
        value: t(
          "arraigoSociolaboralPage.quickFacts.renewalValue",
          "التجديد لإقامة عمل لمدة سنتين ثم سنتين حتى الإقامة الدائمة"
        ),
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.presence", "مدة البقاء المطلوبة بإسبانيا"),
        value: t(
          "arraigoSociolaboralPage.quickFacts.presenceValue",
          "سنتان متواصلتان على الأقل قبل تقديم الطلب"
        ),
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.work", "عقد العمل المشترط"),
        value: t(
          "arraigoSociolaboralPage.quickFacts.workValue",
          "عقد عمل رسمي بحد أدنى ٣٠ ساعة أسبوعياً براتب يطابق الحد الأدنى للأجور"
        ),
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t(
          "arraigoSociolaboralPage.quickFacts.processingValue",
          "من شهرين إلى ٤ أشهر حسب مقاطعة الهجرة"
        ),
      },
      {
        label: t("arraigoSociolaboralPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t(
          "arraigoSociolaboralPage.quickFacts.locationValue",
          "إلكترونياً أو بمكتب الهجرة الإسباني في مقاطعتك"
        ),
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t("arraigoSociolaboralPage.steps.step1.title", "إثبات الإقامة المستمرة (Padrón)"),
        desc: t(
          "arraigoSociolaboralPage.steps.step1.desc",
          "جمع شهادات السكنى (Certificado de Empadronamiento Histórico) وسجلات التعامل الطبي أو المالي لإثبات سنتين في إسبانيا."
        ),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step2.title", "تأمين عقد العمل الرسمي"),
        desc: t(
          "arraigoSociolaboralPage.steps.step2.desc",
          "الحصول على عقد عمل رسمي موثق من شركة إسبانية مؤهلة وقادرة مالياً، بحد أدنى ٣٠ ساعة أسبوعياً."
        ),
      },
      {
        title: t(
          "arraigoSociolaboralPage.steps.step3.title",
          "تقرير الاندماج الاجتماعي (Informe de Inserción)"
        ),
        desc: t(
          "arraigoSociolaboralPage.steps.step3.desc",
          "إجراء المقابلة الرسمية لدى بلدية إقامتك واستخراج تقرير الاندماج (أو إثبات الروابط العائلية مع مقيمين نظاميين)."
        ),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step4.title", "السجل الجنائي الموثق والمترجم"),
        desc: t(
          "arraigoSociolaboralPage.steps.step4.desc",
          "استخراج شهادة حسن السيرة والسلوك من بلد المنشأ وتصديقها بالأبوستيل والترجمة المحلفة الرسمية."
        ),
      },
      {
        title: t(
          "arraigoSociolaboralPage.steps.step5.title",
          "إيداع الطلب عبر البوابة الرقمية (Mercurio)"
        ),
        desc: t(
          "arraigoSociolaboralPage.steps.step5.desc",
          "رفع الملف القانوني رقمياً عبر منصة مكتب الهجرة المركزي ومتابعة دراسة الملف خطوة بخطوة."
        ),
      },
      {
        title: t("arraigoSociolaboralPage.steps.step6.title", "البصمات واستلام بطاقة TIE"),
        desc: t(
          "arraigoSociolaboralPage.steps.step6.desc",
          "بعد صدور الموافقة (Resolución Favorable)، حجز موعد الشرطة لأخذ البصمات وطباعة بطاقة الإقامة والعمل."
        ),
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t(
          "arraigoSociolaboralPage.faq.q1.q",
          "كم سنة يجب أن أكون قد قضيتها في إسبانيا للتقديم؟"
        ),
        a: t(
          "arraigoSociolaboralPage.faq.q1.a",
          "يُشترط قضاء سنتين متواصلتين على الأقل في إسبانيا مع عدم مغادرة الدولة لأكثر من ٩٠ يوماً خلال هذه المدة."
        ),
      },
      {
        q: t(
          "arraigoSociolaboralPage.faq.q2.q",
          "ما هي شروط عقد العمل المطلوب من صاحب العمل؟"
        ),
        a: t(
          "arraigoSociolaboralPage.faq.q2.a",
          "يجب أن يكون العقد لسنة كاملة على الأقل، بحد أدنى ٣٠ ساعة أسبوعياً، وأن تكون الشركة خالية من ديون الضرائب والضمان الاجتماعي ولديها ملاءة مالية مثبتة."
        ),
      },
      {
        q: t(
          "arraigoSociolaboralPage.faq.q3.q",
          "هل تقرير الاندماج الاجتماعي (Informe de Inserción) إلزامي للجميع؟"
        ),
        a: t(
          "arraigoSociolaboralPage.faq.q3.a",
          "يكون التقرير مطلوباً من بلدية إقامتك، إلا إذا كان لديك أفراد عائلة مباشرون (أب، أم، زوج/ة، أبناء) يحملون إقامة قانونية نظامية في إسبانيا، فيُعفى المتقدم من التقرير."
        ),
      },
      {
        q: t(
          "arraigoSociolaboralPage.faq.q4.q",
          "ماذا أفعل بعد الحصول على الموافقة واستلام بطاقة الإقامة؟"
        ),
        a: t(
          "arraigoSociolaboralPage.faq.q4.a",
          "يجب على صاحب العمل تسجيلك فوراً في الضمان الاجتماعي (Alta en Seguridad Social) خلال شهر من الموافقة لتفعيل الإقامة واستخراج بطاقة TIE."
        ),
      },
    ],
    [t]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL ? "إقامة العمل (Arraigo Sociolaboral)" : "Arraigo Sociolaboral Residency Spain",
        serviceType: "Immigration Regularization Services",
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
          ? "خدمات واستشارات تسوية الوضع القانوني في إسبانيا عبر الإقامة الاجتماعية العمالية (Arraigo Sociolaboral)."
          : "Legal services to regularize residence status in Spain through Arraigo Sociolaboral.",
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
      ctaTitle: t("arraigoSociolaboralPage.sidebar.cta.title", "هل تريد تسوية وضعك القانوني؟"),
      ctaDesc: t(
        "arraigoSociolaboralPage.sidebar.cta.desc",
        "راجع إثباتات إقامتك وسنوات وجودك في إسبانيا وعقد عملك مع خبرائنا ومستشارينا المتخصصين قبل تقديم الطلب لمكتب الهجرة."
      ),
      ctaLabel: t("arraigoSociolaboralPage.sidebar.cta.button", "احجز إستشارتك المجانية"),
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: t("arraigoSociolaboralPage.sidebar.cta.whatsapp", "تواصل عبر واتساب"),
      timeframeLabel: isRTL ? "3–6 أشهر" : "3–6 months",
    }),
    [t, contactUrl, whatsappUrl, isRTL]
  );

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.arraigoSociolaboral.title"
        descriptionKey="seo.arraigoSociolaboral.description"
        image="/images/services/card-arraigo-sociolaboral.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "تسوية الوضع بالعمل" : "Arraigo Sociolaboral"}
        title={isRTL ? "تسوية الوضع بالعمل في إسبانيا" : "Arraigo Sociolaboral Residency"}
        subtitle={
          isRTL
            ? "تصريح إقامة وعمل عبر عقد رسمي بعد عامين من الإقامة الفعلية في إسبانيا."
            : "Regularize your stay in Spain with an employment contract after two years in the country."
        }
        imageSrc="/images/services/hero-arraigo-sociolaboral.webp"
        imageAlt={isRTL ? "تسوية الوضع بالعمل في إسبانيا" : "Spain Arraigo Sociolaboral"}
        objectPosition="62% 52%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ═══ 1. OVERVIEW: Intro + Snapshot Ledger + Open Benefits + Calm Notice ═══ */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  ما هي إقامة الجذور بالعمل (<bdi dir="ltr">Arraigo Sociolaboral</bdi>)؟
                </>
              ) : (
                "What is Arraigo Sociolaboral in Spain?"
              )
            }
            isRTL={isRTL}
          />

          <div
            className="max-w-[66ch] text-base sm:text-[17px] text-[#334155] leading-[1.8] space-y-4"
            style={{ textWrap: "pretty" }}
          >
            <p>
              {t(
                "arraigoSociolaboralPage.whatIs.intro1",
                "تُعد إقامة الجذور بالعمل (Arraigo Sociolaboral / Social con Contrato) أحد أهم وأقوى مسارات تسوية الأوضاع القانونية في قانون الهجرة الإسباني، حيث تتيح للمقيمين داخل إسبانيا الحصول على إقامة وعمل نظامية بموجب عقد عمل معتمد وإثبات الإقامة المستمرة."
              )}
            </p>
            <p>
              {t(
                "arraigoSociolaboralPage.whatIs.intro2",
                "يتميز هذا المسار بأنه يُعالج ويُبت فيه محلياً داخل إسبانيا دون اشتراط السفر أو مراجعة القنصليات بالخارج، مما يجعله الحل المثالي لآلاف المهاجرين الذين بنوا حياة واستقراراً فعلياً في إسبانيا."
              )}
            </p>
          </div>

          <div id="facts" className="scroll-mt-28">
            <SnapshotLedger items={snapshotItems} />
          </div>

          <div id="benefits" className="scroll-mt-28">
            <OpenBenefitsList items={benefits} />
          </div>

          <CalmNotice
            title={t(
              "arraigoSociolaboralPage.alert.title",
              "تنبيه قانوني: تحديثات متطلبات عقود العمل"
            )}
            text={t(
              "arraigoSociolaboralPage.alert.text",
              "بموجب التحديثات التنظيمية لقانون الهجرة الإسباني، تم تخفيض ساعات عقد العمل المشترط إلى ٣٠ ساعة أسبوعياً مع ضمان راتب يعادل الحد الأدنى الإسباني (SMI). كما يُشترط خلو السجل الجنائي من أي سوابق في إسبانيا أو بلد المنشأ."
            )}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 2. ELIGIBILITY REQUIREMENTS ═══ */}
        <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "شروط الأهلية القانونية (الإقامة، عقد العمل، والسجل الجنائي)"
                : "Legal Eligibility Requirements"
            }
            subtitle={t(
              "arraigoSociolaboralPage.eligibility.intro",
              "لضمان قبول طلب تسوية الوضع لدى مكتب الهجرة المختص (Extranjería)، يتعين استيفاء ثلاثة أركان قانونية رئيسية متزامنة:"
            )}
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            {/* Pillar 1: Residence */}
            <div className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3
                  className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {t(
                    "arraigoSociolaboralPage.eligibility.residence.title",
                    "١. الإقامة المستمرة (سنتان)"
                  )}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.residence.proof",
                    "إثبات السكنى التاريخي (Empadronamiento) أو فواتير وتحويلات بنكية رسمية."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.residence.continuity",
                    "ألا تتجاوز مدة الغياب عن إسبانيا ٩٠ يوماً طوال فترة السنتين."
                  )}
                </CheckBullet>
              </div>
            </div>

            {/* Pillar 2: Employment Contract */}
            <div className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3
                  className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {t("arraigoSociolaboralPage.eligibility.contract.title", "٢. عقد العمل المعتمد")}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.contract.legal",
                    "عقد عمل رسمي بحد أدنى ٣٠ ساعة أسبوعياً براتب يضمن الحد الأدنى (SMI)."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.contract.requirements",
                    "إثبات ملاءة صاحب العمل المالية والضريبية وعدم وجود ديون للضمان الاجتماعي."
                  )}
                </CheckBullet>
              </div>
            </div>

            {/* Pillar 3: Clean Record */}
            <div className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3
                  className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {t(
                    "arraigoSociolaboralPage.eligibility.criminal.title",
                    "٣. السجل الجنائي النظيف"
                  )}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.criminal.clean",
                    "شهادة خلو سوابق مصدقة ومترجمة للأعوام الـ ٥ السابقة."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSociolaboralPage.eligibility.criminal.noDeportation",
                    "عدم وجود أوامر منع دخول أو طرد قضائي من أراضي إسبانيا أو دول الشنغن."
                  )}
                </CheckBullet>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ 3. APPLICATION ROADMAP + MOBILE CTA ═══ */}
        <div id="checklist" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t(
              "arraigoSociolaboralPage.steps.title",
              "مراحل وخطوات الحصول على الإقامة"
            )}
            isRTL={isRTL}
          />
          <DossierStepsList steps={steps} isRTL={isRTL} />

          <ServiceMobileCta
            title={t(
              "arraigoSociolaboralPage.sidebar.cta.title",
              "هل تريد تسوية وضعك القانوني؟"
            )}
            desc={t(
              "arraigoSociolaboralPage.sidebar.cta.desc",
              "راجع إثباتات إقامتك وسنوات وجودك في إسبانيا وعقد عملك مع خبرائنا ومستشارينا المتخصصين قبل تقديم الطلب لمكتب الهجرة."
            )}
            ctaLabel={t(
              "arraigoSociolaboralPage.sidebar.cta.button",
              "احجز إستشارتك المجانية"
            )}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={t(
              "arraigoSociolaboralPage.sidebar.cta.whatsapp",
              "تواصل عبر واتساب"
            )}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 4. COMPARISON OF ARRAIGO PATHWAYS ═══ */}
        <div id="comparison" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  مقارنة بين أنواع تصاريح الجذور (<bdi dir="ltr">Arraigo</bdi>) في إسبانيا
                </>
              ) : (
                "Comparison of Arraigo Pathways"
              )
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* Featured Current Pathway — Soft Mist, borderless */}
            <div className="p-6 bg-[#EEF4F8] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <span className="inline-block text-xs font-bold text-[#C2410C] bg-[#FCEEE7] border border-orange-200/80 px-2.5 py-1 rounded-lg">
                  {isRTL ? "المسار الحالي الأكثر طلباً" : "Most Popular"}
                </span>
                <h3
                  className={`text-base sm:text-lg font-extrabold text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  <bdi dir="ltr">Arraigo Sociolaboral</bdi>
                </h3>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {isRTL ? (
                    <>
                      سنتان إقامة مستمرة + عقد عمل رسمي موثق{" "}
                      <span className="tabular-nums">30</span> ساعة أسبوعياً. يمنح إقامة وعمل فورية.
                    </>
                  ) : (
                    "2 years stay + 30h/week valid employment contract. Instant work and residence authorization."
                  )}
                </p>
              </div>
              <div className="pt-4 border-t border-[#CBD5E1]/70">
                <Link
                  to={contactUrl}
                  className="text-xs font-bold text-[#C2410C] hover:text-[#032C48] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{isRTL ? "ابدأ الآن" : "Get started"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Secondary Pathway — Soft Neutral, borderless */}
            <div className="p-6 bg-[#F8FAFC] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <span className="inline-block text-xs font-bold text-[#64748B] bg-[#F1F5F9] px-2.5 py-1 rounded-lg">
                  {isRTL ? "مسار التكوين المهني" : "Training Pathway"}
                </span>
                <h3
                  className={`text-base sm:text-lg font-extrabold text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  <bdi dir="ltr">Arraigo Socioformativo</bdi>
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {isRTL
                    ? "سنتان إقامة + تسجيل في دورة تدريب مهني معتمدة. يمنح إقامة دراسية تتحول لعمل بعد التخرج."
                    : "2 years stay + official vocational course enrollment. Study permit converting to work on completion."}
                </p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                {isRTL ? "مسار دراسي وتكويني" : "Study & training route"}
              </div>
            </div>

            {/* Third Pathway — Soft Neutral, borderless */}
            <div className="p-6 bg-[#F8FAFC] rounded-lg flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <span className="inline-block text-xs font-bold text-[#64748B] bg-[#F1F5F9] px-2.5 py-1 rounded-lg">
                  {isRTL ? "مسار الروابط العائلية" : "Family Pathway"}
                </span>
                <h3
                  className={`text-base sm:text-lg font-extrabold text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  <bdi dir="ltr">Arraigo Familiar</bdi>
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {isRTL ? (
                    <>
                      مخصص لآباء أو أزواج أو أبناء مواطنين إسبان أو أوروبيين. صلاحية{" "}
                      <span className="tabular-nums">5</span> سنوات مع حق عمل فوري.
                    </>
                  ) : (
                    "For parents, spouses, or children of Spanish or EU citizens. 5-year residency with immediate work rights."
                  )}
                </p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                {isRTL ? "روابط أسرية مباشرة" : "Direct family ties"}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ 5. FAQ ═══ */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t(
              "arraigoSociolaboralPage.faq.title",
              "الأسئلة الشائعة حول Arraigo Sociolaboral"
            )}
            isRTL={isRTL}
          />
          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(ArraigoSociolaboral);
