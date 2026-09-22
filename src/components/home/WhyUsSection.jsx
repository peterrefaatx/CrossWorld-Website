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
      className={`py-10 sm:py-20 lg:py-32 bg-[#F8FAFB] relative overflow-hidden ${
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Full Section Editorial Grid: Full Text Area + 4 Principles alongside the Vertical B&W Picture on the Left */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 items-stretch">
          
          {/* Right Column (in RTL): Complete Text Content Area */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between text-right rtl:text-right ltr:text-left order-1 rtl:lg:order-1 ltr:lg:order-2">
            {/* Top Row: Title, Quote & Sculpture Photo Side-by-Side on Mobile */}
            <div className="flex gap-3 sm:gap-5 items-stretch">
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  {/* Section Tag Badge - refined pill placed in front of pic above caption */}
                  <div className="mb-2 sm:mb-3.5 lg:mb-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wide bg-[#032C48]/8 text-[#032C48] border border-[#032C48]/15 font-cairo shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22]" />
                      {t("whyUs.title", isRTL ? "لماذا نحن" : "Why Us")}
                    </span>
                  </div>

                  {/* The Editorial Quote (caption) */}
                  <blockquote className="text-sm sm:text-lg md:text-xl lg:text-[25px] xl:text-[27px] font-bold text-[#032C48] leading-snug sm:leading-[1.42] lg:leading-[1.45] rtl:leading-snug sm:rtl:leading-[1.45] lg:rtl:leading-[1.50] tracking-tight rtl:font-baloo">
                    {t("whyUs.quote")}
                  </blockquote>
                </div>

                {/* Signoff */}
                <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#032C48]/55 uppercase mt-2.5 sm:mt-6 flex items-center gap-2 sm:gap-3">
                  <span className="h-px w-6 sm:w-8 bg-[#032C48]/20 inline-block" />
                  <span>{t("whyUs.signoff")}</span>
                </p>
              </div>

              {/* Compact Picture next to Quote on Mobile (hidden on lg where full sidebar shows) */}
              <div className="lg:hidden w-24 sm:w-32 shrink-0 rounded-[2px] overflow-hidden bg-neutral-900 relative shadow-md self-stretch flex flex-col">
                <img
                  src="/images/why-us-peacemaker.jpg"
                  alt="CrossWorld Standards"
                  loading="lazy"
                  className="w-full h-full object-cover object-center grayscale contrast-[1.08] brightness-[0.98] flex-1"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>

            {/* The 4 Principles Area with Darker Background - 2 Lines (2x2 Grid) */}
            <div className="mt-5 sm:mt-8 lg:mt-10 p-3.5 sm:p-6 lg:p-8 bg-[#EAEFF3] transition-all duration-300">
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8">
                {footnotes.map((fn, idx) => (
                  <div key={idx} className="group flex flex-col justify-start">
                    <span className="text-[11px] sm:text-xs font-mono font-bold tracking-widest text-[#F15F22] mb-1 sm:mb-2 transition-transform duration-200 group-hover:-translate-y-0.5">
                      {fn.num}
                    </span>
                    <h4 className="text-xs sm:text-base lg:text-lg font-bold text-[#032C48] group-hover:text-[#F15F22] transition-colors mb-1 sm:mb-1.5 leading-snug">
                      {fn.title}
                    </h4>
                    <p className="text-[10.5px] sm:text-xs lg:text-[13.5px] text-[#032C48]/75 leading-relaxed">
                      {fn.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Left Column (in RTL & LTR): Vertical B&W Peacemaker / Sanctuary Sculpture (Desktop full-height) */}
          <div className="hidden lg:flex lg:col-span-5 xl:col-span-5 order-2 rtl:lg:order-2 ltr:lg:order-1">
            <div className="relative w-full h-full min-h-[520px] overflow-hidden shadow-xl lg:shadow-2xl group bg-neutral-900 flex flex-col">
              <img
                src="/images/why-us-peacemaker.jpg"
                alt="CrossWorld Standards"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.08] brightness-[0.98] group-hover:scale-105 transition-transform duration-700 ease-out flex-1"
              />
              {/* Subtle Atmospheric Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default memo(WhyUsSection);
