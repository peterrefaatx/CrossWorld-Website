import React, { memo } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

function AboutSection() {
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
  const ArrowIcon = isRTL ? ChevronLeft : ChevronRight;

  const title = isRTL ? "من نحن" : "About Us";
  const description = isRTL
    ? "شركة استشارية متخصصة في تيسير الانتقال والاستقرار الشامل في إسبانيا بخبرة تتجاوز 3 سنوات وأكثر من 100 ملف مكتمل بنجاح. انطلقنا لنكون الجسر الموثوق بينك وبين المنظومة القانونية الإسبانية، وننسق كافة الإجراءات القانونية، العقارية، الضريبية وتأسيس الشركات عبر شبكة معتمدة من المحامين والخبراء في مدريد وكافة المقاطعات. نلتزم بتقديم خطة عمل واضحة ومتابعة دقيقة لكل تفاصيل ملفك، لنضمن لك ولعائلتك تجربة انتقال سلسة واستقراراً تاماً ومستقبلاً آمناً في إسبانيا."
    : "A premier advisory firm dedicated to seamless legal relocation and comprehensive settlement in Spain, backed by over 3 years of experience and 100+ successfully completed cases. We serve as your trusted bridge to the Spanish administrative and legal systems, coordinating residency, real estate, corporate establishment, and taxation through an accredited network of leading lawyers and experts across Madrid and nationwide. We provide tailored roadmaps and meticulous case management, ensuring a smooth, stress-free transition and lasting security for you and your family.";

  const ctaText = isRTL ? "تواصل مع فريقنا القانوني" : "Get in Touch With Us";

  return (
    <section
      id="about-crossworld"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title}
      className={`py-12 sm:py-16 lg:py-24 bg-[#E6F0F8] text-[#032C48] relative overflow-hidden ${
        isRTL ? "font-baloo" : "font-roboto"
      }`}
    >
      <div className="w-[80%] sm:w-[80%] lg:w-full max-w-7xl mx-auto px-0 sm:px-4 lg:px-8">
        {/* Mobile View (< lg):
            1. Photo at top in 5:4 aspect ratio with 3 rounded corners (7px, bottom-left sharp)
            2. Title with Cairo font for Arabic
            3. Description text
            4. CTA link */}
        <div className="lg:hidden flex flex-col">
          {/* Top Photo in 5:4 ratio on mobile, rounded 7px on 3 corners (bottom-left kept sharp) */}
          <div className="w-full aspect-[5/4] overflow-hidden bg-neutral-100 mb-6 sm:mb-8 rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none">
            <img
              src="/images/about-us-advisor-handshake.jpg"
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover object-center grayscale contrast-[1.05] rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none"
            />
          </div>

          {/* Big Title on Mobile with Cairo for Arabic */}
          <h2
            className={`text-[#032C48] mb-4 text-start ${
              isRTL
                ? "font-cairo text-2xl sm:text-3xl font-black font-[900] leading-[1.42] sm:leading-[1.38]"
                : "font-heading uppercase tracking-tight text-xl sm:text-2xl font-bold leading-snug"
            }`}
          >
            <span className={isRTL ? "block origin-right transform scale-y-[1.12] py-0.5" : "block"}>
              {title}
            </span>
          </h2>

          {/* Description text */}
          <p className="text-xs sm:text-base text-[#032C48]/80 leading-relaxed font-normal mb-6 text-start">
            {description}
          </p>

          {/* CTA Link */}
          <div className="flex justify-start">
            <Link
              to={`/${currentLang}/contact`}
              className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#F15F22] transition-colors group select-none"
            >
              <span>{ctaText}</span>
              <ArrowIcon className="w-4 h-4 text-[#F15F22] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Desktop View (lg+):
            Left Column: Vertical B&W Photo of advisor handshake (height matches text next to it)
            Right Column: Title in Cairo font + Description text + CTA link */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-10 xl:gap-14 items-stretch">
          {/* Photo Column: Order 1 (Left in English LTR, Right in Arabic RTL) */}
          <div className="lg:col-span-4 xl:col-span-4 order-1 flex">
            <div className="w-full h-full overflow-hidden bg-neutral-100 shadow-none rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none">
              <img
                src="/images/about-us-advisor-handshake.jpg"
                alt={title}
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.05] rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none"
              />
            </div>
          </div>

          {/* Text Column: Order 2 (Right in English LTR, Left in Arabic RTL) */}
          <div className="lg:col-span-8 xl:col-span-8 order-2 flex flex-col justify-between text-start py-2">
            <div>
              {/* Big Title matching Why Us section with Cairo font for Arabic */}
              <h2
                className={`text-[#032C48] mb-6 xl:mb-8 text-start ${
                  isRTL
                    ? "font-cairo text-2xl xl:text-[34px] font-black font-[900] leading-[1.4] xl:leading-[1.4]"
                    : "font-heading uppercase tracking-tight text-2xl xl:text-[32px] font-bold leading-tight"
                }`}
              >
                <span className={isRTL ? "block origin-right transform scale-y-[1.12] py-0.5" : "block"}>
                  {title}
                </span>
              </h2>

              {/* Editorial Description */}
              <p className="text-base sm:text-[17px] xl:text-[18px] text-[#032C48]/85 leading-relaxed sm:leading-loose font-normal mb-8">
                {description}
              </p>
            </div>

            {/* CTA Link */}
            <div className="pt-2 flex justify-start">
              <Link
                to={`/${currentLang}/contact`}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#F15F22] transition-colors group select-none"
              >
                <span>{ctaText}</span>
                <ArrowIcon className="w-4 h-4 text-[#F15F22] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(AboutSection);
