import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowLeft, ArrowRight } from "lucide-react";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTranslation } from 'react-i18next';

const stripFlagEmoji = (value = "") => value.replace(/\s*\uD83C\uDDEA\uD83C\uDDEC/g, "").trim();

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
        label: stripFlagEmoji(t('services.schengenVisa.title')),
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
                              aria-expanded={isOpen}
                              aria-haspopup="menu"
                              onClick={() => toggleDropdown(menuId)}
                              className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                                isButtonActive
                                  ? "text-[#F15F22] font-bold"
                                  : "text-[#FBF7F4] hover:text-[#F15F22]"
                              }`}
                            >
                              <span>{link.label}</span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  isOpen ? "rotate-180" : ""
                                } ${isButtonActive ? "text-[#F15F22]" : "text-[#FBF7F4]"}`}
                                aria-hidden="true"
                              />
                            </button>

                            {/* Mega Menu Dropdown with Palette */}
                            <div
                              className={`absolute top-full mt-2.5 min-w-[300px] w-max max-w-[360px] bg-[#032C48]/95 backdrop-blur-md border border-white/20 rounded-lg shadow-2xl overflow-hidden z-50 p-2 transition-[opacity,transform] duration-150 origin-top ${
                                isRTL ? "right-0" : "left-0"
                              } ${
                                isOpen
                                  ? "opacity-100 translate-y-0 scale-100 pointer-events-auto visible"
                                  : "opacity-0 translate-y-1.5 scale-[0.98] pointer-events-none invisible"
                              }`}
                              aria-hidden={!isOpen}
                            >
                              <div className="flex flex-col space-y-1">
                                {link.megaMenu.map((item) => {
                                  const isCurrent = location.pathname === item.path;
                                  return (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={handleLinkClick}
                                      className={`px-3.5 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-4 text-[13px] font-bold group whitespace-nowrap ${
                                        isCurrent
                                          ? "bg-white/15 text-[#F15F22]"
                                          : "text-white hover:bg-white/10 hover:text-[#F15F22]"
                                      }`}
                                    >
                                      <span>{item.label}</span>
                                      {isRTL ? (
                                        <ArrowLeft className={`w-3.5 h-3.5 transition-transform shrink-0 ${isCurrent ? "text-[#F15F22]" : "text-white/50 group-hover:text-[#F15F22] group-hover:-translate-x-0.5"}`} aria-hidden="true" />
                                      ) : (
                                        <ArrowRight className={`w-3.5 h-3.5 transition-transform shrink-0 ${isCurrent ? "text-[#F15F22]" : "text-white/50 group-hover:text-[#F15F22] group-hover:translate-x-0.5"}`} aria-hidden="true" />
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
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
                <div className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]">
                  <Link
                    to={`/${currentLang}/contact/`}
                    onClick={handleLinkClick}
                    className="inline-flex items-center justify-center px-5 sm:px-6 py-2.5 bg-[#032C48] text-[#FBF7F4] hover:text-[#F15F22] text-sm font-semibold tracking-wide rounded-lg shadow-md border border-white/15 transition-[background-color,border-color,color] duration-200 hover:border-white/30 hover:bg-[#04375a]"
                  >
                    <span>{t('nav.freeConsultation')}</span>
                  </Link>
                </div>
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
      </header>

      {/* Mobile Drawer Menu (sibling of header so z-[100000] sits above logo, WhatsApp & cookie bar) */}
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className={`fixed inset-0 z-[100000] bg-[#032C48]/50 backdrop-blur-sm lg:hidden transition-opacity duration-200 ${
          mobileOpen ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={toggleMobile}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`fixed top-0 bottom-0 ${
            isRTL ? "right-0 border-e" : "left-0 border-e"
          } w-[86vw] max-w-sm bg-white border-[#E2E8F0] shadow-2xl flex flex-col justify-between overflow-hidden transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : isRTL ? "translate-x-full" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Header */}
          <div className="p-5 flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFB]">
            <Link
              to={`/${currentLang}/`}
              onClick={handleLinkClick}
              className="inline-flex items-center"
              aria-label="CrossWorld Home"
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
              aria-label="Close menu"
              className="w-9 h-9 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center text-[#032C48] hover:bg-[#EEF4F8] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Links (Scrollable) */}
          <div className="p-5 space-y-1.5 flex-1 overflow-y-auto overscroll-contain">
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
                      aria-expanded={isMobileMenuOpen}
                      onClick={() => setMobileOpenDropdown((prev) => (prev === menuId ? null : menuId))}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg font-bold text-sm transition-colors cursor-pointer ${
                        isSubActive
                          ? "text-[#C2410C] bg-[#EEF4F8]"
                          : "text-[#032C48] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isMobileMenuOpen ? "rotate-180 text-[#F15F22]" : "text-[#64748B]"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isMobileMenuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="px-2 space-y-1 overflow-hidden">
                        {link.megaMenu.map((item) => {
                          const isCurrent = location.pathname === item.path;
                          return (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={handleLinkClick}
                              className={`block px-3.5 py-2.5 text-[13px] font-semibold rounded-lg transition-colors ${
                                isCurrent
                                  ? "bg-[#EEF4F8] text-[#C2410C] font-bold"
                                  : "text-[#475569] hover:text-[#032C48] hover:bg-[#F8FAFC]"
                              }`}
                            >
                              {item.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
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
                  className={`block px-3.5 py-3 rounded-lg font-bold text-sm transition-colors ${
                    isLinkActive
                      ? "bg-[#EEF4F8] text-[#C2410C]"
                      : "text-[#032C48] hover:bg-[#F8FAFC] hover:text-[#C2410C]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Mobile Bottom CTA */}
          <div className="p-5 border-t border-[#E2E8F0] bg-[#F8FAFB]">
            <Link
              to={`/${currentLang}/contact/`}
              onClick={handleLinkClick}
              className="w-full inline-flex items-center justify-center py-3.5 px-5 bg-[#032C48] hover:bg-[#F15F22] text-white font-bold text-sm rounded-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
            >
              <span>{t('nav.freeConsultation')}</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
