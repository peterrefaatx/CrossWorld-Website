import React, { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Mail, MapPin, Clock } from "lucide-react";
import { CONTACT } from "@/config/constants";

// Official brand vector icons matching the rest of the site
const InstagramIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.225.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const FacebookGroupIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
  </svg>
);

// Official payment vector badges
const VisaCardIcon = ({ className = "h-5 w-auto" }) => (
  <svg className={className} viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Visa">
    <rect width="36" height="24" rx="4" fill="#FFFFFF" />
    <path d="M15.42 16.5H13.2L14.58 7.5H16.8L15.42 16.5Z" fill="#1434CB" />
    <path d="M22.58 7.7C22.12 7.52 21.38 7.34 20.46 7.34C18.16 7.34 16.54 8.56 16.52 10.3C16.5 11.6 17.66 12.32 18.54 12.76C19.44 13.2 19.74 13.48 19.74 13.88C19.74 14.48 19.02 14.76 18.34 14.76C17.38 14.76 16.82 14.62 16.08 14.28L15.7 14.1L15.34 16.32C15.96 16.6 17.1 16.84 18.28 16.86C20.72 16.86 22.32 15.66 22.34 13.8C22.36 12.72 21.66 11.9 20.24 11.2C19.38 10.76 18.84 10.5 18.84 9.98C18.84 9.52 19.34 9.04 20.4 9.04C21.24 9.04 21.84 9.22 22.3 9.42L22.58 9.56L22.92 7.7H22.58Z" fill="#1434CB" />
    <path d="M25.7 13.24L26.68 7.5H24.62C24.2 7.5 23.84 7.74 23.68 8.12L20.24 16.5H22.58L23.04 15.24H25.92L26.18 16.5H28.24L25.7 13.24ZM23.68 13.52L24.88 10.22L25.56 13.52H23.68Z" fill="#1434CB" />
    <path d="M12.02 7.5L9.84 13.66L9.6 12.44C9.18 11.02 7.84 9.5 6.4 8.74L8.4 16.5H10.74L14.36 7.5H12.02Z" fill="#1434CB" />
    <path d="M7.8 7.5H4.2L4.16 7.68C6.98 8.4 9.28 10.36 10.04 12.44L9.24 8.36C9.1 7.78 8.68 7.52 7.8 7.5Z" fill="#ECA72C" />
  </svg>
);

const MasterCardIcon = ({ className = "h-5 w-auto" }) => (
  <svg className={className} viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mastercard">
    <rect width="36" height="24" rx="4" fill="#FFFFFF" />
    <circle cx="14" cy="12" r="7" fill="#EB001B" />
    <circle cx="22" cy="12" r="7" fill="#F79E1B" />
    <path d="M18 6.78a6.98 6.98 0 0 1 2.5 5.22c0 2.15-.97 4.07-2.5 5.22a6.98 6.98 0 0 1-2.5-5.22c0-2.15.97-4.07 2.5-5.22z" fill="#FF5F00" />
  </svg>
);

function Footer() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const ArrowHeadIcon = isRTL ? ChevronLeft : ChevronRight;

  const isContactPage = location.pathname.includes("/contact");
  const isLegalPage = location.pathname.includes("/privacy") || location.pathname.includes("/refund");
  const showPreFooterCTA = !isContactPage && !isLegalPage;

  const residencies = [
    {
      title: t("services.digitalNomad.title", "الإقامة للرحل الرقميين"),
      path: `/${currentLang}/nomadas-digitales/`,
      tag: isRTL ? "عن بُعد" : "Remote",
    },
    {
      title: t("services.nonLucrativa.title", "الإقامة غير الربحية"),
      path: `/${currentLang}/non-lucrativa/`,
      tag: isRTL ? "دخل سلبي" : "Passive",
    },
    {
      title: t("services.arraigoSociolaboral.title", "تسوية الوضع بالعمل"),
      path: `/${currentLang}/arraigo-sociolaboral/`,
    },
    {
      title: t("services.arraigoSocioformativo.title", "التكوين المهني والدراسة"),
      path: `/${currentLang}/arraigo-socioformativo/`,
    },
    {
      title: t("services.arraigoSegunda.title", "استعادة الإقامة"),
      path: `/${currentLang}/arraigo-segunda-oportunidad/`,
    },
  ];

  const otherServices = [
    {
      title: t("services.schengenVisa.title", isRTL ? "تأشيرة شنجن (مصر 🇪🇬)" : "Schengen Visa (Egypt)"),
      path: `/${currentLang}/schengen-visa-egypt/`,
    },
    {
      title: t("services.studySpain.title", isRTL ? "الدراسة وتأشيرة الطالب" : "Study in Spain"),
      path: `/${currentLang}/estudiar-en-espana/`,
    },
    {
      title: t("services.formacionProfesional.title", isRTL ? "التكوين المهني (FP)" : "Vocational Training (FP)"),
      path: `/${currentLang}/formacion-profesional/`,
    },
  ];

  const quickLinks = [
    { label: t("nav.home", isRTL ? "الرئيسية" : "Home"), path: `/${currentLang}/` },
    { label: t("nav.news", isRTL ? "الأخبار والمقالات" : "News & Articles"), path: `/${currentLang}/articles/` },
    { label: t("nav.contact", isRTL ? "تواصل معنا" : "Contact"), path: `/${currentLang}/contact/` },
    { label: isRTL ? "سياسة الخصوصية" : "Privacy Policy", path: `/${currentLang}/privacy-policy/`, rel: "nofollow" },
    { label: isRTL ? "سياسة الاسترجاع" : "Refund Policy", path: `/${currentLang}/refund-policy/`, rel: "nofollow" },
  ];

  return (
    <>
      {/* Pre-Footer Navy Blue CTA */}
      {showPreFooterCTA && (
        <section
          id="pre-footer-cta"
          dir={isRTL ? "rtl" : "ltr"}
          aria-label={isRTL ? "إستشارة مجانية" : "Free Consultation"}
          className={`bg-[#032C48] text-white py-14 sm:py-16 lg:py-20 relative overflow-hidden ${
            isRTL ? "font-baloo" : "font-roboto"
          }`}
        >
          {/* Subtle Ambient Brand Glow */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div
              className="absolute -top-24 right-1/4 w-[500px] h-[350px] rounded-full blur-3xl opacity-20"
              style={{
                background: "radial-gradient(circle, rgba(241, 95, 34, 0.25) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute bottom-0 left-10 w-[450px] h-[350px] rounded-full blur-3xl opacity-20"
              style={{
                background: "radial-gradient(circle, rgba(179, 222, 226, 0.2) 0%, transparent 70%)",
              }}
            />
          </div>

          {/* Logo Stencil Watermark */}
          <div
            className="absolute -bottom-14 -right-14 rtl:-left-14 rtl:right-auto sm:top-1/2 sm:-translate-y-1/2 sm:-right-10 sm:rtl:-left-10 sm:rtl:right-auto w-64 h-64 sm:w-80 sm:h-80 lg:w-[420px] lg:h-[420px] pointer-events-none select-none z-0 opacity-15"
            aria-hidden="true"
          >
            <img
              src="/images/logostencil.svg"
              alt=""
              width="420"
              height="420"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col lg:flex-row items-center lg:justify-start gap-6 sm:gap-8 lg:gap-20 xl:gap-28 text-center rtl:lg:text-right ltr:lg:text-left">
              <div className="max-w-2xl">
                <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight mb-2 sm:mb-3 ${isRTL ? "font-cairo" : "font-roboto"}`}>
                  {isRTL ? "احصل على إستشارة مجانية" : "Get a free Consultation"}
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  {isRTL
                    ? "ابقَ على تواصل معنا للحصول على آخر الأخبار والعروض الخاصة."
                    : "Stay in touch with us to get latest news and special offers."}
                </p>
              </div>

              <div className="flex-shrink-0">
                <Link
                  to={`/${currentLang}/contact`}
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-[7px] bg-white text-[#032C48] hover:bg-[#F15F22] hover:text-white font-bold text-sm sm:text-base shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 group focus:outline-none"
                >
                  <span>{isRTL ? "إستشارة مجانية" : "Free Consultation"}</span>
                  <ArrowHeadIcon className="w-4 h-4 text-[#F15F22] group-hover:text-white transition-colors" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Light Footer */}
      <footer
        dir={isRTL ? "rtl" : "ltr"}
        aria-label="Footer"
        className={`bg-[#E8EFF5] text-[#032C48] border-t border-[#032C48]/10 relative overflow-hidden ${
          isRTL ? "font-baloo" : "font-roboto"
        }`}
      >
      {/* Subtle Ambient Brand Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-32 right-1/4 w-[600px] h-[400px] rounded-full blur-3xl opacity-30"
          style={{
            background: "radial-gradient(circle, rgba(241, 95, 34, 0.1) 0%, rgba(241, 95, 34, 0) 70%)",
          }}
        />
        <div
          className="absolute -bottom-40 left-10 w-[500px] h-[500px] rounded-full blur-3xl opacity-40"
          style={{
            background: "radial-gradient(circle, rgba(3, 44, 72, 0.08) 0%, rgba(3, 44, 72, 0) 70%)",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-12 sm:pt-16 pb-12 sm:pb-16">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-12 xl:gap-16">
          {/* Column 1: Brand & Headquarters */}
          <div className="w-full lg:w-4/12 xl:w-[32%] flex flex-col justify-between space-y-6 shrink-0">
            <div>
              <Link to={`/${currentLang}`} className="inline-flex items-center gap-3 mb-5">
                <img
                  src="/images/logofooter.svg"
                  alt="CrossWorld"
                  width="180"
                  height="44"
                  className="h-9 sm:h-11 w-auto object-contain hover:opacity-90 transition-opacity"
                />
              </Link>
              <p className="text-sm text-[#032C48]/75 leading-relaxed max-w-md mb-6">
                {t(
                  "footer.description",
                  "مكتب إستشارات قانونية وخدمات هجرة متكاملة للإقامة والانتقال إلى إسبانيا من مدريد إلى جميع أنحاء العالم. نرافقك في كافة الإجراءات الرسمية."
                )}
              </p>

              {/* Office & Madrid Details */}
              <div className="space-y-2.5 text-xs sm:text-sm text-[#032C48]/75">
                <a
                  href={CONTACT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 group hover:text-[#F15F22] transition-colors"
                  title={isRTL ? "عرض العنوان على خرائط Google" : "View on Google Maps"}
                >
                  <MapPin className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span className="leading-snug">{CONTACT.address}</span>
                </a>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#F15F22] shrink-0" />
                  <span>{isRTL ? CONTACT.workingHours : CONTACT.workingHoursEn}</span>
                </div>
              </div>
            </div>

            {/* Social Channels Minimal */}
            <div className="flex items-center gap-2 pt-2">
              <a
                href="https://www.instagram.com/crossworld.spain"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-full bg-white text-[#032C48]/75 hover:text-white hover:bg-[#F15F22] border border-[#032C48]/10 hover:border-[#F15F22] shadow-xs flex items-center justify-center transition-all duration-200 hover:scale-105"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/crossworldspain/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="w-9 h-9 rounded-full bg-white text-[#032C48]/75 hover:text-white hover:bg-[#F15F22] border border-[#032C48]/10 hover:border-[#F15F22] shadow-xs flex items-center justify-center transition-all duration-200 hover:scale-105"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/groups/808772868210091"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Group"
                title="Facebook Group"
                className="w-9 h-9 rounded-full bg-white text-[#032C48]/75 hover:text-white hover:bg-[#F15F22] border border-[#032C48]/10 hover:border-[#F15F22] shadow-xs flex items-center justify-center transition-all duration-200 hover:scale-105"
              >
                <FacebookGroupIcon className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                aria-label="Email"
                title={CONTACT.email}
                className="w-9 h-9 rounded-full bg-white text-[#032C48]/75 hover:text-white hover:bg-[#F15F22] border border-[#032C48]/10 hover:border-[#F15F22] shadow-xs flex items-center justify-center transition-all duration-200 hover:scale-105"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation Columns Container: 3 Symmetrical, Equal-Width Columns */}
          <div className="w-full lg:w-8/12 xl:w-[64%] grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 lg:gap-8">
            {/* Column 2: Residencies / الإقامات */}
            <div>
              <h3 className="text-xs font-mono font-bold tracking-widest text-[#032C48] uppercase mb-5">
                {t("footer.residencies", isRTL ? "الإقامات" : "Residencies")}
              </h3>
              <ul className="space-y-3 text-sm">
                {residencies.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.path}
                      className="group inline-flex items-center gap-2 text-[#032C48]/80 hover:text-[#F15F22] transition-colors duration-150"
                    >
                      <ArrowHeadIcon className="w-3.5 h-3.5 text-[#F15F22]/75 group-hover:text-[#F15F22] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform shrink-0" />
                      <span>{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Services / خدمات */}
            <div>
              <h3 className="text-xs font-mono font-bold tracking-widest text-[#032C48] uppercase mb-5">
                {t("footer.services", isRTL ? "خدمات" : "Services")}
              </h3>
              <ul className="space-y-3 text-sm">
                {otherServices.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.path}
                      className="group inline-flex items-center gap-2 text-[#032C48]/80 hover:text-[#F15F22] transition-colors duration-150"
                    >
                      <ArrowHeadIcon className="w-3.5 h-3.5 text-[#F15F22]/75 group-hover:text-[#F15F22] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform shrink-0" />
                      <span>{item.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Navigation & Standards / روابط سريعة */}
            <div>
              <h3 className="text-xs font-mono font-bold tracking-widest text-[#032C48] uppercase mb-5">
                {t("footer.quickLinks", isRTL ? "روابط سريعة" : "Quick Links")}
              </h3>
              <ul className="space-y-3 text-sm">
                {quickLinks.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      to={item.path}
                      rel={item.rel}
                      className="group inline-flex items-center gap-2 text-[#032C48]/80 hover:text-[#F15F22] transition-colors duration-150"
                    >
                      <ArrowHeadIcon className="w-3.5 h-3.5 text-[#F15F22]/75 group-hover:text-[#F15F22] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Colophon / Copyright Bar with Distinct Background */}
      <div className="relative z-10 bg-[#DDE6EE] py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#032C48]/90">
          <p className="text-center md:text-start font-semibold text-[#032C48]">
            © {new Date().getFullYear()} CrossWorld. {t("footer.rights", "جميع الحقوق محفوظة.")}
          </p>

          {/* Payment Badges (Visa & Mastercard) */}
          <div
            className="flex items-center gap-2"
            role="group"
            title={isRTL ? "وسائل الدفع المقبولة: فيزا وماستركارد" : "Accepted Payment Methods: Visa & Mastercard"}
            aria-label="Payment methods"
          >
            <VisaCardIcon className="h-6 sm:h-7 w-auto rounded transition-transform duration-200 hover:scale-105" />
            <MasterCardIcon className="h-6 sm:h-7 w-auto rounded transition-transform duration-200 hover:scale-105" />
          </div>

          <div className="flex items-center flex-wrap justify-center md:justify-end gap-3 sm:gap-6 font-medium">
            <Link
              to={`/${currentLang}/privacy-policy`}
              rel="nofollow"
              className="hover:text-[#F15F22] transition-colors"
            >
              {isRTL ? "سياسة الخصوصية" : "Privacy Policy"}
            </Link>
            <Link
              to={`/${currentLang}/refund-policy`}
              rel="nofollow"
              className="hover:text-[#F15F22] transition-colors"
            >
              {isRTL ? "سياسة الاسترجاع" : "Refund Policy"}
            </Link>
            <Link
              to={`/${currentLang}/contact`}
              className="hover:text-[#F15F22] transition-colors"
            >
              {t("nav.contact", "تواصل معنا")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}

export default memo(Footer);