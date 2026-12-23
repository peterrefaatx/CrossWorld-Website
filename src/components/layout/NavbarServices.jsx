import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTranslation } from "react-i18next";

const stripFlagEmoji = (value = "") => value.replace(/\s*\uD83C\uDDEA\uD83C\uDDEC/g, "").trim();

// Navigation links generated from translations
const getNavLinks = (t, lang) => [
  { id: 'home', label: t("nav.home", "الرئيسية"), path: `/${lang}/` },
  {
    id: 'residencies',
    label: t("nav.residencies", "الإقامات"),
    megaMenu: [
      {
        label: t("services.digitalNomad.title", "إقامة الرحل الرقميين"),
        path: `/${lang}/nomadas-digitales/`,
      },
      {
        label: t("services.nonLucrativa.title", "الإقامة غير الربحية"),
        path: `/${lang}/non-lucrativa/`,
      },
      {
        label: t("services.arraigoSociolaboral.title", "Arraigo Sociolaboral"),
        path: `/${lang}/arraigo-sociolaboral/`,
      },
      {
        label: t("services.arraigoSocioformativo.title", "Arraigo Socioformativo"),
        path: `/${lang}/arraigo-socioformativo/`,
      },
      {
        label: t("services.arraigoSegunda.title", "Arraigo Segunda Oportunidad"),
        path: `/${lang}/arraigo-segunda-oportunidad/`,
      },
    ],
  },
  {
    id: 'services',
    label: t("nav.services", "خدمات"),
    megaMenu: [
      {
        label: t("services.studySpain.title", "الدراسة الجامعية"),
        path: `/${lang}/estudiar-en-espana/`,
      },
      {
        label: t("services.formacionProfesional.title", "التكوين المهني (FP)"),
        path: `/${lang}/formacion-profesional/`,
      },
      {
        label: lang === 'ar' ? 'الترجمة المحلفة وتوثيق المستندات' : 'Certified Translation & Legalization',
        path: `/${lang}/traduccion-jurada-legalizacion/`,
      },
      {
        label: stripFlagEmoji(t("services.schengenVisa.title", "تأشيرة شنجن (مصر)")),
        path: `/${lang}/schengen-visa-egypt/`,
      },
    ],
  },
  { id: 'news', label: t("nav.news", "الأخبار والمقالات"), path: `/${lang}/articles/` },
  { id: 'contact', label: t("nav.contact", "تواصل معنا"), path: `/${lang}/contact/` },
];

export default function NavbarServices() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");
  const navLinks = getNavLinks(t, currentLang);

  const location = useLocation();
  const navContainerRef = useRef(null);

  const isResidencyPage = Boolean(
    location.pathname.includes("nomadas-digitales") ||
    location.pathname.includes("non-lucrativa") ||
    location.pathname.includes("arraigo-")
  );

  const isServicesCategoryPage = Boolean(
    location.pathname.includes("estudiar-en-espana") ||
    location.pathname.includes("formacion-profesional") ||
    location.pathname.includes("traduccion-jurada-legalizacion") ||
    location.pathname.includes("schengen-visa-egypt")
  );

  const getInitialActiveCategory = useCallback(() => {
    if (isResidencyPage) return 'residencies';
    if (isServicesCategoryPage) return 'services';
    return null;
  }, [isResidencyPage, isServicesCategoryPage]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileOpenDropdown, setMobileOpenDropdown] = useState(getInitialActiveCategory());

  // Sync mobile dropdown state when service route changes
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileOpenDropdown(getInitialActiveCategory());
  }, [location.pathname, getInitialActiveCategory]);

  // Lock body scroll and close on Escape when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
      }
    };
    if (mobileOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!activeDropdown) return;
    const handleOutside = (e) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDropdown]);

  const toggleDropdown = useCallback((id) => {
    setActiveDropdown((prev) => (prev === id ? null : id));
  }, []);

  const toggleMobile = useCallback(() => setMobileOpen((prev) => !prev), []);

  const handleLinkClick = useCallback(() => {
    setActiveDropdown(null);
    setMobileOpen(false);
  }, []);

  return (
    <>
      <header
        role="banner"
        dir={isRTL ? "rtl" : "ltr"}
        className="fixed top-0 inset-x-0 z-50 bg-white/[0.98] border-b border-[#032C48]/10 shadow-[0_2px_12px_rgba(3,44,72,0.04)] transition-colors duration-200"
      >
        {/* Slim Signature Brand Accent Strip: Half Navy (#032C48) & Half Orange (#F15F22) */}
        <div className="w-full h-[2px] sm:h-[2.5px] flex select-none overflow-hidden" aria-hidden="true">
          <div className="w-1/2 h-full bg-[#032C48]" />
          <div className="w-1/2 h-full bg-[#F15F22]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between relative h-14 sm:h-16">
            
            {/* 1. Start Side: Clickable Logo with logofooter.svg */}
            <div className="flex items-center shrink-0 z-20">
              <Link
                to={`/${currentLang}/`}
                onClick={handleLinkClick}
                className="flex items-center gap-2 group"
                title="CrossWorld"
              >
                <img
                  src="/images/logofooter.svg"
                  alt="CrossWorld"
                  width="140"
                  height="32"
                  className="h-7 sm:h-8 w-auto object-contain hover:opacity-90 transition-opacity"
                />
              </Link>
            </div>

            {/* 2. Strictly Centered Desktop Navigation */}
            <nav ref={navContainerRef} aria-label="Services Navigation" className="hidden lg:flex items-center absolute left-1/2 -translate-x-1/2 z-10">
              <ul className="flex items-center gap-1 xl:gap-1.5">
                {navLinks.map((link) => {
                  const menuId = link.id || link.label;
                  if (link.megaMenu) {
                    const isMegaMenuActive = link.megaMenu.some(
                      (sub) => location.pathname === sub.path || location.pathname.startsWith(sub.path)
                    );
                    const isOpen = activeDropdown === menuId;
                    const isButtonActive = isMegaMenuActive || isOpen;

                    return (
                      <li
                        key={menuId}
                        className="relative"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-haspopup="menu"
                          onClick={() => toggleDropdown(menuId)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-[13px] lg:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            isButtonActive
                              ? "text-[#F15F22] font-bold"
                              : "text-[#032C48] hover:text-[#F15F22]"
                          }`}
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-[#F15F22]" : "text-[#032C48]/70"
                            }`}
                            aria-hidden="true"
                          />
                        </button>

                        {/* Mega Menu Dropdown */}
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 6, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 4, scale: 0.98 }}
                              transition={{ duration: 0.15 }}
                              className={`absolute top-full mt-2 min-w-[300px] w-max max-w-[360px] bg-white border border-[#E2E8F0] rounded-lg shadow-xl overflow-hidden z-50 p-1.5 ${
                                isRTL ? "right-0" : "left-0"
                              }`}
                            >
                              <div className="flex flex-col space-y-0.5">
                                {link.megaMenu.map((item) => {
                                  const isCurrent = location.pathname === item.path;
                                  return (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={handleLinkClick}
                                      className={`px-3.5 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-4 text-[13px] font-bold group whitespace-nowrap ${
                                        isCurrent
                                          ? "bg-[#EEF4F8] text-[#C2410C]"
                                          : "text-[#032C48] hover:bg-[#F8FAFC] hover:text-[#C2410C]"
                                      }`}
                                    >
                                      <span>{item.label}</span>
                                      {isRTL ? (
                                        <ArrowLeft className="w-3.5 h-3.5 text-[#032C48]/30 group-hover:text-[#C2410C] group-hover:-translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                                      ) : (
                                        <ArrowRight className="w-3.5 h-3.5 text-[#032C48]/30 group-hover:text-[#C2410C] group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  }

                  return (
                    <li key={link.label}>
                      <Link
                        to={link.path}
                        onClick={handleLinkClick}
                        className={`px-3 py-1.5 text-xs sm:text-[13px] lg:text-sm font-semibold rounded-[5px] transition-colors block whitespace-nowrap ${
                          location.pathname === link.path
                            ? "text-[#F15F22] font-bold"
                            : "text-[#032C48] hover:text-[#F15F22]"
                        }`}
                      >
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* 3. End Side: Language Switcher & Free Consultation CTA */}
            <div className="hidden lg:flex items-center gap-3 ms-auto justify-end z-20">
              <LanguageSwitcher theme="light" className="text-[#032C48] hover:text-[#F15F22]" />

              <Link
                to={`/${currentLang}/contact/`}
                onClick={handleLinkClick}
                className="inline-flex items-center justify-center px-5 sm:px-6 py-2 sm:py-2.5 bg-[#032C48] hover:bg-[#F15F22] text-white text-xs sm:text-sm font-bold tracking-wide rounded-lg transition-colors whitespace-nowrap"
              >
                <span>{t("nav.freeConsultation", "احجز إستشارة مجانية")}</span>
              </Link>
            </div>

            {/* 4. Mobile Controls (Language Switcher + Mobile Hamburger Button) */}
            <div className="flex lg:hidden items-center justify-end gap-2 z-20">
              <LanguageSwitcher theme="light" className="text-[#032C48] hover:text-[#F15F22]" />
              <button
                type="button"
                onClick={toggleMobile}
                className="w-10 h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFB] flex items-center justify-center text-[#032C48] hover:bg-[#EEF4F8] active:scale-95 transition-colors cursor-pointer"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100000] bg-[#032C48]/55 backdrop-blur-sm lg:hidden"
            onClick={toggleMobile}
          >
            <motion.div
              initial={{ x: isRTL ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              dir={isRTL ? "rtl" : "ltr"}
              className={`fixed top-0 bottom-0 ${
                isRTL ? "right-0" : "left-0"
              } w-[86vw] max-w-sm bg-white shadow-2xl flex flex-col justify-between overflow-hidden border-e border-[#E2E8F0]`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFB]">
                <Link
                  to={`/${currentLang}/`}
                  onClick={handleLinkClick}
                  className="flex items-center gap-2"
                >
                  <img
                    src="/images/logofooter.svg"
                    alt="CrossWorld"
                    width="140"
                    height="28"
                    className="h-7 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={toggleMobile}
                  className="w-9 h-9 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center text-[#032C48] hover:bg-[#EEF4F8] transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Drawer Links Body (Scrollable) */}
              <div className="p-4 sm:p-5 space-y-2 flex-1 overflow-y-auto overscroll-contain">
                {navLinks.map((link) => {
                  const menuId = link.id || link.label;
                  if (link.megaMenu) {
                    const isSubActive = link.megaMenu.some(
                      (sub) => location.pathname === sub.path || location.pathname.startsWith(sub.path)
                    );
                    const isMobileMenuOpen = mobileOpenDropdown === menuId;

                    return (
                      <div key={menuId} className="space-y-1">
                        {/* Dropdown Toggle */}
                        <button
                          type="button"
                          onClick={() => setMobileOpenDropdown((prev) => (prev === menuId ? null : menuId))}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[5px] font-bold text-sm transition-all select-none cursor-pointer ${
                            isSubActive
                              ? "bg-[#EEF4F8] text-[#032C48]"
                              : "text-[#032C48] hover:bg-[#F8FAFB] hover:text-[#F15F22]"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${isSubActive ? "bg-[#F15F22]" : "bg-[#032C48]"}`} />
                            <span>{link.label}</span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isMobileMenuOpen ? "rotate-180 text-[#F15F22]" : "text-[#032C48]/70"
                            }`}
                          />
                        </button>

                        {/* Dropdown Services List */}
                        <AnimatePresence initial={false}>
                          {isMobileMenuOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="ps-2 pe-1 py-1.5 space-y-1 bg-[#F8FAFB] rounded-[5px] border border-[#032C48]/8 my-1">
                                <div className="px-2 py-1 text-[10px] font-bold text-[#032C48]/50 uppercase tracking-wider">
                                  {link.id === 'residencies'
                                    ? (isRTL ? "برامج الإقامة" : "Residency Programs")
                                    : (isRTL ? "خدمات متميزة" : "Featured Services")}
                                </div>
                                {link.megaMenu.map((item) => {
                                  const isItemActive = location.pathname === item.path;
                                  return (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={handleLinkClick}
                                      className={`px-3 py-2 rounded-lg transition-colors flex items-center justify-between text-xs sm:text-[13px] font-bold group ${
                                        isItemActive
                                          ? "bg-[#032C48] text-white"
                                          : "text-[#032C48] hover:bg-white hover:text-[#F15F22]"
                                      }`}
                                    >
                                    <span className="truncate">{item.label}</span>
                                    {isRTL ? (
                                      <ArrowLeft
                                        className={`w-3.5 h-3.5 shrink-0 ms-2 transition-transform group-hover:-translate-x-0.5 ${
                                          isItemActive ? "text-white" : "text-[#032C48]/30 group-hover:text-[#F15F22]"
                                        }`}
                                      />
                                    ) : (
                                      <ArrowRight
                                        className={`w-3.5 h-3.5 shrink-0 ms-2 transition-transform group-hover:translate-x-0.5 ${
                                          isItemActive ? "text-white" : "text-[#032C48]/30 group-hover:text-[#F15F22]"
                                        }`}
                                      />
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                    return (
                      <Link
                        key={link.label}
                        to={link.path}
                        onClick={handleLinkClick}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-[5px] font-bold text-sm transition-colors ${
                          location.pathname === link.path
                            ? "bg-[#EEF4F8] text-[#F15F22]"
                            : "text-[#032C48] hover:bg-[#F8FAFB] hover:text-[#F15F22]"
                        }`}
                      >
                        <span>{link.label}</span>
                        {location.pathname === link.path && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F15F22]" />
                        )}
                      </Link>
                    );
                  })}
              </div>

              {/* Drawer Bottom CTA & Quick Support */}
              <div className="p-4 sm:p-5 border-t border-[#032C48]/10 bg-[#FAFCFD] space-y-2.5">
                <Link
                  to={`/${currentLang}/contact/`}
                  onClick={handleLinkClick}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 sm:py-3.5 bg-[#032C48] hover:bg-[#F15F22] text-white font-bold text-sm rounded-lg transition-colors active:scale-[0.99]"
                >
                  <span>{t("nav.freeConsultation", "احجز إستشارة مجانية")}</span>
                  {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Link>

                <a
                  href="https://wa.me/34680872658"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-white hover:bg-[#F8FAFC] text-[#032C48] border border-[#E2E8F0] font-bold text-xs rounded-lg transition-colors active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>{isRTL ? "محادثة فورية عبر واتساب" : "Instant WhatsApp Chat"}</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
