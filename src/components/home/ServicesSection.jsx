import React, { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { MoveUpRight, MoveUpLeft, ArrowLeft, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

function ServicesSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar";
  const [showAll, setShowAll] = useState(false);
  const ArrowIcon = isRTL ? MoveUpLeft : MoveUpRight;

  const servicesData = [
    {
      id: "nomadas-digitales",
      title: t("services.digitalNomad.title", "إقامة الرحل الرقميين"),
      description: t(
        "services.digitalNomad.description",
        "تتيح للمستقلين والعاملين عن بُعد العيش قانونياً في إسبانيا ومواصلة عملهم مع شركاتهم حول العالم، مع مزايا ضريبية وحرية التنقل في شنغن وضم أفراد الأسرة."
      ),
      href: `/${currentLang}/nomadas-digitales`,
      image: "/images/digitalnomadhero.png",
    },
    {
      id: "non-lucrativa",
      title: t("services.nonLucrativa.title", "الإقامة غير الربحية"),
      description: t(
        "services.nonLucrativa.description",
        "المسار المثالي للمتقاعدين وأصحاب المدخرات أو الدخل السلبي للإقامة والاستقرار في إسبانيا دون عمل محلي، مع الاستفادة من أفضل نظم الرعاية والتعليم الأوروبية."
      ),
      href: `/${currentLang}/non-lucrativa`,
      image: "/images/services/non-lucrativa.jpg",
    },
    {
      id: "study",
      title: t("services.studySpain.title", "الدراسة وتأشيرة الطالب"),
      description: t(
        "services.studySpain.description",
        "قبول معتمد في أرقى الجامعات والمعاهد الإسبانية مع إنهاء معادلة الشهادات، وتأشيرة دراسية تمنحك حق العمل حتى 30 ساعة أسبوعياً وإمكانية التحويل لإقامة عمل بعد التخرج."
      ),
      href: `/${currentLang}/estudiar-en-espana`,
      image: "/images/services/study-spain.jpg",
    },
    {
      id: "arraigo-sociolaboral",
      title: t("services.arraigoSociolaboral.title", "تسوية الوضع بالعمل"),
      description: t(
        "services.arraigoSociolaboral.description",
        "تسوية وتثبيت الوضع القانوني للمقيمين في إسبانيا عبر إثبات الإقامة المستمرة والاندماج الاجتماعي واعتماد عقد عمل للحصول على بطاقة إقامة وعمل نظامية."
      ),
      href: `/${currentLang}/arraigo-sociolaboral`,
      image: "/images/services/arraigo-sociolaboral.jpg",
    },
    {
      id: "arraigo-socioformativo",
      title: t("services.arraigoSocioformativo.title", "التكوين المهني والدراسة"),
      description: t(
        "services.arraigoSocioformativo.description",
        "تسوية وضعك القانوني عبر الالتحاق ببرامج تدريب وتكوين مهني معتمدة في إسبانيا، مع إمكانية التحويل إلى تصريح إقامة وعمل كامل عند إتمام التدريب."
      ),
      href: `/${currentLang}/arraigo-socioformativo`,
      image: "/images/services/arraigo-socioformativo.jpg",
    },
    {
      id: "arraigo-segunda-oportunidad",
      title: t("services.arraigoSegunda.title", "استعادة الإقامة"),
      description: t(
        "services.arraigoSegunda.description",
        "استعادة وضعك القانوني وحقوقك المكتسبة في حال فقدان تصريح الإقامة الإسبانية السابقة لأي سبب، واستئناف مسار إقامتك النظامية والدائمة بأمان."
      ),
      href: `/${currentLang}/arraigo-segunda-oportunidad`,
      image: "/images/services/arraigo-segunda.jpg",
    },
  ];

  // Initial: 3 service cards + Title card = 4 cards (2 rows of 5/7 and 7/5)
  // Expanded: All 6 service cards + Title card = 7 cards (3 balanced rows + 1 full-width row)
  const visibleServices = showAll ? servicesData : servicesData.slice(0, 3);

  return (
    <section
      id="services"
      dir={isRTL ? "rtl" : "ltr"}
      className={`relative py-16 sm:py-20 lg:py-24 bg-[#F8FAFB] text-[#032C48] overflow-hidden ${
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      {/* Background Ambient Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden" aria-hidden="true">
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
          
          {/* Card 0: Title & Description Slot with unique slightly darker background */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ ease: "easeOut", duration: 0.5 }}
            viewport={{ once: true }}
            className="sm:col-span-5 col-span-12 flex flex-col justify-center h-full min-h-[260px] sm:min-h-[360px] lg:h-[420px] p-6 sm:p-8 lg:p-10 bg-[#EAEFF3] transition-all duration-300 relative overflow-hidden"
          >
            {/* Logo Stencil Watermark in Section Background Color (#F8FAFB) */}
            <div
              className="absolute -bottom-10 -right-10 rtl:-left-10 rtl:right-auto w-64 h-64 sm:w-80 sm:h-80 lg:w-[380px] lg:h-[380px] pointer-events-none select-none z-0"
              aria-hidden="true"
            >
              <img
                src="/images/logostencil-bg.svg"
                alt=""
                className="w-full h-full object-contain"
              />
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-4xl xl:text-5xl font-black tracking-tight text-[#032C48] leading-tight mb-3 sm:mb-4 rtl:font-cairo relative z-10">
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

            <p className="text-sm sm:text-base lg:text-lg text-[#032C48]/80 leading-relaxed max-w-xl relative z-10">
              {t(
                "services.description",
                "في كروس وورلد، نكرس خبراتنا لنقدم لك أفضل برامج الإقامة في إسبانيا. نرشدك نحو تحقيق حلم الإقامة الأوروبية من خلال خطوات مدروسة وخيارات آمنة، لنضمن لك ولعائلتك مستقبلاً مستقراً وبداية جديدة في قلب أوروبا."
              )}
            </p>
          </motion.div>

          {/* Service Cards (Slots 1 to N, starting with 7 cols on Row 1) */}
          {visibleServices.map((service, idx) => {
            // Overall grid index includes Title Card at index 0:
            const gridIndex = idx + 1;
            const rowIndex = Math.floor(gridIndex / 2);
            const isEvenRow = rowIndex % 2 === 0;
            const isLastSingle =
              idx === visibleServices.length - 1 &&
              (visibleServices.length + 1) % 2 !== 0;
            let colSpanClass = "sm:col-span-6 col-span-12";

            if (isLastSingle) {
              colSpanClass = "col-span-12";
            } else if (isEvenRow) {
              colSpanClass =
                gridIndex % 2 === 0
                  ? "sm:col-span-5 col-span-12"
                  : "sm:col-span-7 col-span-12";
            } else {
              colSpanClass =
                gridIndex % 2 === 0
                  ? "sm:col-span-7 col-span-12"
                  : "sm:col-span-5 col-span-12";
            }

            return (
              <motion.article
                key={service.id}
                initial={{ y: 40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ ease: "easeOut", duration: 0.5, delay: (gridIndex % 4) * 0.08 }}
                viewport={{ once: true }}
                className={`${colSpanClass} block`}
              >
                <Link
                  to={service.href}
                  className="group relative h-[320px] sm:h-[370px] lg:h-[420px] w-full overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 block"
                >
                  <div className="w-full h-full overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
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
