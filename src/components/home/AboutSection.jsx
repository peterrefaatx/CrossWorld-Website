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
  const ctaText = isRTL ? "احجز استشارتك مع فريقنا" : "Book a Consultation with Our Team";

  return (
    <section
      id="about-crossworld"
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title}
      className="py-12 sm:py-16 lg:py-24 bg-[#E6F0F8] text-[#032C48] relative overflow-hidden font-opensans"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile View (< lg) */}
        <div className="lg:hidden flex flex-col">
          {/* Top Photo */}
          <div className="w-full aspect-[5/4] overflow-hidden bg-neutral-100 mb-6 sm:mb-8 rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none shadow-sm">
            <img
              src="/images/about-us-advisor-handshake.webp"
              alt={title}
              width="600"
              height="480"
              loading="lazy"
              className="w-full h-full object-cover object-center grayscale contrast-[1.05]"
            />
          </div>

          {/* Heading */}
          <div className="mb-4 sm:mb-5">
            <span className="inline-block text-xs sm:text-[13px] font-bold text-[#F15F22] tracking-wider uppercase mb-1 font-cairo">
              {isRTL ? "عن كروس وورلد" : "About CrossWorld"}
            </span>
            <h2
              className={`text-[#032C48] text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-start ${
                isRTL ? "font-cairo" : "font-heading uppercase"
              }`}
            >
              {title}
            </h2>
          </div>

          {/* Pure Text Editorial Paragraphs (Concise) */}
          <div className="space-y-3.5 text-xs sm:text-sm text-[#032C48]/85 leading-relaxed font-normal mb-6 text-start">
            {isRTL ? (
              <>
                <p>
                  <strong>كروس وورلد (CrossWorld)</strong> هي شركة استشارية متخصصة في تيسير الهجرة القانونية والاستقرار في إسبانيا، بخبرة تفوق 3 سنوات وأكثر من 100 ملف مكتمل. نُمثل الجسر الموثوق لعملائنا في <strong>مصر، دول الخليج، والشرق الأوسط</strong> نحو المنظومة الإسبانية، بالتنسيق مع شبكة معتمدة من نخبة الخبراء والمستشارين في <strong>مدريد، برشلونة، وكافة المقاطعات</strong>.
                </p>
                <p>
                  نُدير مسارات الإقامة والانتقال بمهنية متكاملة؛ تشمل <strong>إقامة العمل عن بعد (Digital Nomad Visa)</strong>، <strong>الإقامة غير الربحية (Non-Lucrative Visa)</strong>، قبولات وتأشيرات <strong>الدراسة في إسبانيا (Study in Spain)</strong>، واستخراج <strong>تأشيرة شنغن إسبانيا (Schengen Visa)</strong>، بالإضافة إلى تصاريح تسوية الأوضاع (Arraigo). نرافقك من الترجمة المحلفة وتجهيز المستندات وحتى استلام بطاقة الإقامة (TIE) لضمان انتقال آمن وسلس لك ولعائلتك.
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>CrossWorld</strong> is a premier immigration and relocation consultancy facilitating legal residency and settlement in Spain, backed by 3+ years of expertise and 100+ approved cases. We are the trusted bridge for clients across <strong>Egypt, the Gulf, and the Middle East</strong>, coordinating directly with accredited immigration specialists and advisors in <strong>Madrid, Barcelona, and nationwide</strong>.
                </p>
                <p>
                  We manage key relocation pathways tailored to your goals—including the <strong>Spain Digital Nomad Visa</strong>, <strong>Non-Lucrative Visa</strong>, <strong>Study in Spain & Student Visas</strong>, and <strong>Spain Schengen Visas</strong>, alongside residency regularization (Arraigo). From certified translations to administrative filing and TIE residency card delivery, we ensure a smooth, fully compliant move to Spain.
                </p>
              </>
            )}
          </div>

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

        {/* Desktop View (lg+) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-10 xl:gap-14 items-stretch">
          {/* Photo Column */}
          <div className="lg:col-span-4 xl:col-span-4 order-1 flex">
            <div className="w-full h-full overflow-hidden bg-neutral-100 shadow-sm rounded-tl-[7px] rounded-tr-[7px] rounded-br-[7px] rounded-bl-none">
              <img
                src="/images/about-us-advisor-handshake.webp"
                alt={title}
                width="600"
                height="480"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.05]"
              />
            </div>
          </div>

          {/* Text Column */}
          <div className="lg:col-span-8 xl:col-span-8 order-2 flex flex-col justify-between text-start py-2">
            <div>
              {/* Title */}
              <div className="mb-5 xl:mb-6">
                <span className="inline-block text-xs sm:text-[13px] font-bold text-[#F15F22] tracking-wider uppercase mb-1.5 font-cairo">
                  {isRTL ? "عن كروس وورلد" : "About CrossWorld"}
                </span>
                <h2
                  className={`text-[#032C48] text-2xl sm:text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-start ${
                    isRTL ? "font-cairo" : "font-heading uppercase"
                  }`}
                >
                  {title}
                </h2>
              </div>

              {/* Pure Editorial Text Paragraphs (Concise) */}
              <div className="space-y-4 xl:space-y-5 text-[15px] xl:text-[17px] text-[#032C48]/85 leading-relaxed xl:leading-loose font-normal mb-8">
                {isRTL ? (
                  <>
                    <p>
                      <strong>كروس وورلد (CrossWorld)</strong> هي شركة استشارية متخصصة في تيسير الهجرة القانونية والاستقرار في إسبانيا، بخبرة تفوق 3 سنوات وأكثر من 100 ملف مكتمل. نُمثل الجسر الموثوق لعملائنا في <strong>مصر، دول الخليج، والشرق الأوسط</strong> نحو المنظومة الإسبانية، بالتنسيق مع شبكة معتمدة من نخبة الخبراء والمستشارين في <strong>مدريد، برشلونة، وكافة المقاطعات</strong>.
                    </p>
                    <p>
                      نُدير مسارات الإقامة والانتقال بمهنية متكاملة؛ تشمل <strong>إقامة العمل عن بعد (Digital Nomad Visa)</strong>، <strong>الإقامة غير الربحية (Non-Lucrative Visa)</strong>، قبولات وتأشيرات <strong>الدراسة في إسبانيا (Study in Spain)</strong>، واستخراج <strong>تأشيرة شنغن إسبانيا (Schengen Visa)</strong>، بالإضافة إلى تصاريح تسوية الأوضاع (Arraigo). نرافقك من الترجمة المحلفة وتجهيز المستندات وحتى استلام بطاقة الإقامة (TIE) لضمان انتقال آمن وسلس لك ولعائلتك.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>CrossWorld</strong> is a premier immigration and relocation consultancy facilitating legal residency and settlement in Spain, backed by 3+ years of expertise and 100+ approved cases. We are the trusted bridge for clients across <strong>Egypt, the Gulf, and the Middle East</strong>, coordinating directly with accredited immigration specialists and advisors in <strong>Madrid, Barcelona, and nationwide</strong>.
                    </p>
                    <p>
                      We manage key relocation pathways tailored to your goals—including the <strong>Spain Digital Nomad Visa</strong>, <strong>Non-Lucrative Visa</strong>, <strong>Study in Spain & Student Visas</strong>, and <strong>Spain Schengen Visas</strong>, alongside residency regularization (Arraigo). From certified translations to administrative filing and TIE residency card delivery, we ensure a smooth, fully compliant move to Spain.
                    </p>
                  </>
                )}
              </div>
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
