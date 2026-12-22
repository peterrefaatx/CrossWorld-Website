import React, { memo, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Briefcase,
  Award,
  Globe,
  Clock,
  RotateCcw,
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

function ArraigoSegundaOportunidad() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("arraigoSegunda", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=arraigo-segunda-oportunidad`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة" : "Overview" },
      { id: "facts", label: isRTL ? "معايير سريعة" : "Quick facts" },
      { id: "eligibility", label: isRTL ? "شروط الأهلية" : "Eligibility" },
      { id: "checklist", label: isRTL ? "خطوات التقديم" : "Application steps" },
      { id: "notes", label: isRTL ? "ملاحظات قانونية" : "Legal notes" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "١ سنة" : "1 Year" },
      { value: isRTL ? "إقامة سابقة" : "Prior Permit" },
      { value: isRTL ? "سنتان تواجد" : "Two Years" },
      { value: isRTL ? "تصريح عمل" : "Work Permit" },
    ],
    [isRTL]
  );

  // Pillars / Benefits (open canvas hairline list)
  const pillars = useMemo(
    () => [
      {
        icon: RotateCcw,
        title: isRTL ? "استعادة الوضع القانوني" : "Restoration of Legal Status",
        desc: isRTL
          ? "فرصة قانونية حقيقية لمن فقدوا تصريح إقامتهم الإسبانية السابقة بسبب انقطاع العمل أو عدم التجديد في الموعد."
          : "Official legal path to recover your residence status lost due to employment lapse or expired deadlines.",
      },
      {
        icon: Briefcase,
        title: isRTL ? "تصريح عمل كامل ومباشر" : "Direct Work Authorization",
        desc: isRTL ? (
          <>
            يمنحك تصريح إقامة وعمل كامل يتيح لك ممارسة أي نشاط وظيفي أو فتح عملك الحر (
            <bdi dir="ltr">Autónomo</bdi>).
          </>
        ) : (
          "Grants full authorization to work as an employee or establish your own business as an Autónomo."
        ),
      },
      {
        icon: Award,
        title: isRTL ? "الحفاظ على سنوات التأمين" : "Preserve Historical Contributions",
        desc: isRTL
          ? "استعادة الاندماج بالضمان الاجتماعي الإسباني وحماية حقوق التقاعد والمستحقات المكتسبة سابقاً."
          : "Re-link to the Spanish Social Security system preserving your historical pension contributions.",
      },
      {
        icon: Clock,
        title: isRTL ? "معالجة مباشرة داخل إسبانيا" : "In-Country Direct Processing",
        desc: isRTL
          ? "يُقدَّم الطلب ويدرس بالكامل عبر مكاتب الهجرة في مقاطعتك دون الحاجة لمغادرة إسبانيا أو طلب تأشيرة جديدة."
          : "Filed directly with local immigration authorities in Spain without needing to return to your home country.",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة بالشنغن" : "Schengen Visa-Free Mobility",
        desc: isRTL ? (
          <>
            تمنحك بطاقة <bdi dir="ltr">TIE</bdi> الجديدة حق السفر والتنقل عبر{" "}
            <span className="tabular-nums">٢٩</span> دولة في منطقة الشنغن الأوروبية دون عوائق.
          </>
        ) : (
          "Full freedom to travel and move across all 29 Schengen member states with your biometric card."
        ),
      },
      {
        icon: ShieldCheck,
        title: isRTL ? "استئناف مسار الإقامة الدائمة" : "Resume Permanent Residency Track",
        desc: isRTL ? (
          <>
            تستأنف مسارك القانوني للوصول إلى الإقامة الدائمة (<bdi dir="ltr">Larga Duración</bdi>
            ) وحق التقدم للجنسية الإسبانية.
          </>
        ) : (
          "Resume your trajectory toward 5-year Spanish permanent residency and eventual citizenship."
        ),
      },
    ],
    [isRTL]
  );

  // Quick Facts ledger cells
  const quickFacts = useMemo(
    () => [
      {
        label: t("arraigoSegundaPage.quickFacts.validity", "صلاحية الإقامة الممنوحة"),
        value: t("arraigoSegundaPage.quickFacts.validityValue", "سنة واحدة قابلة للتجديد"),
      },
      {
        label: t("arraigoSegundaPage.quickFacts.renewal", "شروط التجديد"),
        value: t("arraigoSegundaPage.quickFacts.renewalValue", "التجديد لإقامة عمل لمدة سنتين متتاليتين"),
      },
      {
        label: t("arraigoSegundaPage.quickFacts.presence", "مدة الإقامة المستمرة المطلوبة"),
        value: t("arraigoSegundaPage.quickFacts.presenceValue", "سنتان مستمرتان داخل إسبانيا قبل تقديم الطلب"),
      },
      {
        label: t("arraigoSegundaPage.quickFacts.work", "تصريح العمل"),
        value: t("arraigoSegundaPage.quickFacts.workValue", "مصرح بالعمل لحساب الغير أو لحسابك الخاص"),
      },
      {
        label: t("arraigoSegundaPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t("arraigoSegundaPage.quickFacts.processingValue", "من شهرين إلى ٤ أشهر لدى مكتب الهجرة"),
      },
      {
        label: t("arraigoSegundaPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t("arraigoSegundaPage.quickFacts.locationValue", "من داخل إسبانيا حصراً (Oficina de Extranjería)"),
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t("arraigoSegundaPage.steps.step1.title", "إثبات حيازة إقامة قانونية سابقة"),
        desc: t("arraigoSegundaPage.steps.step1.desc", "تقديم بطاقة الإقامة السابقة المنتهية أو شهادة من سجل الأجانب تثبت حصولك على إقامة قانونية سابقة في إسبانيا."),
      },
      {
        title: t("arraigoSegundaPage.steps.step2.title", "إثبات الإقامة المستمرة لسنتين (Padrón)"),
        desc: t("arraigoSegundaPage.steps.step2.desc", "تقديم شهادة السكنى التاريخية مع إثبات عدم مغادرة الأراضي الإسبانية لأكثر من ٩٠ يوماً خلال السنتين الماضيتين."),
      },
      {
        title: t("arraigoSegundaPage.steps.step3.title", "عقد عمل أو مشروع نشاط اقتصادي"),
        desc: t("arraigoSegundaPage.steps.step3.desc", "تأمين عقد عمل رسمي أو خطة عمل لمشروع تجاري مستقل مع إثبات القدرة المالية."),
      },
      {
        title: t("arraigoSegundaPage.steps.step4.title", "شهادة خلو السوابق الجنائية"),
        desc: t("arraigoSegundaPage.steps.step4.desc", "استخراج سجل جنائي نظيف مصدق ومترجم لآخر ٥ سنوات، بالإضافة إلى خلو السجل الجنائي داخل إسبانيا."),
      },
      {
        title: t("arraigoSegundaPage.steps.step5.title", "إيداع الطلب رسمياً ومتابعة الإجراءات"),
        desc: t("arraigoSegundaPage.steps.step5.desc", "رفع الطلب عبر منصة الهجرة الإلكترونية ومتابعة الملف قانونياً حتى صدور قرار الموافقة."),
      },
      {
        title: t("arraigoSegundaPage.steps.step6.title", "البصمات واستلام بطاقة TIE الجديدة"),
        desc: t("arraigoSegundaPage.steps.step6.desc", "حجز موعد البصمات بمركز الشرطة واستلام بطاقة إقامتك البيومترية الجديدة واستئناف وضعك النظامي."),
      },
    ],
    [t]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("arraigoSegundaPage.faq.q1.q", "من هم الأشخاص المؤهلون لـ Arraigo Segunda Oportunidad؟"),
        a: t("arraigoSegundaPage.faq.q1.a", "هو مخصص لأي أجنبي كان يحمل إقامة قانونية نظامية في إسبانيا وفقدها لاحقاً لأي سبب (مثل عدم تجديدها في الموعد أو انقطاع العمل)، بشرط إثبات سنتين إقامة مستمرة وسجل جنائي نظيف."),
      },
      {
        q: t("arraigoSegundaPage.faq.q2.q", "هل يشترط توفر عقد عمل للتقديم على هذا المسار؟"),
        a: t("arraigoSegundaPage.faq.q2.a", "نعم، يشترط إثبات الاندماج في سوق العمل عبر عقد عمل رسمي أو تقديم خطة عمل كعامل حر (Autónomo) أو إثبات وسائل مالية ذاتية كافية."),
      },
      {
        q: t("arraigoSegundaPage.faq.q3.q", "هل تحتسب سنوات إقامتي السابقة ضمن فترة الجنسية؟"),
        a: t("arraigoSegundaPage.faq.q3.a", "تُحتسب فترات الإقامة القانونية السابقة وفق القواعد العامة، وبمجرد استعادة وضعك النظامي تستأنف حساب المدة المؤهلة للإقامة الدائمة (٥ سنوات) والجنسية الإسبانية."),
      },
    ],
    [t]
  );

  const legalNotes = useMemo(
    () => [
      {
        title: isRTL ? "حد الغياب خارج إسبانيا" : "Absence Limits",
        desc: t("arraigoSegundaPage.notes.outside", "يجب ألا تتجاوز فترات غيابك خارج إسبانيا ٩٠ يوماً خلال السنتين السابقتين لطلبك."),
      },
      {
        title: isRTL ? "إثبات الإقامة السابقة" : "Proof of Prior Permit",
        desc: t("arraigoSegundaPage.notes.previous", "تُقبل بطاقات الإقامة السابقة أو قرارات الموافقة الصادرة من مكاتب الهجرة الإسبانية."),
      },
      {
        title: isRTL ? "الحفاظ على المسار الزمني" : "Timeline Continuity",
        desc: t("arraigoSegundaPage.notes.time", "تتيح لك الإجراءات استعادة التاريخ التأميني والاستعداد للإقامة الدائمة بعد استيفاء المدد."),
      },
    ],
    [isRTL, t]
  );

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: t("arraigoSegundaPage.sidebar.cta.title", "هل فقدت إقامتك السابقة في إسبانيا؟"),
      ctaDesc: t(
        "arraigoSegundaPage.sidebar.cta.desc",
        "راجع سجلك وتاريخ إقامتك السابقة مع خبرائنا ومستشارينا المتخصصين لاستعادة وضعك القانوني النظامي بأسرع وقت."
      ),
      ctaLabel: t("arraigoSegundaPage.sidebar.cta.button", "احجز إستشارتك المجانية"),
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: t("arraigoSegundaPage.sidebar.cta.whatsapp", "تواصل عبر واتساب"),
      timeframeLabel: isRTL ? "من داخل إسبانيا" : "In-Spain filing",
    }),
    [t, contactUrl, whatsappUrl, isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL ? "إقامة الفرصة الثانية (Arraigo Segunda Oportunidad)" : "Arraigo Segunda Oportunidad Residency Spain",
        serviceType: "Residency Recovery & Regularization Services",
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
          ? "دليل واستشارات استعادة تصريح الإقامة القانونية في إسبانيا عبر Arraigo Segunda Oportunidad لمن فقدوا إقامتهم السابقة."
          : "Legal consulting to recover residency status in Spain through Arraigo Segunda Oportunidad.",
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
        titleKey="seo.arraigoSegunda.title"
        descriptionKey="seo.arraigoSegunda.description"
        image="/images/services/card-arraigo-segunda.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "استعادة الإقامة" : "Segunda Oportunidad"}
        title={isRTL ? "استعادة الإقامة (الفرصة الثانية)" : "Segunda Oportunidad Residency"}
        subtitle={
          isRTL
            ? "استعادة تصريح الإقامة والعمل لمن تعذر تجديد إقامته السابقة في إسبانيا."
            : "Recover legal residency and work authorization in Spain after losing a previous permit."
        }
        imageSrc="/images/services/hero-arraigo-segunda.webp"
        imageAlt={isRTL ? "استعادة الإقامة الفرصة الثانية في إسبانيا" : "Spain Arraigo Segunda Oportunidad"}
        objectPosition="58% 54%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ─── SECTION: What is Arraigo Segunda Oportunidad? ─── */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  ما هي إقامة استعادة الوضع (<bdi dir="ltr">Arraigo de Segunda Oportunidad</bdi>)؟
                </>
              ) : (
                "What is Arraigo Segunda Oportunidad?"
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
                "arraigoSegundaPage.whatIs.intro1",
                "صُمم هذا الإجراء القانوني خصيصاً للأشخاص الذين كانوا يتمتعون بوضع إقامة قانوني نظامي في إسبانيا سابقاً، لكنهم فقدوه لظروف قاهرة مثل تعثر تجديد الإقامة في الموعد المحدد، فقدان العمل، أو السفر خارج إسبانيا لفترات تجاوزت الحدود المسموحة."
              )}
            </p>
            <p>
              {t(
                "arraigoSegundaPage.whatIs.intro2",
                "يوفر القانون جسراً تشريعياً متقدماً لإعادة تقنين وضعك ومنحك بطاقة إقامة وعمل جديدة دون الحاجة للبدء من الصفر أو التقديم من القنصليات بالخارج، مع الاعتراف بالروابط الوثيقة التي رسختها في المجتمع الإسباني."
              )}
            </p>
          </div>

          <div id="benefits" className="scroll-mt-28">
            <OpenBenefitsList items={pillars} />
          </div>

          <CalmNotice
            id="alert"
            title={t("arraigoSegundaPage.alert.title", "تنبيه قانوني: شروط إثبات الإقامة السابقة")}
            text={t(
              "arraigoSegundaPage.alert.text",
              "يشترط تقديم إثبات رسمي واضح يثبت حصولك على تصريح إقامة قانوني سابق صادر من وزارة الهجرة الإسبانية، مع خلو السجل الجنائي تماماً من أي ملاحقات أو جنح خلال السنوات الـ ٥ السابقة."
            )}
            isRTL={isRTL}
          />
        </div>

        {/* ─── SECTION: Quick Facts & Criteria Ledger ─── */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "المعايير الرسمية لإقامة الفرصة الثانية"
                : "Official Criteria for Arraigo Segunda Oportunidad"
            }
            isRTL={isRTL}
          />
          <SnapshotLedger items={quickFacts} />
        </div>

        {/* ─── SECTION: Eligibility & Requirements ─── */}
        <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "شروط الأهلية والوثائق المطلوبة"
                : "Eligibility & Required Documents"
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* Previous Residency */}
            <div className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white text-[#F15F22] flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {t("arraigoSegundaPage.eligibility.previous.title", "١. الإقامة السابقة والتواجد")}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.previous.had", "إثبات حيازة بطاقة إقامة قانونية إسبانية سابقة منتهية.")}
                </CheckBullet>
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.previous.presence", "سنتان إقامة مستمرة في إسبانيا مثبتة بالسكنى (Empadronamiento).")}
                </CheckBullet>
              </div>
            </div>

            {/* Labor and Social Integration */}
            <div className="p-5 sm:p-6 bg-[#EEF4F8] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white text-[#F15F22] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {t("arraigoSegundaPage.eligibility.integration.title", "٢. الاندماج وعقد العمل")}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.integration.contract", "عقد عمل رسمي أو مشروع تجاري مستقل يثبت الملاءة المالية.")}
                </CheckBullet>
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.integration.ties", "إثبات الروابط الاجتماعية أو الأسرية داخل إسبانيا.")}
                </CheckBullet>
              </div>
            </div>

            {/* Clean Criminal Record */}
            <div className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white text-[#F15F22] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className={`font-bold text-sm sm:text-[15px] text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {t("arraigoSegundaPage.eligibility.criminal.title", "٣. السجل الجنائي النظيف")}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.criminal.clean", "شهادة خلو سوابق جنائية مصدقة ومترجمة لآخر ٥ سنوات.")}
                </CheckBullet>
                <CheckBullet>
                  {t("arraigoSegundaPage.eligibility.criminal.noDeportation", "ألا تكون خاضعاً لأي حظر دخول أو قرارات طرد قضائي.")}
                </CheckBullet>
              </div>
            </div>
          </div>

          <ServiceMobileCta
            title={t("arraigoSegundaPage.sidebar.cta.title", "هل فقدت إقامتك السابقة في إسبانيا؟")}
            desc={t(
              "arraigoSegundaPage.sidebar.cta.desc",
              "راجع سجلك وتاريخ إقامتك السابقة مع خبرائنا ومستشارينا المتخصصين لاستعادة وضعك القانوني النظامي بأسرع وقت."
            )}
            ctaLabel={t("arraigoSegundaPage.sidebar.cta.button", "احجز إستشارتك المجانية")}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={t("arraigoSegundaPage.sidebar.cta.whatsapp", "تواصل عبر واتساب")}
            isRTL={isRTL}
          />
        </div>

        {/* ─── SECTION: 6-Step Application Roadmap ─── */}
        <div id="checklist" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("arraigoSegundaPage.steps.title", "خطوات وإجراءات استعادة الإقامة")}
            isRTL={isRTL}
          />
          <DossierStepsList steps={steps} isRTL={isRTL} />
        </div>

        {/* ─── SECTION: Important Notes ─── */}
        <div id="notes" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("arraigoSegundaPage.notes.title", "إرشادات وملاحظات قانونية هامة")}
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {legalNotes.map((note, idx) => (
              <div
                key={idx}
                className={`p-5 sm:p-6 rounded-lg space-y-2.5 ${
                  idx === 1 ? "bg-[#EEF4F8]" : "bg-[#F8FAFC]"
                }`}
              >
                <CheckBullet title={note.title}>{note.desc}</CheckBullet>
              </div>
            ))}
          </div>
        </div>

        {/* ─── SECTION: Frequently Asked Questions ─── */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("arraigoSegundaPage.faq.title", "الأسئلة الشائعة حول إقامة الفرصة الثانية")}
            isRTL={isRTL}
          />
          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(ArraigoSegundaOportunidad);
