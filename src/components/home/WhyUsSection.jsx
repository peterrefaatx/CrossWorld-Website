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
      : "Your trusted legal advisor for residency and settlement in Spain",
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
          : "Honest legal review of your file before filing, with clear conditions.",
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
          ? "نجهز ملف إقامتك ليحفظ حقوق أسرتك ويمنحك حرية الحركة والتجديد القانوني المستمر داخل أوروبا."
          : "Your application covers European Schengen travel, spouse and child visas, and long-term residency renewals.",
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
      className="py-16 sm:py-20 lg:py-24 bg-white relative overflow-hidden border-t border-[#E2E8F0]"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-stretch">
          {/* Text Column */}
          <div className="lg:col-span-8 order-2 lg:order-1 flex flex-col justify-between gap-8 text-start">
            <div className="space-y-3">
              <h2
                className={`text-[#032C48] text-2xl sm:text-[26px] xl:text-[30px] font-bold leading-[1.35] tracking-[-0.01em] ${
                  isRTL ? "font-cairo" : "font-heading"
                }`}
                style={{ textWrap: "balance" }}
              >
                {mainTitle}
              </h2>
              <div className="h-[3px] w-10 bg-[#F15F22] rounded-lg" aria-hidden="true" />
            </div>

            {/* 4 Points in borderless tonal wells (zero side-tabs, zero circular washed discs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              {points.map((pt, idx) => {
                const IconComponent = pt.icon;
                return (
                  <div
                    key={pt.title}
                    className={`p-5 sm:p-6 rounded-lg space-y-3 ${
                      idx === 0 || idx === 3 ? "bg-[#F8FAFC]" : "bg-[#EEF4F8]"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-white text-[#F15F22] flex items-center justify-center shrink-0">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <h3
                        className={`font-bold text-[#032C48] text-base leading-snug ${
                          isRTL ? "font-cairo" : "font-heading"
                        }`}
                      >
                        {pt.title}
                      </h3>
                      <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
                        {pt.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Photo Column (borderless rounded-lg, zero overlays) */}
          <div className="lg:col-span-4 order-1 lg:order-2 flex">
            <div className="w-full aspect-[5/4] lg:aspect-auto lg:h-full overflow-hidden bg-[#EEF4F8] rounded-lg">
              <img
                src="/images/why-us-family-future.webp"
                alt={
                  isRTL
                    ? "لماذا تختار كروس وورلد - حرية وأمان عائلي"
                    : "Why Choose CrossWorld - Family Freedom"
                }
                width="600"
                height="480"
                loading="lazy"
                className="w-full h-full object-cover object-center grayscale contrast-[1.05]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(WhyUsSection);
