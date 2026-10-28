import React, { memo } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { UserCheck, ShieldCheck, HeartHandshake, Users } from "lucide-react";

function WhyUsSection() {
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

  const mainTitle = t("whyUs.mainTitle", {
    lng: currentLang,
    defaultValue: isRTL
      ? "مستشارك القانوني الموثوق لكافة مسارات الإقامة والاستقرار في إسبانيا"
      : "YOUR TRUSTED LEGAL ADVISOR FOR ALL RESIDENCY & SETTLEMENT PATHWAYS IN SPAIN",
  });

  const points = [
    {
      icon: UserCheck,
      title: t("whyUs.footnote1.title", {
        lng: currentLang,
        defaultValue: isRTL ? "تواصل قانوني مباشر" : "Dedicated Counsel",
      }),
      desc: t("whyUs.footnote1.desc", {
        lng: currentLang,
        defaultValue: isRTL
          ? "تتعامل مباشرة مع مستشارك المختص من اليوم الأول دون حواجز أو مراكز اتصال."
          : "Direct access to your senior legal advisor from day one. Never a call center or intermediary.",
      }),
    },
    {
      icon: ShieldCheck,
      title: t("whyUs.footnote2.title", {
        lng: currentLang,
        defaultValue: isRTL ? "صراحة وشفافية مطلقة" : "Radical Honesty",
      }),
      desc: t("whyUs.footnote2.desc", {
        lng: currentLang,
        defaultValue: isRTL
          ? "تقييم قانوني صريح وواقعي حتى وإن كان غير مريح؛ لا نبيع أوهاماً لمجرد إتمام تعاقد."
          : "Realistic legal feasibility even when uncomfortable. Zero false promises or gambles.",
      }),
    },
    {
      icon: HeartHandshake,
      title: t("whyUs.footnote3.title", {
        lng: currentLang,
        defaultValue: isRTL ? "حرية وأمان عائلي" : "Family Freedom",
      }),
      desc: t("whyUs.footnote3.desc", {
        lng: currentLang,
        defaultValue: isRTL
          ? "لا نرى في قضايا الإقامة مجرد معاملات روتينية، بل تمكين حقيقي لحريتك واستقرار عائلتك."
          : "We don't just file papers; we unlock long-term European mobility and lasting family security.",
      }),
    },
    {
      icon: Users,
      title: t("whyUs.footnote4.title", {
        lng: currentLang,
        defaultValue: isRTL ? "محاذير وتوصيات متوازنة" : "Candid Scrutiny",
      }),
      desc: t("whyUs.footnote4.desc", {
        lng: currentLang,
        defaultValue: isRTL
          ? "نشاركك تحليلات المخاطر والمحاذير معاً لتتخذ قراراتك المصيرية عن بينة وثقة تامة."
          : "We examine both the possibilities and reservations so you decide with absolute clarity.",
      }),
    },
  ];

  return (
    <section
      id="why-us"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={isRTL ? "لماذا نحن" : "Why Choose Us"}
      className="py-12 sm:py-16 lg:py-24 bg-white relative overflow-hidden font-opensans"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile View (< lg):
            1. Photo at the top in 5:4 aspect ratio with 3 rounded corners (7px), bottom-left sharp
            2. Big Title in Cairo font for Arabic
            3. 4 Points arranged in 2 lines (2x2 grid) */}
        <div className="lg:hidden flex flex-col">
          {/* Top Photo in 5:4 ratio on mobile, rounded 7px on 3 corners (bottom-left kept sharp) */}
          <div className="w-full aspect-[5/4] overflow-hidden bg-neutral-100 mb-6 sm:mb-8 rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none">
            <img
              src="/images/why-us-family-future.webp"
              alt={isRTL ? "لماذا تختار كروس وورلد إسبانيا - حرية وأمان عائلي" : "Why Choose CrossWorld Spain - Family Freedom"}
              width="600"
              height="480"
              loading="lazy"
              className="w-full h-full object-cover object-center grayscale contrast-[1.05] rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none"
            />
          </div>

          {/* Big Title on Mobile with Cairo for Arabic */}
          <h2
            className={`text-[#032C48] mb-8 text-start border-s-4 border-[#F15F22] ps-3.5 sm:ps-4 rtl:border-r-4 rtl:pr-3.5 rtl:sm:pr-4 ltr:border-l-4 ltr:pl-3.5 ltr:sm:pl-4 ${
              isRTL
                ? "font-cairo text-2xl sm:text-3xl font-black font-[900] leading-[1.42] sm:leading-[1.38]"
                : "font-heading uppercase tracking-tight text-xl sm:text-2xl font-bold leading-snug"
            }`}
          >
            <span className="block">
              {mainTitle}
            </span>
          </h2>

          {/* 4 Points: Arranged in 2 lines (2x2 grid) on mobile */}
          <div className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-6 sm:gap-y-8">
            {points.map((pt, idx) => {
              const IconComponent = pt.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center">
                  {/* Circular Light-Blue Badge */}
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#8faec4] flex items-center justify-center text-white mb-2.5 sm:mb-3 shadow-xs shrink-0">
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white stroke-[2.2]" />
                  </div>
                  <h3
                    className={`font-bold text-[#032C48] mb-1 sm:mb-1.5 ${
                      isRTL
                        ? "font-cairo text-sm sm:text-base"
                        : "uppercase tracking-wider text-xs sm:text-sm"
                    }`}
                  >
                    {pt.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed font-normal">
                    {pt.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop View (lg+):
            Left Column: Vertical B&W Photo of family future in Spain (height matches text next to it)
            Right Column: Big Title in Cairo font + 2x2 Grid with circular light-blue icons */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-10 xl:gap-14 items-stretch">
          {/* Text Column: Order 1 (Left in English LTR, Right in Arabic RTL) */}
          <div className="lg:col-span-8 xl:col-span-8 order-1 flex flex-col justify-between text-start">
            {/* Big Title matching screenshot with Cairo font for Arabic */}
            <h2
              className={`text-[#032C48] mb-8 xl:mb-10 text-start border-s-4 sm:border-s-[5px] border-[#F15F22] ps-4 sm:ps-5 rtl:border-r-4 rtl:sm:border-r-[5px] rtl:pr-4 rtl:sm:pr-5 ltr:border-l-4 ltr:sm:border-l-[5px] ltr:pl-4 ltr:sm:pl-5 ${
                isRTL
                  ? "font-cairo text-2xl xl:text-[34px] font-black font-[900] leading-[1.4] xl:leading-[1.4]"
                  : "font-heading uppercase tracking-tight text-2xl xl:text-[32px] font-bold leading-tight"
              }`}
            >
              <span className="block">
                {mainTitle}
              </span>
            </h2>

            {/* 4 Points in a 2x2 Grid on Desktop */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-8 xl:gap-x-12 xl:gap-y-10">
              {points.map((pt, idx) => {
                const IconComponent = pt.icon;
                return (
                  <div key={idx} className="flex flex-col text-start">
                    {/* Circular Light-Blue Badge matching screenshot */}
                    <div className="w-12 h-12 rounded-full bg-[#8faec4] flex items-center justify-center text-white mb-3.5 shadow-xs shrink-0">
                      <IconComponent className="w-6 h-6 text-white stroke-[2.2]" />
                    </div>
                    <h3
                      className={`font-bold text-[#032C48] mb-2 ${
                        isRTL
                          ? "font-cairo text-base xl:text-lg"
                          : "uppercase tracking-wider text-base xl:text-lg"
                      }`}
                    >
                      {pt.title}
                    </h3>
                    <p className="text-xs sm:text-[13.5px] xl:text-[14px] text-[#032C48]/75 leading-relaxed font-normal">
                      {pt.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Photo Column: Order 2 (Right in English LTR, Left in Arabic RTL) */}
          <div className="lg:col-span-4 xl:col-span-4 order-2 flex">
            <div className="w-full h-full overflow-hidden bg-neutral-100 shadow-none rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none">
              <img
                src="/images/why-us-family-future.webp"
                alt={isRTL ? "لماذا تختار كروس وورلد إسبانيا - حرية وأمان عائلي" : "Why Choose CrossWorld Spain - Family Freedom"}
                width="600"
                height="480"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.05] rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(WhyUsSection);
