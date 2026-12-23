import React, { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams, useLocation } from "react-router-dom";
import { ArrowUpRight, ArrowUpLeft } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";

const stripFlagEmoji = (value = "") => value.replace(/\s*\uD83C\uDDEA\uD83C\uDDEC/g, "").trim();

function ServicesSection() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const location = useLocation();
  const currentLang =
    lang ||
    (location.pathname.startsWith("/en")
      ? "en"
      : i18n.language?.startsWith("en")
      ? "en"
      : "ar");
  const isRTL = currentLang === "ar";
  const ArrowIcon = isRTL ? ArrowUpLeft : ArrowUpRight;

  const residencies = [
    {
      id: "nomadas-digitales",
      featured: true,
      title: t("services.digitalNomad.title", {
        lng: currentLang,
        defaultValue: isRTL ? "إقامة الرحل الرقميين" : "Digital Nomad Residency",
      }),
      description: t("services.digitalNomad.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "تتيح للمستقلين والعاملين عن بُعد العيش قانونياً في إسبانيا ومواصلة عملهم مع شركاتهم حول العالم، مع مزايا ضريبية وحرية التنقل في شنغن وضم أفراد الأسرة."
          : "For remote workers and freelancers, legal residence in Spain while keeping your clients abroad.",
      }),
      meta: isRTL ? "3,001 € شهرياً · قرار خلال 20 يوم عمل" : "€3,001/mo · 20 business days",
      href: `/${currentLang}/nomadas-digitales/`,
      image: "/images/services/card-digital-nomad.webp",
    },
    {
      id: "non-lucrativa",
      title: t("services.nonLucrativa.title", {
        lng: currentLang,
        defaultValue: isRTL ? "الإقامة غير الربحية" : "Non-Lucrative Residency",
      }),
      description: t("services.nonLucrativa.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "المسار المثالي للمتقاعدين وأصحاب المدخرات أو الدخل السلبي للإقامة والاستقرار في إسبانيا دون عمل محلي، مع الاستفادة من أفضل نظم الرعاية والتعليم الأوروبية."
          : "For residents with stable income from outside Spain without needing to work inside.",
      }),
      href: `/${currentLang}/non-lucrativa/`,
      image: "/images/services/card-non-lucrativa.webp",
    },
    {
      id: "arraigo-sociolaboral",
      title: t("services.arraigoSociolaboral.title", {
        lng: currentLang,
        defaultValue: isRTL ? "تسوية الوضع بالعمل" : "Arraigo Sociolaboral",
      }),
      description: t("services.arraigoSociolaboral.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "تسوية وتثبيت الوضع القانوني للمقيمين في إسبانيا عبر إثبات الإقامة المستمرة والاندماج الاجتماعي واعتماد عقد عمل للحصول على بطاقة إقامة وعمل نظامية."
          : "For residents in Spain, regularize legal status through employment contract and social integration.",
      }),
      href: `/${currentLang}/arraigo-sociolaboral/`,
      image: "/images/services/card-arraigo-sociolaboral.webp",
    },
    {
      id: "arraigo-socioformativo",
      title: t("services.arraigoSocioformativo.title", {
        lng: currentLang,
        defaultValue: isRTL ? "التكوين المهني والدراسة" : "Arraigo Socioformativo",
      }),
      description: t("services.arraigoSocioformativo.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "تسوية وضعك القانوني عبر الالتحاق ببرامج تدريب وتكوين مهني معتمدة في إسبانيا، مع إمكانية التحويل إلى تصريح إقامة وعمل كامل عند إتمام التدريب."
          : "Legal residence through official training, opportunity to study and work part-time in Spain.",
      }),
      href: `/${currentLang}/arraigo-socioformativo/`,
      image: "/images/services/card-arraigo-socioformativo.webp",
    },
    {
      id: "arraigo-segunda-oportunidad",
      title: t("services.arraigoSegunda.title", {
        lng: currentLang,
        defaultValue: isRTL ? "استعادة الإقامة" : "Second Chance (Segunda Oportunidad)",
      }),
      description: t("services.arraigoSegunda.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "استعادة وضعك القانوني وحقوقك المكتسبة في حال فقدان تصريح الإقامة الإسبانية السابقة لأي سبب، واستئناف مسار إقامتك النظامية والدائمة بأمان."
          : "Second chance for those who lost their previous residence, multiple pathways to obtain new residence.",
      }),
      href: `/${currentLang}/arraigo-segunda-oportunidad/`,
      image: "/images/services/card-arraigo-segunda.webp",
    },
  ];

  const studyVisasAndTranslation = [
    {
      id: "study",
      title: t("services.studySpain.title", {
        lng: currentLang,
        defaultValue: isRTL ? "الدراسة الجامعية" : "University Study",
      }),
      description: t("services.studySpain.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "قبول معتمد في أرقى الجامعات والمعاهد الإسبانية مع إنهاء معادلة الشهادات، وتأشيرة دراسية تمنحك حق العمل حتى 30 ساعة أسبوعياً وإمكانية التحويل لإقامة عمل بعد التخرج."
          : "Accredited admission to top Spanish universities, diploma homologation, and a student visa granting up to 30 hours weekly work and post-grad work transition.",
      }),
      href: `/${currentLang}/estudiar-en-espana/`,
      image: "/images/services/card-study-spain.webp",
    },
    {
      id: "formacion-profesional",
      title: t("services.formacionProfesional.title", {
        lng: currentLang,
        defaultValue: isRTL ? "التكوين المهني (FP)" : "Vocational Training (FP)",
      }),
      description: t("services.formacionProfesional.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "مسار عملي متكامل لدراسة التكوين المهني في إسبانيا بين المعاهد الحكومية والخاصة المعتمدة مع معادلة الشهادة وحق العمل والتحويل لإقامة عمل بعد التخرج."
          : "Full pathway for studying accredited vocational training (Formación Profesional) across public and private Spanish institutes with work rights after graduation.",
      }),
      href: `/${currentLang}/formacion-profesional/`,
      image: "/images/services/card-formacion-profesional.webp",
    },
    {
      id: "schengen-visa-egypt",
      title: stripFlagEmoji(
        t("services.schengenVisa.title", {
          lng: currentLang,
          defaultValue: isRTL ? "تجهيز ملف شنغن (مصر)" : "Schengen Visa File (Egypt)",
        })
      ),
      description: t("services.schengenVisa.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "نجهز ملف تأشيرة شنغن من مصر لأي دولة أوروبية، مع مراجعة كشف الحساب البنكي والحجوزات والتأمين وخطاب التغطية لتقديم طلب مكتمل أمام القنصلية المختصة."
          : "Complete Schengen visa file preparation from Egypt for any European country. Includes reservations, cover letter, and document review.",
      }),
      href: `/${currentLang}/schengen-visa-egypt/`,
      image: "/images/services/card-schengen-egypt.webp",
    },
    {
      id: "traduccion-jurada-legalizacion",
      title: t("services.translation.title", {
        lng: currentLang,
        defaultValue: isRTL
          ? "الترجمة المحلفة المعتمدة (Traducción Jurada)"
          : "Official Sworn Translation (Traducción Jurada)",
      }),
      description: t("services.translation.description", {
        lng: currentLang,
        defaultValue: isRTL
          ? "ترجمة محلفة ومعتمدة من وزارة الخارجية الإسبانية لكافة الوثائق الرسمية، مع إجراءات التوثيق والتصديق للوزارات والجامعات والمحاكم والسفارات."
          : "Certified sworn translations officially recognized by Spanish ministries, universities, government bodies, courts, and embassies.",
      }),
      href: `/${currentLang}/traduccion-jurada-legalizacion/`,
      image: "/images/services/hero-traduccion-jurada.webp",
    },
  ];

  const featuredResidency = residencies[0];
  const secondaryResidencies = residencies.slice(1);

  return (
    <section
      id="services"
      dir={isRTL ? "rtl" : "ltr"}
      className="relative py-16 sm:py-20 lg:py-24 bg-white text-[#032C48] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
        {/* Clean Editorial Header */}
        <ScrollReveal
          y={16}
          rootMargin="120px 0px"
          className="pb-6 border-b border-[#E2E8F0]"
        >
          <div className="space-y-3 max-w-2xl">
            <h2
              className={`text-2xl sm:text-[28px] lg:text-[32px] font-bold tracking-[-0.015em] text-[#032C48] leading-tight ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
              style={{ textWrap: "balance" }}
            >
              {isRTL ? "المسارات والإقامات" : "Pathways & Residencies"}
            </h2>
            <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
            <p
              className="text-sm sm:text-[15.5px] text-[#475569] leading-relaxed"
              style={{ textWrap: "pretty" }}
            >
              {t("services.description", {
                lng: currentLang,
                defaultValue: isRTL
                  ? "في كروس وورلد، نتولى تجهيز طلبات الإقامة والدراسة والتأشيرات والترجمة المحلفة في إسبانيا خطوة بخطوة مع مستشارين معتمدين."
                  : "At CrossWorld, we handle residency, study, visa, and sworn translation applications across Spain with clear legal checks at each stage.",
              })}
            </p>
          </div>
        </ScrollReveal>

        {/* Group 1: Residencies (5 services, balanced 3-col layout) */}
        <div className="space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h3
              className={`text-lg sm:text-xl font-bold text-[#032C48] ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL ? "الإقامات القانونية في إسبانيا" : "Residency Permits in Spain"}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {/* Flagship Digital Nomad Horizontal Split Card (2 cols on sm/lg) */}
            <ScrollReveal
              as="article"
              y={16}
              rootMargin="150px 0px 40px 0px"
              className="sm:col-span-2 flex"
            >
              <Link
                to={featuredResidency.href}
                className="group w-full grid grid-cols-1 md:grid-cols-12 bg-[#EEF4F8] hover:bg-[#E5EEF4] rounded-lg overflow-hidden transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
              >
                <div className="md:col-span-6 aspect-[16/10] md:aspect-auto md:min-h-[260px] overflow-hidden bg-[#E2E8F0]">
                  <img
                    src={featuredResidency.image}
                    alt={featuredResidency.title}
                    width="560"
                    height="350"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                  />
                </div>
                <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-[#C2410C] tabular-nums">
                      <bdi dir={isRTL ? "rtl" : "ltr"}>{featuredResidency.meta}</bdi>
                    </div>
                    <h4
                      className={`text-xl sm:text-[22px] font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors leading-snug ${
                        isRTL ? "font-cairo" : "font-heading"
                      }`}
                    >
                      {featuredResidency.title}
                    </h4>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {featuredResidency.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#CBD5E1]/70 flex items-center justify-between text-xs sm:text-[13px] font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors">
                    <span>{isRTL ? "استكشف المسار" : "Explore pathway"}</span>
                    <ArrowIcon
                      className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </ScrollReveal>

            {/* Remaining 4 Residencies (Row 1 col 3 + balanced Row 2 3-col) */}
            {secondaryResidencies.map((service, idx) => (
              <ScrollReveal
                as="article"
                key={service.id}
                y={16}
                delay={(idx % 3) * 0.04}
                rootMargin="150px 0px 40px 0px"
                className="flex"
              >
                <Link
                  to={service.href}
                  className="group w-full flex flex-col bg-[#F8FAFC] hover:bg-[#EEF4F8] rounded-lg overflow-hidden transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]">
                    <img
                      src={service.image}
                      alt={service.title}
                      width="400"
                      height="250"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-1.5">
                      <h4
                        className={`text-base sm:text-[17px] font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors leading-snug ${
                          isRTL ? "font-cairo" : "font-heading"
                        }`}
                      >
                        {service.title}
                      </h4>
                      <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed line-clamp-3">
                        {service.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors">
                      <span>{isRTL ? "عرض التفاصيل" : "View details"}</span>
                      <ArrowIcon
                        className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Group 2: Study, Visas & Sworn Translation (4 balanced services) */}
        <div className="space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h3
              className={`text-lg sm:text-xl font-bold text-[#032C48] ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {isRTL
                ? "الدراسة والتأشيرات والترجمة المحلفة"
                : "Study, Visas & Sworn Translation"}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {studyVisasAndTranslation.map((service, idx) => (
              <ScrollReveal
                as="article"
                key={service.id}
                y={16}
                delay={(idx % 4) * 0.04}
                rootMargin="150px 0px 40px 0px"
                className="flex"
              >
                <Link
                  to={service.href}
                  className="group w-full flex flex-col bg-[#F8FAFC] hover:bg-[#EEF4F8] rounded-lg overflow-hidden transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#E2E8F0]">
                    <img
                      src={service.image}
                      alt={service.title}
                      width="320"
                      height="200"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-1.5">
                      <h4
                        className={`text-base font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors leading-snug ${
                          isRTL ? "font-cairo" : "font-heading"
                        }`}
                      >
                        {service.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed line-clamp-3">
                        {service.description}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-[#032C48] group-hover:text-[#C2410C] transition-colors">
                      <span>{isRTL ? "عرض التفاصيل" : "View details"}</span>
                      <ArrowIcon
                        className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(ServicesSection);
