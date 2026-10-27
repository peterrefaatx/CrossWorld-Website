import React, { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams, useLocation } from "react-router-dom";
import { MoveUpRight, MoveUpLeft, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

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
  const [showAll, setShowAll] = useState(false);
  const ArrowIcon = isRTL ? MoveUpLeft : MoveUpRight;

  const servicesData = [
    {
      id: "nomadas-digitales",
      title: t("services.digitalNomad.title", {
        lng: currentLang,
        defaultValue: isRTL ? "إقامة الرحل الرقميين" : "Digital Nomad Residency",
      }),
      description: t(
        "services.digitalNomad.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "تتيح للمستقلين والعاملين عن بُعد العيش قانونياً في إسبانيا ومواصلة عملهم مع شركاتهم حول العالم، مع مزايا ضريبية وحرية التنقل في شنغن وضم أفراد الأسرة."
            : "For remote workers and freelancers, legal residence in Spain while keeping your clients abroad.",
        }
      ),
      href: `/${currentLang}/nomadas-digitales/`,
      image: "/images/digitalnomadhero.webp",
    },
    {
      id: "non-lucrativa",
      title: t("services.nonLucrativa.title", {
        lng: currentLang,
        defaultValue: isRTL ? "الإقامة غير الربحية" : "Non-Lucrative Residency",
      }),
      description: t(
        "services.nonLucrativa.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "المسار المثالي للمتقاعدين وأصحاب المدخرات أو الدخل السلبي للإقامة والاستقرار في إسبانيا دون عمل محلي، مع الاستفادة من أفضل نظم الرعاية والتعليم الأوروبية."
            : "For residents with stable income from outside Spain without needing to work inside.",
        }
      ),
      href: `/${currentLang}/non-lucrativa/`,
      image: "/images/services/non-lucrativa.webp",
    },
    {
      id: "study",
      title: t("services.studySpain.title", {
        lng: currentLang,
        defaultValue: isRTL ? "الدراسة وتأشيرة الطالب" : "Study in Spain",
      }),
      description: t(
        "services.studySpain.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "قبول معتمد في أرقى الجامعات والمعاهد الإسبانية مع إنهاء معادلة الشهادات، وتأشيرة دراسية تمنحك حق العمل حتى 30 ساعة أسبوعياً وإمكانية التحويل لإقامة عمل بعد التخرج."
            : "Accredited admission to top Spanish universities, diploma homologation, and a student visa granting up to 30 hours weekly work and post-grad work transition.",
        }
      ),
      href: `/${currentLang}/estudiar-en-espana/`,
      image: "/images/services/study-spain.webp",
    },
    {
      id: "schengen-visa-egypt",
      title: t("services.schengenVisa.title", {
        lng: currentLang,
        defaultValue: isRTL ? "تجهيز ملف شنغن (مصر 🇪🇬)" : "Schengen Visa File (Egypt 🇪🇬)",
      }),
      description: t(
        "services.schengenVisa.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "خدمة متكاملة لتجهيز ملف تأشيرة شنغن من مصر لأي دولة أوروبية. تشمل الحجوزات وخطاب التغطية وتدقيق المستندات — ملف احترافي يعزّز فرص قبولك."
            : "Complete Schengen visa file preparation from Egypt for any European country. Includes reservations, cover letter, and document review.",
        }
      ),
      href: `/${currentLang}/schengen-visa-egypt/`,
      image: "/images/services/schengen-egypt.webp",
    },
    {
      id: "formacion-profesional",
      title: t("services.formacionProfesional.title", {
        lng: currentLang,
        defaultValue: isRTL ? "التكوين المهني (FP)" : "Vocational Training (FP)",
      }),
      description: t(
        "services.formacionProfesional.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "دليل شامل ومسار متكامل لدراسة التكوين المهني (Formación Profesional) في إسبانيا — الحكومي والخاص — مع التسجيل والقبول ومسارات الإقامة والعمل القانوني بعد التخرج."
            : "Complete guide for vocational training (FP) in Spain — public and private — with enrollment, admission, and legal residency and work pathways.",
        }
      ),
      href: `/${currentLang}/formacion-profesional/`,
      image: "/images/services/formacion-profesional.webp",
    },
    {
      id: "arraigo-sociolaboral",
      title: t("services.arraigoSociolaboral.title", {
        lng: currentLang,
        defaultValue: isRTL ? "تسوية الوضع بالعمل" : "Arraigo Sociolaboral",
      }),
      description: t(
        "services.arraigoSociolaboral.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "تسوية وتثبيت الوضع القانوني للمقيمين في إسبانيا عبر إثبات الإقامة المستمرة والاندماج الاجتماعي واعتماد عقد عمل للحصول على بطاقة إقامة وعمل نظامية."
            : "For residents in Spain, regularize legal status through employment contract and social integration.",
        }
      ),
      href: `/${currentLang}/arraigo-sociolaboral/`,
      image: "/images/services/arraigo-sociolaboral.webp",
    },
    {
      id: "arraigo-socioformativo",
      title: t("services.arraigoSocioformativo.title", {
        lng: currentLang,
        defaultValue: isRTL ? "التكوين المهني والدراسة" : "Arraigo Socioformativo",
      }),
      description: t(
        "services.arraigoSocioformativo.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "تسوية وضعك القانوني عبر الالتحاق ببرامج تدريب وتكوين مهني معتمدة في إسبانيا، مع إمكانية التحويل إلى تصريح إقامة وعمل كامل عند إتمام التدريب."
            : "Legal residence through official training, opportunity to study and work part-time in Spain.",
        }
      ),
      href: `/${currentLang}/arraigo-socioformativo/`,
      image: "/images/services/arraigo-socioformativo.webp",
    },
    {
      id: "arraigo-segunda-oportunidad",
      title: t("services.arraigoSegunda.title", {
        lng: currentLang,
        defaultValue: isRTL ? "استعادة الإقامة" : "Second Chance (Segunda Oportunidad)",
      }),
      description: t(
        "services.arraigoSegunda.description",
        {
          lng: currentLang,
          defaultValue: isRTL
            ? "استعادة وضعك القانوني وحقوقك المكتسبة في حال فقدان تصريح الإقامة الإسبانية السابقة لأي سبب، واستئناف مسار إقامتك النظامية والدائمة بأمان."
            : "Second chance for those who lost their previous residence, multiple pathways to obtain new residence.",
        }
      ),
      href: `/${currentLang}/arraigo-segunda-oportunidad/`,
      image: "/images/services/arraigo-segunda.webp",
    },
  ];

  // Initial: 4 service cards (Digital Nomad on row 1, plus 3 cards on row 2: Non-Lucrativa, Study, Schengen)
  // Expanded: All 7 service cards (Row 1: 1 card, Row 2: 3 cards, Row 3: 3 cards)
  const visibleServices = showAll ? servicesData : servicesData.slice(0, 4);

  return (
    <section
      id="services"
      dir={isRTL ? "rtl" : "ltr"}
      className="relative py-16 sm:py-20 lg:py-24 bg-[#F8FAFB] text-[#032C48] overflow-hidden font-opensans"
    >
      {/* Background Ambient Mesh Gradients (hidden on mobile for performance) */}
      <div className="hidden sm:block absolute inset-0 pointer-events-none -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-24 right-1/4 w-[500px] h-[350px] rounded-full blur-3xl opacity-25"
          style={{
            background: "radial-gradient(circle, rgba(241, 95, 34, 0.15) 0%, rgba(241, 95, 34, 0) 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/4 w-[550px] h-[400px] rounded-full blur-3xl opacity-30"
          style={{
            background: "radial-gradient(circle, rgba(3, 44, 72, 0.12) 0%, rgba(3, 44, 72, 0) 70%)",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bento Grid: Title & Description is Card 0 inside the grid */}
        <div className="grid grid-cols-12 gap-4 lg:gap-6">
          
          {/* Card 0: Title & Description Slot with unique slightly darker background - Adapts height to fit full text on mobile */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ ease: "easeOut", duration: 0.4 }}
            viewport={{ once: true, margin: "120px 0px" }}
            className="sm:col-span-5 col-span-12 flex flex-col justify-center h-auto sm:min-h-[360px] lg:h-[420px] py-5 px-5 sm:p-8 lg:p-10 bg-[#EAEFF3] transition-all duration-300 relative overflow-hidden rounded-[7px]"
          >
            {/* Logo Stencil Watermark in Section Background Color (#F8FAFB) */}
            <div
              className="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto w-44 h-44 sm:w-80 sm:h-80 lg:w-[380px] lg:h-[380px] pointer-events-none select-none z-0"
              aria-hidden="true"
            >
              <img
                src="/images/logostencil-bg.svg"
                alt=""
                width="380"
                height="380"
                className="w-full h-full object-contain"
              />
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-4xl xl:text-5xl font-black tracking-tight text-[#032C48] leading-tight mb-2 sm:mb-4 rtl:font-cairo relative z-10">
              {isRTL ? (
                <>
                  المسارات <span className="text-[#F15F22]">و</span>الإقامات
                </>
              ) : (
                <>
                  Pathways <span className="text-[#F15F22]">&</span> Residencies
                </>
              )}
            </h2>

            <p className="text-xs sm:text-base lg:text-lg text-[#032C48]/80 leading-relaxed max-w-xl relative z-10">
              {t(
                "services.description",
                {
                  lng: currentLang,
                  defaultValue: isRTL
                    ? "في كروس وورلد، نكرس خبراتنا لنقدم لك أفضل برامج الإقامة في إسبانيا. نرشدك نحو تحقيق حلم الإقامة الأوروبية من خلال خطوات مدروسة وخيارات آمنة، لنضمن لك ولعائلتك مستقبلاً مستقراً وبداية جديدة في قلب أوروبا."
                    : "At CrossWorld, we dedicate our expertise to offer you the finest residency programs in Spain. We guide you toward achieving the European residency dream through calculated steps and secure options, ensuring a stable future and a fresh start for you and your family in the heart of Europe.",
                }
              )}
            </p>
          </motion.div>

          {/* Service Cards (Row 1: Card 1 is sm:col-span-7 next to Title card; Rows 2+: lg:col-span-4 for 3 cards per row) */}
          {visibleServices.map((service, idx) => {
            const colSpanClass =
              idx === 0
                ? "sm:col-span-7 col-span-12"
                : "lg:col-span-4 sm:col-span-6 col-span-12";

            return (
              <motion.article
                key={service.id}
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ ease: "easeOut", duration: 0.4, delay: (idx % 3) * 0.05 }}
                viewport={{ once: true, margin: "160px 0px 50px 0px" }}
                className={`${colSpanClass} block`}
              >
                <Link
                  to={service.href}
                  className="group relative h-[320px] sm:h-[370px] lg:h-[420px] w-full overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 block rounded-[7px]"
                >
                  <div className="w-full h-full overflow-hidden rounded-[7px]">
                    <img
                      src={service.image}
                      alt={service.title}
                      width="400"
                      height="420"
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  </div>

                  {/* Soft Gradient Overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 via-35% to-transparent pointer-events-none group-hover:via-black/25 transition-colors duration-300" />

                  {/* Bottom Content Bar (Title + Description + Arrow) */}
                  <div className="absolute bottom-4 sm:bottom-5 inset-x-0 px-5 sm:px-6 flex justify-between items-end gap-3 z-10">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg lg:text-xl font-black text-white drop-shadow-md group-hover:text-[#F15F22] transition-colors duration-300 leading-snug mb-1.5 rtl:font-cairo">
                        {service.title}
                      </h3>
                      {service.description && (
                        <p className="text-xs sm:text-sm text-white/85 line-clamp-3 sm:line-clamp-4 leading-relaxed font-normal drop-shadow-sm">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 text-white grid place-content-center rounded-full bg-black/70 backdrop-blur-md border border-white/15 shadow-lg group-hover:bg-[#F15F22] group-hover:scale-105 transition-all duration-300 ltr:ml-2 rtl:mr-2">
                      <ArrowIcon className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              </motion.article>
            );
          })}
        </div>

        {/* Toggle see more / see less button */}
        <div className="mt-8 sm:mt-10 flex justify-end">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="group inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#F15F22] transition-colors duration-200 cursor-pointer select-none"
          >
            <span>
              {showAll
                ? isRTL
                  ? "عرض مسارات أقل"
                  : "See fewer services"
                : isRTL
                ? "معرفة كافة المسارات"
                : "See all services"}
            </span>
            {showAll ? (
              isRTL ? (
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              ) : (
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
              )
            ) : (
              isRTL ? (
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
              ) : (
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              )
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default memo(ServicesSection);
