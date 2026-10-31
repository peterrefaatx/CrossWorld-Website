import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTranslation } from 'react-i18next';

// Navigation links generated from translations
const getNavLinks = (t, lang) => [
  { id: 'home', label: t('nav.home', 'الرئيسية'), path: `/${lang}/` },
  {
    id: 'residencies',
    label: t('nav.residencies', 'الإقامات'),
    megaMenu: [
      {
        label: t('services.digitalNomad.title'),
        path: `/${lang}/nomadas-digitales/`,
      },
      {
        label: t('services.nonLucrativa.title'),
        path: `/${lang}/non-lucrativa/`,
      },
      {
        label: t('services.arraigoSociolaboral.title'),
        path: `/${lang}/arraigo-sociolaboral/`,
      },
      {
        label: t('services.arraigoSocioformativo.title'),
        path: `/${lang}/arraigo-socioformativo/`,
      },
      {
        label: t('services.arraigoSegunda.title'),
        path: `/${lang}/arraigo-segunda-oportunidad/`,
      },
    ],
  },
  {
    id: 'services',
    label: t('nav.services', 'خدمات'),
    megaMenu: [
      {
        label: t('services.studySpain.title'),
        path: `/${lang}/estudiar-en-espana/`,
      },
      {
        label: t('services.formacionProfesional.title', 'التكوين المهني (FP)'),
        path: `/${lang}/formacion-profesional/`,
      },
      {
        label: lang === 'ar' ? 'الترجمة المحلفة وتوثيق المستندات' : 'Certified Translation & Legalization',
        path: `/${lang}/traduccion-jurada-legalizacion/`,
      },
      {
        label: t('services.schengenVisa.title'),
        path: `/${lang}/schengen-visa-egypt/`,
      },
    ],
  },
  { id: 'news', label: t('nav.news', 'الأخبار والمقالات'), path: `/${lang}/articles/` },
  { id: 'contact', label: t('nav.contact', 'تواصل معنا'), path: `/${lang}/contact/` },
];

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = currentLang === 'ar';
  const navLinks = getNavLinks(t, currentLang);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileOpenDropdown, setMobileOpenDropdown] = useState(null);
  const location = useLocation();
  const navContainerRef = useRef(null);

  // Throttled scroll detection
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 30);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileOpenDropdown(null);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!activeDropdown) return;
    const handleOutside = (e) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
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
    <header role="banner" className="relative w-full z-50">
      <nav
        dir={isRTL ? "rtl" : "ltr"}
        aria-label="Main Navigation"
        className="absolute top-0 left-0 right-0 mx-auto z-50 w-[95%] ltr:font-roboto rtl:font-baloo"
      >
        {/* Slim Decorative Accent Strip: Half Navy Blue (#032C48) & Half Orange (#F15F22) */}
        <div className="w-full h-[2px] sm:h-[3px] flex select-none shadow-sm overflow-hidden" aria-hidden="true">
          <div className="w-1/2 h-full bg-[#032C48]" />
          <div className="w-1/2 h-full bg-[#F15F22]" />
        </div>

        {/* Dedicated Logo Space - Clickable Brand Link to Home */}
        <Link
          to={`/${currentLang}/`}
          className="absolute top-1.5 sm:top-3 md:top-3.5 ltr:left-2 ltr:sm:left-4 ltr:lg:left-6 rtl:right-2 rtl:sm:right-4 rtl:lg:right-6 z-30 transition-transform duration-200 hover:opacity-95 active:scale-95 focus:outline-none"
          aria-label="CrossWorld Home"
        >
          <img
            src="/images/logostencil.svg"
            alt="CrossWorld"
            width="96"
            height="96"
            className="h-[84px] sm:h-18 md:h-20 lg:h-24 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
          />
        </Link>

        <div className="w-full relative shadow-none bg-transparent border-b border-transparent">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between relative py-2 sm:py-2.5">
              {/* Desktop Navigation Links */}
              <div className="hidden lg:flex items-center absolute left-1/2 -translate-x-1/2 z-10">
                <nav ref={navContainerRef} className="flex items-center justify-center">
                  <ul className="flex items-center gap-1 sm:gap-1.5">
                    {navLinks.map((link) => {
                      if (link.megaMenu) {
                        const isMegaMenuActive = link.megaMenu.some(
                          (sub) => location.pathname === sub.path || location.pathname.startsWith(sub.path)
                        );
                        const menuId = link.id || link.label;
                        const isOpen = activeDropdown === menuId;
                        const isButtonActive = isMegaMenuActive || isOpen;

                        return (
                          <li
                            key={menuId}
                            className="relative"
                          >
                            <button
                              type="button"
                              onClick={() => toggleDropdown(menuId)}
                              className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer ${
                                isButtonActive
                                  ? "text-[#F15F22] font-bold"
                                  : "text-[#FBF7F4] hover:text-[#F15F22]"
                              }`}
                            >
                              <span>{link.label}</span>
                              <motion.div
                                animate={{ rotate: isOpen ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <ChevronDown className={`w-4 h-4 transition-colors ${isButtonActive ? "text-[#F15F22]" : "text-[#FBF7F4]"}`} />
                              </motion.div>
                            </button>

                            {/* Mega Menu Dropdown with Palette */}
                            <AnimatePresence>
                              {isOpen && (
                                <motion.div
                                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                  transition={{ duration: 0.18 }}
                                  className={`absolute top-full mt-2.5 w-64 sm:w-72 bg-[#032C48]/95 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl overflow-hidden z-50 p-2 ${
                                    isRTL ? "right-0" : "left-0"
                                  }`}
                                >
                                  <div className="flex flex-col space-y-1">
                                    {link.megaMenu.map((item) => {
                                      const isCurrent = location.pathname === item.path;
                                      return (
                                        <Link
                                          key={item.path}
                                          to={item.path}
                                          onClick={handleLinkClick}
                                          className={`px-3.5 py-2.5 rounded-lg transition-all flex items-center justify-between text-xs sm:text-[13px] font-bold group ${
                                            isCurrent
                                              ? "bg-white/15 text-[#F15F22]"
                                              : "text-white hover:bg-white/10 hover:text-[#F15F22]"
                                          }`}
                                        >
                                          <span className="truncate">{item.label}</span>
                                          {isRTL ? (
                                            <ArrowLeft className={`w-3.5 h-3.5 transition-all shrink-0 ms-2 ${isCurrent ? "text-[#F15F22]" : "text-white/50 group-hover:text-[#F15F22] group-hover:-translate-x-0.5"}`} />
                                          ) : (
                                            <ArrowRight className={`w-3.5 h-3.5 transition-all shrink-0 ms-2 ${isCurrent ? "text-[#F15F22]" : "text-white/50 group-hover:text-[#F15F22] group-hover:translate-x-0.5"}`} />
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

                      const isHome = link.path === `/${currentLang}` || link.path === `/${currentLang}/` || link.path === '/';
                      const isActive = isHome
                        ? location.pathname === `/${currentLang}` || location.pathname === `/${currentLang}/` || location.pathname === '/'
                        : location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));

                      return (
                        <li key={link.label}>
                          <Link
                            to={link.path}
                            onClick={handleLinkClick}
                            className={`relative px-3.5 py-2 text-sm font-semibold rounded-lg transition-all duration-200 block whitespace-nowrap group ${
                              isActive
                                ? "text-[#F15F22] font-bold"
                                : "text-[#FBF7F4] hover:text-[#F15F22]"
                            }`}
                          >
                            <span>{link.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              {/* CTA & Language Switcher - Positioned Near Edge (#FBF7F4) */}
              <div className="hidden lg:flex items-center gap-3 ms-auto justify-end z-20">
                <LanguageSwitcher className="text-[#FBF7F4] hover:text-white" />
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    to={`/${currentLang}/contact`}
                    onClick={handleLinkClick}
                    className="inline-flex items-center justify-center px-5 sm:px-6 py-2.5 bg-[#032C48] text-[#FBF7F4] hover:text-[#F15F22] text-sm font-semibold tracking-wide rounded-full shadow-md border border-white/15 transition-all duration-200 hover:border-white/30 hover:bg-[#04375a]"
                  >
                    <span>{t('nav.freeConsultation')}</span>
                  </Link>
                </motion.div>
              </div>

              {/* Mobile Header Controls */}
              <div className="flex lg:hidden items-center justify-end w-full gap-2 min-h-[44px]">
                <LanguageSwitcher className="text-[#FBF7F4] hover:text-white" />
                <button
                  onClick={toggleMobile}
                  className="p-1.5 rounded-md text-[#FBF7F4] hover:bg-white/10 transition-colors"
                  aria-label={mobileOpen ? "Close menu" : "Open menu"}
                >
                  {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#032C48]/40 backdrop-blur-sm lg:hidden"
            onClick={toggleMobile}
          >
            <motion.div
              initial={{ x: isRTL ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className={`fixed top-0 bottom-0 ${
                isRTL ? "right-0" : "left-0"
              } w-5/6 max-w-sm bg-[#F8FAFB] shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-50 border-r border-[#CAD2C5]`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-end pb-4 border-b border-[#CAD2C5]">
                  <button
                    onClick={toggleMobile}
                    className="p-2 rounded-lg text-[#7681B3] hover:text-[#032C48]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile Links */}
                <div className="space-y-1.5">
                  {navLinks.map((link) => {
                    const menuId = link.id || link.label;
                    if (link.megaMenu) {
                      const isMobileMenuOpen = mobileOpenDropdown === menuId;
                      const isSubActive = link.megaMenu.some(
                        (sub) => location.pathname === sub.path || location.pathname.startsWith(sub.path)
                      );

                      return (
                        <div key={menuId} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => setMobileOpenDropdown((prev) => (prev === menuId ? null : menuId))}
                            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-semibold text-sm hover:bg-[#B3DEE2]/20 transition-colors cursor-pointer ${
                              isSubActive ? "text-[#F15F22] font-bold bg-[#F15F22]/5" : "text-[#032C48]"
                            }`}
                          >
                            <span>{link.label}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isMobileMenuOpen ? "rotate-180 text-[#F15F22]" : "text-[#7681B3]"
                              }`}
                            />
                          </button>
                          <AnimatePresence>
                            {isMobileMenuOpen && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="pl-3 pr-3 space-y-1 overflow-hidden"
                              >
                                {link.megaMenu.map((item) => {
                                  const isCurrent = location.pathname === item.path;
                                  return (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={handleLinkClick}
                                      className={`block px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
                                        isCurrent
                                          ? "bg-[#F15F22]/10 text-[#F15F22] font-bold"
                                          : "text-[#7681B3] hover:text-[#F15F22] hover:bg-[#B3DEE2]/15"
                                      }`}
                                    >
                                      {item.label}
                                    </Link>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }

                    const isHome = link.path === `/${currentLang}` || link.path === `/${currentLang}/` || link.path === '/';
                    const isLinkActive = isHome
                      ? location.pathname === `/${currentLang}` || location.pathname === `/${currentLang}/` || location.pathname === '/'
                      : location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));

                    return (
                      <Link
                        key={link.label}
                        to={link.path}
                        onClick={handleLinkClick}
                        className={`block px-3.5 py-3 rounded-md font-semibold text-sm transition-colors ${
                          isLinkActive
                            ? "bg-[#F15F22]/10 text-[#F15F22] font-bold"
                            : "text-[#032C48] hover:bg-[#B3DEE2]/20 hover:text-[#F15F22]"
                        }`}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Bottom CTA */}
              <div className="pt-6 border-t border-[#CAD2C5]">
                <Link
                  to={`/${currentLang}/contact`}
                  onClick={handleLinkClick}
                  className="w-full inline-flex items-center justify-center py-3.5 bg-[#032C48] text-white font-semibold text-sm rounded-md shadow-lg shadow-[#032C48]/30 hover:bg-[#021f33] border border-[#032C48]/40 transition-all duration-200"
                >
                  <span>{t('nav.freeConsultation')}</span>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
