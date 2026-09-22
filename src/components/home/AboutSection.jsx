import React, { memo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

function AboutSection() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const ArrowIcon = isRTL ? ChevronLeft : ChevronRight;

  return (
    <section
      id="about-crossworld"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label="About CrossWorld"
      className={`py-10 sm:py-16 lg:py-20 bg-[#032C48] text-white relative overflow-hidden ${isRTL ? "font-baloo" : "font-roboto"
        }`}
    >
      {/* Subtle Ambient Glow & Watermark */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-20 right-1/4 w-[500px] h-[350px] rounded-full blur-3xl opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(241, 95, 34, 0.20) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-10 w-[450px] h-[300px] rounded-full blur-3xl opacity-15"
          style={{
            background:
              "radial-gradient(circle, rgba(179, 222, 226, 0.15) 0%, transparent 70%)",
          }}
        />
        <div className="absolute -bottom-24 -right-24 rtl:-left-24 rtl:right-auto w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] lg:w-[700px] lg:h-[700px] opacity-[0.05] pointer-events-none select-none">
          <img
            src="/images/logostencil.svg"
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-12 xl:gap-16 items-stretch">
          {/* Photo Column: Preserves portrait aspect ratio (3:4) so the man fully appears while matching text height */}
          <div className="col-span-4 sm:col-span-4 lg:col-span-4 rtl:order-1 ltr:order-1 lg:ltr:order-2 flex justify-center rtl:lg:justify-start ltr:lg:justify-end items-stretch">
            <div className="relative h-full aspect-[3/4] max-h-full max-w-full overflow-hidden shadow-xl lg:shadow-2xl group bg-neutral-900 rounded-none border border-white/20">
              <img
                src="/images/about-luxury-gentleman-bw.jpg"
                alt={isRTL ? "كروس وورلد - استشارات وإرشاد قانوني احترافي في إسبانيا" : "CrossWorld Spain - Legal Immigration & Relocation Counsel"}
                loading="lazy"
                className="w-full h-full object-cover object-top contrast-[1.03] brightness-[1.02] group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              {/* Subtle Ambient Vignette Overlay (Softened for light B&W aesthetic) */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/15 pointer-events-none" />
            </div>
          </div>

          {/* Text Column: Positioned on the Left in RTL, Right side on Mobile English (8 cols on mobile, 8 on lg) */}
          <div className="col-span-8 sm:col-span-8 lg:col-span-8 rtl:order-2 ltr:order-2 lg:ltr:order-1 flex flex-col justify-center lg:min-h-[280px]">
            {isRTL ? (
              <div className="text-right text-xs sm:text-base lg:text-[18px] xl:text-[19px] text-white/95 leading-relaxed sm:leading-loose font-normal space-y-2.5 sm:space-y-5">
                <div className="mb-2 sm:mb-5">
                  <h2 className="text-lg sm:text-2xl lg:text-[32px] font-bold text-white tracking-tight leading-tight font-cairo">
                    من نحن
                  </h2>
                  <div className="h-0.5 sm:h-1 w-8 sm:w-12 bg-[#F15F22] mt-1.5 sm:mt-3 rounded-none" />
                </div>

                <p className="leading-relaxed sm:leading-loose text-white/95 text-[11px] sm:text-base">
                  شركة متخصصة في تيسير الانتقال والاستقرار في إسبانيا بخبرة تتجاوز 3 سنوات وأكثر من 100 ملف مكتمل. ننسق كافة الإجراءات القانونية، العقارية، وتأسيس الشركات عبر شبكة معتمدة من المحامين والخبراء، لنضمن لك خطة واضحة ومتابعة دقيقة لكل خطوة حتى استقرارك التام.
                </p>

                <div className="pt-1 sm:pt-2 flex justify-start">
                  <Link
                    to={`/${currentLang}/contact`}
                    className="inline-flex items-center gap-1.5 sm:gap-2 text-white hover:text-[#F15F22] font-semibold text-xs sm:text-base transition-colors group"
                  >
                    <span>
                      تواصل مع فريقنا القانوني
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F15F22] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-left text-xs sm:text-base lg:text-[18px] xl:text-[19px] text-white/95 leading-relaxed sm:leading-loose font-normal space-y-2.5 sm:space-y-5">
                <div className="mb-2 sm:mb-5">
                  <h2 className="text-lg sm:text-2xl lg:text-[32px] font-bold text-white tracking-tight leading-tight font-heading">
                    About Us
                  </h2>
                  <div className="h-0.5 sm:h-1 w-8 sm:w-12 bg-[#F15F22] mt-1.5 sm:mt-3 rounded-none" />
                </div>

                <p className="leading-relaxed sm:leading-loose text-white/95 text-[11px] sm:text-base">
                  A premier firm dedicated to seamless relocation and settlement in Spain. With over 3 years of experience and 100+ completed cases, we coordinate residency, legal procedures, and real estate through an accredited network of lawyers and experts—giving you complete clarity and support until you are fully settled.
                </p>

                <div className="pt-1 sm:pt-2 flex justify-start">
                  <Link
                    to={`/${currentLang}/contact`}
                    className="inline-flex items-center gap-1.5 sm:gap-2 text-white hover:text-[#F15F22] font-semibold text-xs sm:text-base transition-colors group"
                  >
                    <span>
                      Get in Touch With Us
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F15F22] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(AboutSection);
