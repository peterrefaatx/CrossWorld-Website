import React, { memo, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Globe,
  Award,
  Clock,
  BookOpen,
  Check,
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

function ArraigoSocioformativo() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("arraigoSocioformativo", isRTL);
  const contactUrl = `/${currentLang}/contact/?service=arraigo-socioformativo`;

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة والأرقام" : "Overview & terms" },
      { id: "eligibility", label: isRTL ? "شروط القبول" : "Eligibility" },
      { id: "checklist", label: isRTL ? "خطوات التقديم" : "Application steps" },
      { id: "notes", label: isRTL ? "ملاحظات هامة" : "Key rules" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
    ],
    [isRTL]
  );

  // 4 Key Stats
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "١ سنة" : "1 Year" },
      { value: isRTL ? "تكوين مهني" : "Vocational FP" },
      { value: isRTL ? "سنتان إقامة" : "Two Years" },
      { value: isRTL ? "٣٠ ساعة" : "30h Weekly" },
    ],
    [isRTL]
  );

  // Benefits (open-canvas hairline list)
  const benefits = useMemo(
    () => [
      {
        icon: GraduationCap,
        title: isRTL ? "تسوية نظامية عبر التعليم" : "Educational Regularization",
        desc: isRTL
          ? "الحصول على تصريح إقامة قانوني في إسبانيا دون الحاجة لعقد عمل فوري مسبق عند التقديم الأول."
          : "Obtain official legal residence in Spain without needing an immediate employment contract upfront.",
      },
      {
        icon: Briefcase,
        title: isRTL ? "حق العمل 30 ساعة أسبوعياً" : "30h/Week Legal Work Rights",
        desc: isRTL ? (
          <>
            يمنحك التحديث القانوني الجديد تصريح عمل فوري متزامن حتى{" "}
            <span className="tabular-nums">30</span> ساعة أسبوعياً بما لا يتعارض مع التدريب.
          </>
        ) : (
          "Work legally up to 30 hours per week throughout your training under recent immigration reforms."
        ),
      },
      {
        icon: Award,
        title: isRTL ? "تحويل فوري لإقامة عمل" : "Direct Transition to Work Permit",
        desc: isRTL
          ? "بمجرد إتمام الدورة بنجاح والحصول على عرض عمل، تتحول الإقامة إلى إقامة وعمل لسنتين كاملتين."
          : "Convert your residency directly to a 2-year work permit after finishing the course with an offer.",
      },
      {
        icon: BookOpen,
        title: isRTL ? "اكتساب مهنة مطلوبة بالسوق" : "High-Demand Vocational Skills",
        desc: isRTL ? (
          <>
            شهادات كفاءة مهنية (<bdi dir="ltr">Certificados de Profesionalidad</bdi>) تعزز حظوظك في
            سوق العمل الإسباني والأوروبي.
          </>
        ) : (
          "Gain official state-accredited qualifications matching high-demand occupations in Spain."
        ),
      },
      {
        icon: Globe,
        title: isRTL ? "حرية الحركة بالشنغن" : "Schengen Visa-Free Mobility",
        desc: isRTL ? (
          <>
            تمنحك بطاقة <bdi dir="ltr">TIE</bdi> حرية السفر والتنقل عبر{" "}
            <span className="tabular-nums">29</span> دولة في منطقة الشنغن الأوروبية دون قيود تأشيرة.
          </>
        ) : (
          "Travel freely across 29 European Schengen member states with your official biometric TIE card."
        ),
      },
      {
        icon: ShieldCheck,
        title: isRTL ? "طريق الإقامة الدائمة (5 سنوات)" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحتسب فترات الإقامة والتكوين ضمن المسار التراكمي المؤهل للحصول على الإقامة الدائمة في إسبانيا."
          : "All residency time accumulates toward the 5-year requirement for Spanish permanent residence.",
      },
    ],
    [isRTL]
  );

  // Snapshot Ledger Items (preserving all quickFacts t() keys)
  const snapshotItems = useMemo(
    () => [
      {
        label: t("arraigoSocioformativoPage.quickFacts.validity", "صلاحية الإقامة المبدئية"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.validityValue",
          "١٢ شهراً (قابلة للتمديد لسنة إضافية لاستكمال الدورة)"
        ),
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.renewal", "التحويل بعد التخرج"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.renewalValue",
          "التحويل التلقائي لتصريح إقامة وعمل لسنتين كاملتين"
        ),
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.presence", "مدة البقاء المطلوبة بإسبانيا"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.presenceValue",
          "سنتان متواصلتان على الأقل قبل تقديم الطلب"
        ),
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.work", "تصريح العمل الممنوح"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.workValue",
          "مسموح بالعمل حتى ٣٠ ساعة أسبوعياً مع التسجيل بالضمان الاجتماعي"
        ),
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.processing", "مدة دراسة الملف"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.processingValue",
          "من شهرين إلى ٣ أشهر عبر منصة Mercurio الإلكترونية"
        ),
      },
      {
        label: t("arraigoSocioformativoPage.quickFacts.location", "مكان تقديم الطلب"),
        value: t(
          "arraigoSocioformativoPage.quickFacts.locationValue",
          "من داخل إسبانيا حصراً لدى مكتب الهجرة بمقاطعتك"
        ),
      },
    ],
    [t]
  );

  // Steps
  const steps = useMemo(
    () => [
      {
        title: t(
          "arraigoSocioformativoPage.steps.step1.title",
          "إثبات الإقامة لسنتين (Empadronamiento)"
        ),
        desc: t(
          "arraigoSocioformativoPage.steps.step1.desc",
          "جمع شهادات السكنى التاريخية والوثائق التي تثبت تواجدك المستمر في إسبانيا لمدة لا تقل عن سنتين."
        ),
      },
      {
        title: t(
          "arraigoSocioformativoPage.steps.step2.title",
          "اختيار التكوين المهني والالتزام بالدراسة"
        ),
        desc: t(
          "arraigoSocioformativoPage.steps.step2.desc",
          "توقيع التزام رسمي بالالتحاق بدورة تدريب مهني معتمدة من وزارة التعليم أو خدمات التشغيل العامة (SEPE)."
        ),
      },
      {
        title: t("arraigoSocioformativoPage.steps.step3.title", "استخراج السجل الجنائي النظيف"),
        desc: t(
          "arraigoSocioformativoPage.steps.step3.desc",
          "شهادة حسن السيرة والسلوك مصدقة ومترجمة محلفة للخلو من السوابق الجنائية لآخر ٥ سنوات."
        ),
      },
      {
        title: t(
          "arraigoSocioformativoPage.steps.step4.title",
          "إيداع الطلب والحصول على الموافقة"
        ),
        desc: t(
          "arraigoSocioformativoPage.steps.step4.desc",
          "رفع الملف لمكتب الهجرة؛ وبعد الموافقة، لديك مهلة ٣ أشهر للتسجيل الفعلي وبدء الدراسة."
        ),
      },
      {
        title: t(
          "arraigoSocioformativoPage.steps.step5.title",
          "التخرج والتحويل لتصريح عمل كامل"
        ),
        desc: t(
          "arraigoSocioformativoPage.steps.step5.desc",
          "بمجرد نيل شهادة إتمام التكوين وتقديم عقد عمل، يتم إصدار تصريح إقامة وعمل لسنتين."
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
          "arraigoSocioformativoPage.faq.q1.q",
          "ما هي أنواع الدورات المهنية المقبولة في Arraigo Socioformativo؟"
        ),
        a: t(
          "arraigoSocioformativoPage.faq.q1.a",
          "يُشترط أن تكون دورات معتمدة رسمياً: شهادات الكفاءة المهنية (Certificados de Profesionalidad)، تدريب مهني نظامي (FP Grado Medio/Superior)، أو دورات معتمدة من وزارة العمل وSEPE."
        ),
      },
      {
        q: t(
          "arraigoSocioformativoPage.faq.q2.q",
          "هل يُسمح لي بالعمل أثناء فترة دراسة الدورة التدريبية؟"
        ),
        a: t(
          "arraigoSocioformativoPage.faq.q2.a",
          "نعم، بموجب التعديل الجديد، يحق للمقيم بموجب Arraigo Socioformativo العمل قانونياً حتى ٣٠ ساعة أسبوعياً، شريطة التوافق بين ساعات العمل وجدول المحاضرات."
        ),
      },
      {
        q: t(
          "arraigoSocioformativoPage.faq.q3.q",
          "ماذا يحدث إذا رسبت أو لم أستطع إتمام الدورة خلال سنة؟"
        ),
        a: t(
          "arraigoSocioformativoPage.faq.q3.a",
          "يمنحك القانون حق تمديد الإقامة لسنة إضافية (١٢ شهراً أخرى) إذا أثبتت استمرار دراستك أو الحاجة لفترة إضافية لإتمام الساعات التدريبية المقررة."
        ),
      },
    ],
    [t]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL
          ? "إقامة التدريب (Arraigo Socioformativo)"
          : "Arraigo Socioformativo Residency Spain",
        serviceType: "Vocational Training & Residency Services",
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
          ? "دليل وخدمات تسوية الوضع القانوني في إسبانيا عبر التأهيل والتدريب المهني (Arraigo Socioformativo)."
          : "Legal and consulting services for residency regularization in Spain through certified vocational training.",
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
      ctaTitle: t("arraigoSocioformativoPage.sidebar.cta.title", "هل ترغب في تسوية وضعك بالدراسة؟"),
      ctaDesc: t(
        "arraigoSocioformativoPage.sidebar.cta.desc",
        "نساعدك في اختيار الدورات المهنية المعتمدة رسمياً لدى مكاتب الهجرة وتجهيز ملفك لضمان القبول المباشر."
      ),
      ctaLabel: t("arraigoSocioformativoPage.sidebar.cta.button", "احجز إستشارتك المجانية"),
      ctaTo: contactUrl,
      whatsappUrl,
      whatsappLabel: t("arraigoSocioformativoPage.sidebar.cta.whatsapp", "تواصل عبر واتساب"),
      timeframeLabel: isRTL ? "3–6 أشهر" : "3–6 months",
    }),
    [t, contactUrl, whatsappUrl, isRTL]
  );

  const legalNotes = useMemo(
    () => [
      {
        title: isRTL ? "الغياب خارج إسبانيا" : "Absence Limit",
        desc: t(
          "arraigoSocioformativoPage.notes.outside",
          "يجب ألا تتجاوز فترات الغياب عن إسبانيا ٩٠ يوماً خلال السنتين السابقتين لطلبك."
        ),
      },
      {
        title: isRTL ? "جدية الحضور والتخرج" : "Attendance Proof",
        desc: t(
          "arraigoSocioformativoPage.notes.training",
          "يشترط إثبات الحضور والاجتياز الأكاديمي للدورة للحصول على الموافقة للتحويل إلى عمل."
        ),
      },
      {
        title: isRTL ? "ساعات العمل والتوافق" : "30h Compatibility",
        desc: t(
          "arraigoSocioformativoPage.notes.workLimit",
          "العمل مسموح به حتى ٣٠ ساعة أسبوعياً بشرط ألا يتعارض مطلقاً مع ساعات المحاضرات المقررة."
        ),
      },
    ],
    [isRTL, t]
  );

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={`bg-[#F8FAFB] text-[#032C48] min-h-screen ${
        isRTL ? "font-cairo" : "font-heading"
      }`}
    >
      <SEO
        titleKey="seo.arraigoSocioformativo.title"
        descriptionKey="seo.arraigoSocioformativo.description"
        image="/images/services/card-arraigo-socioformativo.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "تسوية الوضع بالتكوين المهني" : "Arraigo Socioformativo"}
        title={isRTL ? "تسوية الوضع بالتكوين المهني" : "Arraigo Socioformativo Residency"}
        subtitle={
          isRTL
            ? "الحصول على الإقامة عبر الالتحاق بتكوين مهني معتمد مع حق العمل الجزئي."
            : "Gain Spanish residency through accredited vocational training with part-time work rights."
        }
        imageSrc="/images/services/hero-arraigo-socioformativo.webp"
        imageAlt={isRTL ? "تسوية الوضع بالتكوين المهني في إسبانيا" : "Spain Arraigo Socioformativo"}
        objectPosition="60% 58%"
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
                  ما هي إقامة الجذور للتكوين المهني (<bdi dir="ltr">Arraigo Socioformativo</bdi>)؟
                </>
              ) : (
                "What is Arraigo Socioformativo in Spain?"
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
                "arraigoSocioformativoPage.whatIs.intro1",
                "أحدث تعديل قانون الهجرة الإسباني ثورة بإطلاق مسار 'Arraigo para la Formación'، والذي يتيح للأشخاص المتواجدين في إسبانيا لمدة سنتين متواصلتين تسوية وضعهم القانوني عبر الالتزام بدراسة برنامج تدريب مهني معتمد يخدم احتياجات سوق العمل الإسباني."
              )}
            </p>
            <p>
              {t(
                "arraigoSocioformativoPage.whatIs.intro2",
                "الميزة الجوهرية لهذا المسار تكمن في عدم الحاجة للبحث عن صاحب عمل أو عقد عمل مبدئي عند التقديم؛ إذ تُمنح الإقامة للدراسة مع تصريح عمل تلقائي حتى ٣٠ ساعة أسبوعياً، وبمجرد التخرج يصبح التحويل لإقامة عمل أمراً سهلاً ومضموناً."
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
              "arraigoSocioformativoPage.alert.title",
              "تنبيه قانوني: حق العمل والمهل الرسمية"
            )}
            text={t(
              "arraigoSocioformativoPage.alert.text",
              "بمجرد صدور الموافقة المبدئية على إقامتك، يمنحك مكتب الهجرة مهلة ٣ أشهر لإثبات التسجيل الرسمي الفعلي وبدء الدورة التدريبية. عدم التسجيل خلال هذه المدة يلغي التصريح الصادر."
            )}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 2. ELIGIBILITY & COURSE REQUIREMENTS ═══ */}
        <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL
                ? "شروط القبول والدورات التكوينية المؤهلة"
                : "Eligibility & Eligible Courses"
            }
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {/* General Requirements */}
            <div className="p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3
                  className={`font-bold text-base text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {t("arraigoSocioformativoPage.eligibility.general.title", "الشروط العامة للمتقدم")}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.general.notEU",
                    "ألا تكون مواطناً في إحدى دول الاتحاد الأوروبي أو المنطقة الاقتصادية الأوروبية."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.general.presence",
                    "إثبات الإقامة المستمرة في إسبانيا لمدة سنتين (دون مغادرة تتجاوز ٩٠ يوماً)."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.general.training",
                    "الالتزام الخطي بالالتحاق بدورة تدريب مهني نظامية تؤهل لشهادة رسمية."
                  )}
                </CheckBullet>
              </div>
            </div>

            {/* Legal and Criminal Requirements */}
            <div className="p-6 bg-[#F8FAFC] rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#F15F22] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3
                  className={`font-bold text-base text-[#032C48] leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {t(
                    "arraigoSocioformativoPage.eligibility.criminal.title",
                    "المتطلبات الجنائية والأمنية"
                  )}
                </h3>
              </div>
              <div className="space-y-3">
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.criminal.clean",
                    "شهادة خلو سوابق جنائية من بلد المنشأ ومن إسبانيا للسنوات الـ ٥ الأخيرة."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.criminal.noBan",
                    "ألا تكون مسجلاً كشخص غير مرغوب فيه أو ممنوعاً من دخول منطقة الشنغن."
                  )}
                </CheckBullet>
                <CheckBullet>
                  {t(
                    "arraigoSocioformativoPage.eligibility.criminal.noDeportation",
                    "ألا تكون خاضعاً لالتزام العودة أو أوامر طرد قضائي نافذة."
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
              "arraigoSocioformativoPage.steps.title",
              "مراحل الحصول على إقامة Arraigo Socioformativo"
            )}
            isRTL={isRTL}
          />
          <DossierStepsList steps={steps} isRTL={isRTL} />

          <ServiceMobileCta
            title={t(
              "arraigoSocioformativoPage.sidebar.cta.title",
              "هل ترغب في تسوية وضعك بالدراسة؟"
            )}
            desc={t(
              "arraigoSocioformativoPage.sidebar.cta.desc",
              "نساعدك في اختيار الدورات المهنية المعتمدة رسمياً لدى مكاتب الهجرة وتجهيز ملفك لضمان القبول المباشر."
            )}
            ctaLabel={t(
              "arraigoSocioformativoPage.sidebar.cta.button",
              "احجز إستشارتك المجانية"
            )}
            ctaTo={contactUrl}
            whatsappUrl={whatsappUrl}
            whatsappLabel={t(
              "arraigoSocioformativoPage.sidebar.cta.whatsapp",
              "تواصل عبر واتساب"
            )}
            isRTL={isRTL}
          />
        </div>

        {/* ═══ 4. STRATEGIC TRANSITION RULES ═══ */}
        <div id="notes" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("arraigoSocioformativoPage.notes.title", "إرشادات وملاحظات قانونية هامة")}
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            {legalNotes.map((note) => (
              <div key={note.title} className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-2.5">
                <h3
                  className={`font-bold text-sm sm:text-[15px] text-[#032C48] flex items-center gap-2 leading-snug ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-[#E9F5F0] text-[#0E6245] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span>{note.title}</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{note.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ 5. FAQ ═══ */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t(
              "arraigoSocioformativoPage.faq.title",
              "الأسئلة الشائعة حول Arraigo Socioformativo"
            )}
            isRTL={isRTL}
          />
          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(ArraigoSocioformativo);
