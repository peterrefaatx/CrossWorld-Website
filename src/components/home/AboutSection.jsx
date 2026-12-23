import React, { memo } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

function AboutSection() {
  const { i18n } = useTranslation();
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
      className="py-16 sm:py-20 lg:py-24 bg-[#F8FAFB] text-[#032C48] relative overflow-hidden border-t border-[#E2E8F0]"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Mobile View (< lg) */}
        <div className="lg:hidden flex flex-col">
          {/* Top Photo */}
          <div className="w-full aspect-[5/4] overflow-hidden bg-[#EEF4F8] mb-6 sm:mb-8 rounded-lg">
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
          <div className="mb-4 sm:mb-5 space-y-2.5">
            <h2
              className={`text-[#032C48] text-2xl sm:text-[26px] font-bold tracking-[-0.01em] leading-tight text-start ${
                isRTL ? "font-cairo" : "font-heading"
              }`}
            >
              {title}
            </h2>
            <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
          </div>

          {/* Pure Text Editorial Paragraphs (Concise) */}
          <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed font-normal mb-6 text-start">
            {isRTL ? (
              <>
                <p>
                  كروس وورلد (CrossWorld) هي شركة استشارية متخصصة في تنظيم ملفات الهجرة والإقامة القانونية في إسبانيا، بخبرة تفوق 3 سنوات وأكثر من 100 ملف مقبول. نساعد عملاءنا من مصر ودول الخليج والشرق الأوسط في التعامل مع كافة الإجراءات الإدارية الإسبانية، بالتنسيق المباشر مع مستشارين ومختصين معتمدين في مدريد وبرشلونة وبقية المقاطعات الإسبانية.
                </p>
                <p>
                  ندير مسارات الإقامة والانتقال حسب وضعك القانوني الفعلي، وتشمل إقامة العمل عن بعد، والإقامة غير الربحية، وقبولات وتأشيرات الدراسة في إسبانيا، وتأشيرة شنغن من مصر، إلى جانب تصاريح تسوية الأوضاع القانونية (Arraigo). نتابع معك الترجمة المحلفة ومراجعة وفحص كافة المستندات الرسمية وتقديم الطلب القانوني النهائي وحتى استلام بطاقة الإقامة (TIE) في إسبانيا لك ولعائلتك.
                </p>
              </>
            ) : (
              <>
                <p>
                  CrossWorld advises individuals and families relocating to Spain from Egypt, the Gulf, and the Middle East, backed by 3+ years of practice and 100+ approved residency cases. Our team coordinates your paperwork directly with accredited immigration specialists and local legal advisors in Madrid, Barcelona, and across all other Spanish provinces.
                </p>
                <p>
                  We handle Digital Nomad, Non-Lucrative, university and vocational student visas, and Schengen travel applications from Egypt, alongside legal residency regularization under current Spanish Arraigo rules. From official sworn translations to thorough document checks, formal administrative filing, and final local TIE residency card pickup, we guide your entire application across Madrid and Spain cleanly.
                </p>
              </>
            )}
          </div>

          {/* CTA Link */}
          <div className="flex justify-start">
            <Link
              to={`/${currentLang}/contact/`}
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
            <div className="w-full h-full overflow-hidden bg-[#EEF4F8] rounded-lg">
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
              <div className="mb-5 xl:mb-6 space-y-2.5">
                <h2
                  className={`text-[#032C48] text-2xl sm:text-[26px] xl:text-[30px] font-bold tracking-[-0.01em] leading-tight text-start ${
                    isRTL ? "font-cairo" : "font-heading"
                  }`}
                >
                  {title}
                </h2>
                <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
              </div>

              {/* Pure Editorial Text Paragraphs (Concise) */}
              <div className="space-y-4 xl:space-y-5 text-[15px] xl:text-[17px] text-[#032C48]/85 leading-relaxed xl:leading-loose font-normal mb-8">
                {isRTL ? (
                  <>
                    <p>
                      كروس وورلد (CrossWorld) هي شركة استشارية متخصصة في تنظيم ملفات الهجرة والإقامة القانونية في إسبانيا، بخبرة تفوق 3 سنوات وأكثر من 100 ملف مقبول. نساعد عملاءنا من مصر ودول الخليج والشرق الأوسط في التعامل مع كافة الإجراءات الإدارية الإسبانية، بالتنسيق المباشر مع مستشارين ومختصين معتمدين في مدريد وبرشلونة وبقية المقاطعات الإسبانية.
                    </p>
                    <p>
                      ندير مسارات الإقامة والانتقال حسب وضعك القانوني الفعلي، وتشمل إقامة العمل عن بعد، والإقامة غير الربحية، وقبولات وتأشيرات الدراسة في إسبانيا، وتأشيرة شنغن من مصر، إلى جانب تصاريح تسوية الأوضاع القانونية (Arraigo). نتابع معك الترجمة المحلفة ومراجعة وفحص كافة المستندات الرسمية وتقديم الطلب القانوني النهائي وحتى استلام بطاقة الإقامة (TIE) في إسبانيا لك ولعائلتك.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      CrossWorld advises individuals and families relocating to Spain from Egypt, the Gulf, and the Middle East, backed by 3+ years of practice and 100+ approved residency cases. Our team coordinates your paperwork directly with accredited immigration specialists and local legal advisors in Madrid, Barcelona, and across all other Spanish provinces.
                    </p>
                    <p>
                      We handle Digital Nomad, Non-Lucrative, university and vocational student visas, and Schengen travel applications from Egypt, alongside legal residency regularization under current Spanish Arraigo rules. From official sworn translations to thorough document checks, formal administrative filing, and final local TIE residency card pickup, we guide your entire application across Madrid and Spain cleanly.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* CTA Link */}
            <div className="pt-4 border-t border-[#E2E8F0] flex justify-start">
              <Link
                to={`/${currentLang}/contact/`}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#032C48] hover:text-[#C2410C] transition-colors group select-none"
              >
                <span>{ctaText}</span>
                <ArrowIcon className="w-4 h-4 text-[#F15F22] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(AboutSection);
