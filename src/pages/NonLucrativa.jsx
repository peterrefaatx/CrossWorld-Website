import React, { memo, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldCheck,
  Globe,
  Users,
  Award,
  ArrowUpRight,
  Wallet,
  Landmark,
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
  IpremCalculator,
} from "../components/services/ServiceDossier";
import { getWhatsAppUrl } from "@/config/constants";

function NonLucrativa() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  const whatsappUrl = getWhatsAppUrl("nonLucrativa", isRTL);

  const tocItems = useMemo(
    () => [
      { id: "what-is", label: isRTL ? "نظرة عامة" : "Overview" },
      { id: "benefits", label: isRTL ? "المزايا والحقوق" : "Key benefits" },
      { id: "facts", label: isRTL ? "معايير 2026" : "2026 facts" },
      { id: "eligibility", label: isRTL ? "الأهلية وحاسبة IPREM" : "IPREM eligibility" },
      { id: "paths", label: isRTL ? "مسار التقديم" : "Filing path" },
      { id: "notes", label: isRTL ? "ملاحظات قانونية" : "Legal notes" },
      { id: "faq", label: isRTL ? "الأسئلة الشائعة" : "FAQ" },
      { id: "guides", label: isRTL ? "الأدلة الكاملة" : "Guides library" },
    ],
    [isRTL]
  );

  const sidebarProps = useMemo(
    () => ({
      ctaTitle: t("nonLucrativa.sidebar.cta.title", "هل ترغب في الاستقرار بإسبانيا؟"),
      ctaDesc: t(
        "nonLucrativa.sidebar.cta.desc",
        "راجع كشوفات حسابك البنكي ومصادر دخلك السلبي مع خبرائنا المعتمدين لضمان قبول ملفك لدى القنصلية."
      ),
      ctaLabel: t("nonLucrativa.sidebar.cta.button", "احجز إستشارتك المجانية"),
      ctaTo: `/${currentLang}/contact/?service=non-lucrativa`,
      whatsappUrl,
      whatsappLabel: t("nonLucrativa.sidebar.cta.whatsapp", "تواصل عبر واتساب"),
      timeframeLabel: isRTL ? "١–٣ أشهر" : "1–3 months",
    }),
    [t, currentLang, whatsappUrl, isRTL]
  );

  // 4 Key Metrics Data
  const keyStats = useMemo(
    () => [
      { value: isRTL ? "١ سنة" : "1 Year" },
      { value: isRTL ? "٢٨٬٨٠٠€ سنوياً" : "€28,800 Yearly" },
      { value: isRTL ? "بدون عمل" : "No Employment" },
      { value: isRTL ? "٢٩ دولة" : "29 Countries" },
    ],
    [isRTL]
  );

  // Target Audience Profiles
  const audienceItems = useMemo(
    () => [
      {
        title: isRTL ? "أصحاب المدخرات البنكية" : "Savings Holders",
        desc: isRTL
          ? "من يمتلكون رصيداً نقدياً كافياً في حساب بنكي يغطي نفقات الإقامة لعام كامل."
          : "Individuals possessing sufficient liquid bank balances to cover full annual expenses.",
      },
      {
        title: isRTL ? "المستثمرون والعوائد السلبية" : "Passive Income Investors",
        desc: isRTL
          ? "مداخيل مستمرة من أسهم، صكوك، عقارات مؤجرة، أو أرباح شركات لا تتطلب عملاً يومياً."
          : "Steady income from equities, rental properties, dividends, or commercial returns.",
      },
      {
        title: isRTL ? "المتقاعدون وكبار السن" : "Retirees & Pensioners",
        desc: isRTL
          ? "الراغبون في التمتع بجودة الحياة والمناخ المعتدل والرعاية الصحية في إسبانيا."
          : "Enjoying Mediterranean lifestyle, climate, culture, and high-quality European healthcare.",
      },
      {
        title: isRTL ? "العائلات والأبناء" : "Families & Dependents",
        desc: isRTL
          ? "توفير بيئة تعليمية راقية في المدارس والجامعات الإسبانية المرموقة لجميع أفراد الأسرة."
          : "Securing European education, safety, and stability for spouses and children.",
      },
    ],
    [isRTL]
  );

  // Pillars / Benefits
  const pillars = useMemo(
    () => [
      {
        icon: ShieldCheck,
        title: isRTL ? "إقامة قانونية شاملة" : "Full Legal Residency",
        desc: isRTL
          ? "تمنحك بطاقة إقامة بيومترية رسمية (TIE) ورقم هوية أجنبي (NIE) للعيش والاستقرار الحر في أي مدينة إسبانية."
          : "Full residency status granting an official biometric TIE card and NIE for living anywhere in Spain.",
      },
      {
        icon: Wallet,
        title: isRTL ? "الاعتماد على الدخل السلبي" : "Passive Income Reliance",
        desc: isRTL
          ? "مثالية لأصحاب المدخرات، المتقاعدين، والمستثمرين ذوي العوائد العقارية أو الاستثمارية دون اشتراط عمل."
          : "Ideal for retirees, savings holders, and investors with dividends, pensions, or rental income.",
      },
      {
        icon: Users,
        title: isRTL ? "لم شمل الأسرة المتزامن" : "Family Reunification",
        desc: isRTL
          ? "إمكانية ضم الزوج/الزوجة والأطفال القُصَّر في نفس الطلب القنصلي والاستفادة من نظم التعليم الأوروبية."
          : "Include spouse and dependent children in the same visa application with full European school access.",
      },
      {
        icon: Globe,
        title: isRTL ? "حرية حركة أوروبية مطلقة" : "Schengen Visa-Free Mobility",
        desc: isRTL
          ? "السفر بدون تأشيرة والإقامة عبر ٢٩ دولة في منطقة الشنغن الأوروبية لأغراض السياحة والاستكشاف."
          : "Travel freely without border visas across all 29 Schengen member states.",
      },
      {
        icon: Award,
        title: isRTL ? "مسار الإقامة الدائمة والجنسية" : "Path to Permanent Residency",
        desc: isRTL
          ? "تُحتسب كامل سنوات الإقامة ضمن فترة الـ ٥ سنوات المؤهلة للحصول على الإقامة الدائمة (Larga Duración)."
          : "All residency years count toward the 5-year requirement for Spanish Permanent Residency.",
      },
      {
        icon: Landmark,
        title: isRTL ? "إمكانية التحويل لإقامة عمل" : "Transition to Work Permit",
        desc: isRTL
          ? "بعد انقضاء السنة الأولى، يتيح لك القانون تعديل الإقامة إلى إقامة عمل لحسابك الخاص أو لحساب الغير."
          : "After year one, Spanish law permits modifying your residency to a full self-employed or employee work permit.",
      },
    ],
    [isRTL]
  );

  // Quick Facts Snapshot Ledger
  const snapshotItems = useMemo(
    () => [
      {
        label: t("nonLucrativa.quickFacts.validity", "صلاحية الإقامة المبدئية"),
        value: isRTL ? "سنة واحدة" : "1 year",
        note: t("nonLucrativa.quickFacts.validityValue", "سنة واحدة تصدر عبر القنصلية"),
      },
      {
        label: t("nonLucrativa.quickFacts.renewal", "نظام التجديد"),
        value: isRTL ? "2 + 2 سنوات" : "2 + 2 years",
        note: t(
          "nonLucrativa.quickFacts.renewalValue",
          "سنتان + سنتان حتى الوصول إلى الإقامة الدائمة (٥ سنوات)"
        ),
      },
      {
        label: t("nonLucrativa.quickFacts.minIncome", "الحد الأدنى للملاءة المالية"),
        value: isRTL ? "28,800 €" : "€28,800",
        dir: "ltr",
        note: t(
          "nonLucrativa.quickFacts.minIncomeValue",
          "٢٨٬٨٠٠€ سنوياً (٤٠٠٪ من مؤشر IPREM) + ٧٬٢٠٠€ لكل مرافق"
        ),
      },
      {
        label: t("nonLucrativa.quickFacts.work", "ممارسة العمل داخل إسبانيا"),
        value: isRTL ? "غير مسموح" : "Not permitted",
        note: t(
          "nonLucrativa.quickFacts.workValue",
          "غير مسموح بالعمل التجاري أو الوظيفي المحلي خلال السنة الأولى"
        ),
      },
      {
        label: t("nonLucrativa.quickFacts.conversion", "تعديل الإقامة إلى عمل"),
        value: isRTL ? "بعد سنة واحدة" : "After year 1",
        note: t(
          "nonLucrativa.quickFacts.conversionValue",
          "متاح قانونياً بعد إتمام السنة الأولى بنجاح"
        ),
      },
      {
        label: isRTL ? "حرية التنقل" : "Schengen mobility",
        value: isRTL ? "29 دولة" : "29 countries",
        note: isRTL
          ? "السفر بدون تأشيرة عبر منطقة الشنغن"
          : "Visa-free travel across the Schengen zone",
      },
    ],
    [t, isRTL]
  );

  // Basic Legal Checklist
  const basicDocs = useMemo(
    () => [
      t("nonLucrativa.eligibility.basic.passport", "جواز سفر ساري المفعول لمدة لا تقل عن عام كامل"),
      t("nonLucrativa.eligibility.basic.income", "كشوف حساب بنكية رسمية تثبت الملاءة المالية المعتمدة"),
      t("nonLucrativa.eligibility.basic.insurance", "تأمين صحي إسباني شامل ومطابق بدون نسب تحمل (Sin Copago)"),
      t("nonLucrativa.eligibility.basic.criminal", "شهادة حسن سيرة وسلوك جنائية مصدقة ومترجمة ومحلفة"),
      t("nonLucrativa.eligibility.basic.medical", "شهادة طبية رسمية تثبت الخلو من الأمراض السارية (قواعد الصحة ٢٠٠٥)"),
      isRTL
        ? "سداد الرسوم الإدارية القنصلية وتعبئة النماذج الرسمية"
        : "Consular fee settlement and official application forms",
    ],
    [t, isRTL]
  );

  // Strategic Notes
  const strategicNotes = useMemo(
    () => [
      {
        title: isRTL ? "شرط عدم العمل المحلي" : "No Local Employment",
        desc: t(
          "nonLucrativa.notes.noWork",
          "لا يُسمح بممارسة أي عمل تجاري أو وظيفي بعقد محلي داخل إسبانيا خلال السنة الأولى."
        ),
      },
      {
        title: isRTL ? "إمكانية التعديل لعمل" : "Permit Modification",
        desc: t(
          "nonLucrativa.notes.conversion",
          "يحق لك قانونياً التقدم بطلب تعديل الإقامة إلى إقامة عمل بعد انقضاء العام الأول من الإقامة."
        ),
      },
      {
        title: isRTL ? "الحفاظ على الملاءة للتجديد" : "Renewal Criteria",
        desc: t(
          "nonLucrativa.notes.maintain",
          "عند تجديد الإقامة لسنتين إضافيتين، يجب إثبات توفر ضعف المبلغ السنوي لتغطية فترة السنتين."
        ),
      },
      {
        title: isRTL ? "الإقامة الدائمة والجنسية" : "Permanent Stay",
        desc: t(
          "nonLucrativa.notes.permanent",
          "إتمام ٥ سنوات متصلة يؤهلك للإقامة الدائمة الأوروبية ويسهل مسار التقدم للحصول على الجنسية الإسبانية."
        ),
      },
    ],
    [t, isRTL]
  );

  // Related Guides
  const relatedGuides = useMemo(
    () => [
      {
        slug: "non-lucrative-visa-spain-requirements-iprem-2026",
        tag: isRTL ? (
          <>
            الشروط و <bdi dir="ltr">IPREM</bdi>
          </>
        ) : (
          "Requirements & IPREM"
        ),
        title: isRTL ? (
          <>
            الدليل الكامل لشروط الإقامة غير الربحية <bdi dir="ltr">2026</bdi>: حساب مؤشر{" "}
            <bdi dir="ltr">IPREM</bdi> والدخل السلبي
          </>
        ) : (
          "Complete Non-Lucrative Requirements 2026: IPREM & Passive Income"
        ),
        desc: isRTL ? (
          <>
            حساب الـ <bdi dir="ltr">400%</bdi> من <bdi dir="ltr">IPREM</bdi> (
            <bdi dir="ltr">28,800€</bdi> للمتقدم)، مصادر الدخل السلبي المقبولة، وإثبات الثروة.
          </>
        ) : (
          "Calculating the 400% IPREM (€28,800 threshold), eligible passive income, and wealth proof."
        ),
      },
      {
        slug: "non-lucrative-vs-digital-nomad-visa-spain-comparison",
        tag: isRTL ? "مقارنة البرامج" : "Program Comparison",
        title: isRTL
          ? "مقارنة حاسمة: الإقامة غير الربحية أم فيزا الرحل الرقميين؟ أيهما تختار؟"
          : "Crucial Comparison: Non-Lucrative vs. Digital Nomad Visa in Spain",
        desc: isRTL
          ? "الفروق الجوهرية في حق العمل، الضرائب وقانون بيكهام، والتقديم القنصلي مقابل التقديم الداخلي."
          : "Key differences in work rights, taxation, Beckham Law, and consular vs. in-Spain application.",
      },
      {
        slug: "renewal-non-lucrative-visa-spain-convert-work-permit",
        tag: isRTL ? "التجديد والتحويل لعمل" : "Renewals & Work Conversion",
        title: isRTL
          ? "تجديد الإقامة غير الربحية وتحويلها إلى إقامة عمل: كيف تنتقل لسوق العمل؟"
          : "Renewing Non-Lucrative Residency & Converting to a Work Permit",
        desc: isRTL
          ? "شروط التجديد لسنتين، وكيفية التحويل بعد العام الأول إلى عمل كموظف أو ريادي دون مغادرة إسبانيا."
          : "2-year renewal rules and transitioning to employee or self-employed status after Year 1.",
      },
    ],
    [isRTL]
  );

  // FAQs
  const faqs = useMemo(
    () => [
      {
        q: t("nonLucrativa.faq.q1.q", "هل يمكنني العمل عن بُعد أثناء حيازة الإقامة غير الربحية؟"),
        a: t(
          "nonLucrativa.faq.q1.a",
          "الهدف الأساسي للإقامة غير الربحية هو العيش دون الاعتماد على عمل؛ إذا كان لديك دخل من عمل عن بُعد منتظم، فإن مسار 'إقامة الرحل الرقميين' هو الخيار القانوني الأنسب والمخصص لك في إسبانيا."
        ),
      },
      {
        q: t("nonLucrativa.faq.q2.q", "ما هو المبلغ المطلوب إثباته في الحساب البنكي؟"),
        a: t(
          "nonLucrativa.faq.q2.a",
          "يُشترط إثبات ٤٠٠٪ من مؤشر IPREM سنوياً للمتقدم الرئيسي (ما يقارب ٢٨٬٨٠٠€) بالإضافة إلى ١٠٠٪ من IPREM (٧٬٢٠٠€) عن كل فرد إضافي من العائلة كوديعة بنكية أو كشوف دخل سلبي مستمر."
        ),
      },
      {
        q: t("nonLucrativa.faq.q3.q", "هل يجب تقديم الطلب من القنصلية الإسبانية حصراً؟"),
        a: t(
          "nonLucrativa.faq.q3.a",
          "نعم، يشترط قانون الهجرة تقديم طلب التأشيرة غير الربحية الأولية شخصياً في القنصلية الإسبانية المختصة بمحل إقامتك القانونية خارج إسبانيا، ولا يمكن التقديم عليها من داخل إسبانيا كسائح."
        ),
      },
      {
        q: isRTL ? "هل يؤهل هذا المسار للحصول على الجنسية الإسبانية؟" : "Does this lead to Spanish nationality?",
        a: isRTL
          ? "نعم، سنوات الإقامة غير الربحية تُحتسب بالكامل كإقامة قانونية متواصلة، مما يمهد للحصول على الإقامة الدائمة بعد ٥ سنوات، ثم التقدم للجنسية الإسبانية وفق المدد المحددة لجنسيتك الأصلية."
          : "Yes. All years under the Non-Lucrative visa count as legal residency, qualifying you for 5-year Permanent Residency and eventual Spanish citizenship according to your country of origin.",
      },
    ],
    [t, isRTL]
  );

  const structuredData = useMemo(
    () => [
      {
        "@type": "Service",
        name: isRTL ? "الإقامة غير الربحية في إسبانيا" : "Non-Lucrative Residency Spain",
        serviceType: "Non-Lucrative Visa & Residency Services",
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
          ? "دليل وخدمات التقديم على تأشيرة الإقامة غير الربحية في إسبانيا للمتقاعدين وأصحاب الملاءة المالية."
          : "Complete legal consulting and application services for Spain's Non-Lucrative residency visa.",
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
        titleKey="seo.nonLucrativa.title"
        descriptionKey="seo.nonLucrativa.description"
        image="/images/services/card-non-lucrativa.webp"
        schema={structuredData}
      />

      <ServiceHero
        currentLang={currentLang}
        isRTL={isRTL}
        breadcrumbLabel={isRTL ? "الإقامة غير الربحية" : "Non-Lucrative Residency"}
        title={isRTL ? "الإقامة غير الربحية في إسبانيا" : "Spain Non-Lucrative Residency"}
        subtitle={
          isRTL
            ? "تصريح إقامة لأصحاب الدخل السلبي والمدخرات للعيش في إسبانيا دون عمل محلي."
            : "Long-term Spanish residency for applicants living on passive income or savings."
        }
        imageSrc="/images/services/hero-non-lucrativa.webp"
        imageAlt={isRTL ? "كورنيش البحر الأبيض المتوسط في أليكانتي" : "Mediterranean seafront promenade in Alicante"}
        objectPosition="48% 58%"
        flipInRTL
      />

      <ServiceStatsBar stats={keyStats} />

      <ServiceDossierShell tocItems={tocItems} sidebarProps={sidebarProps} isRTL={isRTL}>
        {/* ─── SECTION: What is Non-Lucrativa? ─── */}
        <div id="what-is" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={
              isRTL ? (
                <>
                  ما هي الإقامة غير الربحية (<bdi dir="ltr">Residencia No Lucrativa</bdi>)؟
                </>
              ) : (
                "What is the Non-Lucrative Residency?"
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
                "nonLucrativa.whatIs.intro1",
                "تُعد الإقامة غير الربحية أحد أشهر وأعرق برامج الهجرة الرسمية في إسبانيا، وهي مصممة للمواطنين من خارج الاتحاد الأوروبي الراغبين في الاستقرار والعيش في إسبانيا دون ممارسة أي نشاط اقتصادي أو مهني محلي."
              )}
            </p>
            <p>
              {t(
                "nonLucrativa.whatIs.intro2",
                "يقوم البرنامج على إثبات قدرتك المالية الذاتية لتغطية نفقاتك المعيشية ونفقات عائلتك، سواء عبر مدخرات بنكية كافية أو مداخيل سلبية مستمرة من عقارات مؤجرة، محافظ استثمارية، أسهم، أو معاشات تقاعدية."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {audienceItems.map((item) => (
              <div key={item.title} className="p-4 sm:p-5 bg-[#F8FAFC] rounded-lg">
                <CheckBullet title={item.title}>{item.desc}</CheckBullet>
              </div>
            ))}
          </div>
        </div>

        {/* ─── SECTION: Key Benefits Pillars ─── */}
        <div id="benefits" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.benefits.title", "أهم مزايا وحقوق الإقامة غير الربحية")}
            isRTL={isRTL}
          />

          <OpenBenefitsList items={pillars} />

          <CalmNotice
            id="alert"
            isRTL={isRTL}
            title={t("nonLucrativa.alert.title", "تنبيه قانوني هام حول شروط التقديم")}
            text={t(
              "nonLucrativa.alert.text",
              "يجب التقديم على التأشيرة غير الربحية حصراً عبر القنصلية الإسبانية في بلد إقامتك الأصلي قبل السفر. كما تشترط القوانين عدم ممارسة أي عمل تجاري محلي داخل إسبانيا طوال السنة الأولى، مع إمكانية طلب التعديل إلى إقامة عمل كاملة بعد انقضاء العام الأول."
            )}
          />
        </div>

        {/* ─── SECTION: Quick Facts Ledger ─── */}
        <div id="facts" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.quickFacts.title", "المعايير والبيانات الرسمية للإقامة غير الربحية")}
            isRTL={isRTL}
          />

          <SnapshotLedger items={snapshotItems} />
        </div>

        {/* ─── SECTION: Financial & Legal Eligibility (IPREM Calculator) ─── */}
        <div id="eligibility" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.eligibility.title", "شروط الأهلية والقدرة المالية (معيار IPREM)")}
            subtitle={t(
              "nonLucrativa.eligibility.intro",
              "يحدد القانون الإسباني الحد الأدنى للقدرة المالية بناءً على المؤشر العام للدخل (IPREM)؛ حيث يُطلب إثبات ٤٠٠٪ من IPREM للمتقدم الرئيسي بالإضافة إلى ١٠٠٪ لكل فرد مرافق سنوياً."
            )}
            isRTL={isRTL}
          />

          <IpremCalculator
            isRTL={isRTL}
            tipText={t(
              "nonLucrativa.eligibility.financial.tip",
              "يمكن إثبات الملاءة المالية إما من خلال رصيد مصرفي مودع يغطي إجمالي المبلغ السنوي المطلوب، أو عبر إثبات دخل شهري متكرر منتظم (كعائد إيجارات أو أرباح استثمارية أو تقاعد) لا يتطلب عملاً نشطاً."
            )}
          />

          <div className="space-y-4 pt-2">
            <h3 className={`text-base sm:text-lg font-bold text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
              {t("nonLucrativa.eligibility.basic.title", "المتطلبات والوثائق القانونية الأساسية")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {basicDocs.map((doc) => (
                <CheckBullet key={doc}>{doc}</CheckBullet>
              ))}
            </div>
          </div>
        </div>

        {/* ─── SECTION: Application Pathway ─── */}
        <div id="paths" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.paths.title", "مسار وإجراءات التقديم")}
            isRTL={isRTL}
          />

          <div className="p-6 sm:p-7 bg-[#EEF4F8] rounded-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center px-3 py-1 text-xs font-bold text-[#F15F22] bg-[#FCEEE7] border border-orange-200/80 rounded-lg">
                {t("nonLucrativa.paths.only.label", "المسار القنصلي الإلزامي")}
              </span>
              <span className="text-xs font-bold text-[#032C48] tabular-nums">
                {isRTL ? "تأشيرة دخول 90 يوماً" : "90-day entry visa"}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className={`text-lg sm:text-xl font-extrabold text-[#032C48] leading-snug ${isRTL ? "font-cairo" : "font-heading"}`}>
                {t("nonLucrativa.paths.only.title", "التقديم المباشر عبر القنصلية الإسبانية")}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed max-w-[66ch]">
                {t(
                  "nonLucrativa.paths.only.desc",
                  "يتم تقديم الملف والمستندات شخصياً في القنصلية الإسبانية المختصة بمقر إقامتك. بعد دراسة الملف والموافقة (خلال شهر إلى ٣ أشهر)، يتم إصدار تأشيرة دخول لإسبانيا لمدة ٩٠ يوماً، وتتوجه إلى إسبانيا لأخذ البصمات واستلام بطاقة الإقامة البيومترية الرسمية (TIE) لمدة عام كامل."
                )}
              </p>
            </div>

            <div className="pt-4 border-t border-[#CBD5E1]/70 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#032C48] tabular-nums">
                {isRTL ? "مدة الدراسة: شهر إلى 3 أشهر" : "Review: 1 to 3 months"}
              </span>
              <Link
                to={`/${currentLang}/contact/?service=non-lucrativa`}
                className="font-bold text-[#F15F22] hover:text-[#032C48] inline-flex items-center gap-0.5 transition-colors shrink-0"
              >
                <span>{isRTL ? "ابدأ الآن" : "Get started"}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ServiceMobileCta
            title={isRTL ? "جاهز لمراجعة ملاءتك المالية؟" : "Ready to review your savings?"}
            desc={t(
              "nonLucrativa.sidebar.cta.desc",
              "راجع كشوفات حسابك البنكي ومصادر دخلك السلبي مع خبرائنا المعتمدين لضمان قبول ملفك لدى القنصلية."
            )}
            ctaLabel={t("nonLucrativa.sidebar.cta.button", "احجز إستشارتك المجانية")}
            ctaTo={`/${currentLang}/contact/?service=non-lucrativa`}
            whatsappUrl={whatsappUrl}
            whatsappLabel={isRTL ? "واتساب" : "WhatsApp"}
            isRTL={isRTL}
          />
        </div>

        {/* ─── SECTION: Strategic Notes & Rules ─── */}
        <div id="notes" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.notes.title", "إرشادات وملاحظات قانونية هامة")}
            isRTL={isRTL}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {strategicNotes.map((note) => (
              <div key={note.title} className="p-5 sm:p-6 bg-[#F8FAFC] rounded-lg space-y-1.5">
                <h3 className={`font-bold text-sm sm:text-[15px] text-[#032C48] ${isRTL ? "font-cairo" : "font-heading"}`}>
                  {note.title}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                  {note.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ─── SECTION: Frequently Asked Questions ─── */}
        <div id="faq" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <EditorialHeading
            title={t("nonLucrativa.faq.title", "الأسئلة الشائعة حول الإقامة غير الربحية")}
            isRTL={isRTL}
          />

          <HairlineFaq faqs={faqs} openFaq={openFaq} onToggle={toggleFaq} isRTL={isRTL} />
        </div>

        {/* ─── SECTION: Related Legal Guides & In-depth Articles ─── */}
        <div id="guides" className="scroll-mt-28 space-y-6 py-10 sm:py-12 first:pt-0 last:pb-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <EditorialHeading
              title={isRTL ? "أدلة وإرشادات للإقامة غير الربحية" : "Detailed Non-Lucrative Residency Guides"}
              isRTL={isRTL}
            />
            <Link
              to={`/${currentLang}/articles/`}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F15F22] hover:text-[#032C48] transition-colors shrink-0"
            >
              <span>{isRTL ? "عرض جميع المقالات" : "View All Articles"}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <GuidesShelf isRTL={isRTL} currentLang={currentLang} guides={relatedGuides} />
        </div>
      </ServiceDossierShell>
    </div>
  );
}

export default memo(NonLucrativa);
