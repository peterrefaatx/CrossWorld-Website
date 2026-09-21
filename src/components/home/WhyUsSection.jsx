import React, { memo } from "react";
import { useTranslation } from "react-i18next";

function WhyUsSection() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar";

  const footnotes = [
    {
      num: t("whyUs.footnote1.num"),
      title: t("whyUs.footnote1.title"),
      desc: t("whyUs.footnote1.desc"),
    },
    {
      num: t("whyUs.footnote2.num"),
      title: t("whyUs.footnote2.title"),
      desc: t("whyUs.footnote2.desc"),
    },
    {
      num: t("whyUs.footnote3.num"),
      title: t("whyUs.footnote3.title"),
      desc: t("whyUs.footnote3.desc"),
    },
    {
      num: t("whyUs.footnote4.num"),
      title: t("whyUs.footnote4.title"),
      desc: t("whyUs.footnote4.desc"),
    },
  ];

  return (
    <section
      id="why-us"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={t("whyUs.badge")}
      className={`py-20 sm:py-28 lg:py-32 bg-[#F8FAFB] relative overflow-hidden ${
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Full Section Editorial Grid: Full Text Area + 4 Principles alongside the Vertical B&W Picture on the Left */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-stretch">
          
          {/* Right Column (in RTL): Complete Text Content Area */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between text-right rtl:text-right ltr:text-left order-1 rtl:lg:order-1 ltr:lg:order-2">
            <div>
              {/* The Editorial Quote */}
              <blockquote className="text-lg sm:text-xl md:text-2xl lg:text-[25px] xl:text-[27px] font-bold text-[#032C48] leading-[1.38] sm:leading-[1.42] lg:leading-[1.45] rtl:leading-[1.40] sm:rtl:leading-[1.45] lg:rtl:leading-[1.50] tracking-tight rtl:font-baloo">
                {t("whyUs.quote")}
              </blockquote>

              {/* Signoff */}
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#032C48]/55 uppercase mt-5 sm:mt-6 flex items-center gap-3">
                <span className="h-px w-8 bg-[#032C48]/20 inline-block" />
                <span>{t("whyUs.signoff")}</span>
              </p>
            </div>

            {/* The 4 Principles Area with Darker Background */}
            <div className="mt-8 sm:mt-10 p-6 sm:p-8 lg:p-8 bg-[#EAEFF3] transition-all duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                {footnotes.map((fn, idx) => (
                  <div key={idx} className="group flex flex-col justify-start">
                    <span className="text-xs font-mono font-bold tracking-widest text-[#F15F22] mb-2.5 transition-transform duration-200 group-hover:-translate-y-0.5">
                      {fn.num}
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors mb-1.5 leading-snug">
                      {fn.title}
                    </h4>
                    <p className="text-xs sm:text-[13.5px] text-[#032C48]/75 leading-relaxed">
                      {fn.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Left Column (in RTL & LTR): Vertical B&W Peacemaker / Sanctuary Sculpture */}
          <div className="lg:col-span-5 xl:col-span-5 flex order-2 rtl:lg:order-2 ltr:lg:order-1">
            <div className="relative w-full h-full min-h-[460px] sm:min-h-[520px] lg:min-h-full overflow-hidden shadow-2xl group bg-neutral-900 flex flex-col">
              <img
                src="/images/why-us-peacemaker.jpg"
                alt="CrossWorld Standards"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.08] brightness-[0.98] group-hover:scale-105 transition-transform duration-700 ease-out flex-1"
              />
              {/* Subtle Atmospheric Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none" />

              {/* Minimalist Editorial Watermark */}
              <div className="absolute bottom-5 inset-x-5 flex items-end text-white/90 text-xs font-mono tracking-widest uppercase">
                <span className="font-bold">CrossWorld</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default memo(WhyUsSection);
