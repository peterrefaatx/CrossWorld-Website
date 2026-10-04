import { useState, useEffect, useCallback, useRef, startTransition } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { flushSync } from "react-dom";
import { Menu, X, ChevronDown, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTranslation } from 'react-i18next';

// Navigation links will be generated from translations
const getNavLinks = (t, lang) => [
  { id: 'home', label: t('nav.home'), path: `/${lang}` },
  {
    id: 'residencies',
    label: t('nav.residencies'),
    megaMenu: [
      {
        label: t('services.digitalNomad.title'),
        path: `/${lang}/nomadas-digitales`,
      },
      {
        label: t('services.nonLucrativa.title'),
        path: `/${lang}/non-lucrativa`,
      },
      {
        label: t('services.arraigoSociolaboral.title'),
        path: `/${lang}/arraigo-sociolaboral`,
      },
      {
        label: t('services.arraigoSocioformativo.title'),
        path: `/${lang}/arraigo-socioformativo`,
      },
      {
        label: t('services.arraigoSegunda.title'),
        path: `/${lang}/arraigo-segunda-oportunidad`,
      },
    ],
  },
  {
    id: 'services',
    label: t('nav.services', 'خدمات'),
    megaMenu: [
      {
        label: t('services.studySpain.title'),
        path: `/${lang}/estudiar-en-espana`,
      },
      {
        label: t('services.schengenVisa.title'),
        path: `/${lang}/schengen-visa-egypt`,
      },
    ],
  },
  { id: 'news', label: t('nav.news'), path: `/${lang}/articles` },
  { id: 'contact', label: t('nav.contact'), path: `/${lang}/contact` },
];

function Navbar() {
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
  const navigate = useNavigate();
  const navContainerRef = useRef(null);
  const isNavigatingRef = useRef(false);

  // Throttled scroll handler
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrolled(window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation - using pathname instead of key for more reliable detection
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileOpenDropdown(null);
  }, [location.pathname]);

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close dropdown when clicking outside - improved version
  useEffect(() => {
    if (!activeDropdown) return;
    
    const handleOutside = (e) => {
      // Check if click is outside the dropdown container
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
      }
    };
    
    // Use capture phase for more reliable event handling
    document.addEventListener("mousedown", handleOutside, true);
    document.addEventListener("touchstart", handleOutside, { passive: true, capture: true });
    document.addEventListener("keydown", handleEscape);
    
    return () => {
      document.removeEventListener("mousedown", handleOutside, true);
      document.removeEventListener("touchstart", handleOutside, true);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [activeDropdown]);

  // Improved close functions with immediate state updates
  const closeDropdown = useCallback(() => {
    setActiveDropdown(null);
  }, []);
  
  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const toggleDropdown = useCallback(
    (id) => setActiveDropdown((prev) => (prev === id ? null : id)),
    []
  );
  
  const toggleMobile = useCallback(
    () => setMobileOpen((prev) => !prev),
    []
  );

  // Enhanced navigation handler that ensures immediate dropdown closure
  // This prevents the Suspense loading spinner from interfering with dropdown state
  const handleNavigation = useCallback((path) => {
    // Set navigation flag to prevent race conditions
    isNavigatingRef.current = true;
    
    // Use flushSync to ensure immediate synchronous state update
    // This happens BEFORE React Router's startTransition
    flushSync(() => {
      setActiveDropdown(null);
      setMobileOpen(false);
    });
    
    // Use startTransition to ensure our state update has priority
    startTransition(() => {
      navigate(path);
    });
    
    // Reset navigation flag after a short delay
    setTimeout(() => {
      isNavigatingRef.current = false;
    }, 100);
  }, [navigate]);

  // Alternative direct close handler for Link components
  const handleLinkClick = useCallback(() => {
    // Force immediate closure without preventing default navigation
    flushSync(() => {
      setDropdownOpen(false);
      setMobileOpen(false);
    });
  }, []);

  // Enhanced mobile close handler
  const handleMobileClose = useCallback(() => {
    flushSync(() => {
      setMobileOpen(false);
    });
  }, []);

  return (
    <>
      <nav
        dir={isRTL ? "rtl" : "ltr"}
        className="absolute top-0 left-0 right-0 mx-auto z-50 w-[95%] ltr:font-roboto rtl:font-baloo"
      >
        {/* Slim Decorative Accent Strip: Half Navy Blue (#032C48) & Half Orange (#F15F22) */}
        <div className="w-full h-1 sm:h-[4px] flex select-none shadow-sm overflow-hidden" aria-hidden="true">
          <div className="w-1/2 h-full bg-[#032C48]" />
          <div className="w-1/2 h-full bg-[#F15F22]" />
        </div>

        {/* Dedicated Logo Space - Static, Non-Clickable, No Hover Movement */}
        <div className="absolute top-1.5 sm:top-3.5 md:top-4 ltr:left-2 ltr:sm:left-4 ltr:lg:left-6 rtl:right-2 rtl:sm:right-4 rtl:lg:right-6 z-30 pointer-events-none select-none">
          <img
            src="/images/logostencil.svg"
            alt="CrossWorld"
            className="h-[84px] sm:h-18 md:h-20 lg:h-24 w-auto object-contain drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]"
          />
        </div>

        <div className="w-full relative shadow-none bg-transparent border-b border-transparent">


          <div className="mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="flex items-center justify-between py-3">
              {/* Logo removed */}
              <div className="hidden lg:flex items-center" />

              {/* Desktop Nav - Centered */}
              <div className="hidden lg:flex flex-1 justify-center">
                <ul ref={navContainerRef} className="flex items-center gap-1">
                  {navLinks.map((link, index) => {
                    const menuId = link.id || link.label;
                    if (link.megaMenu) {
                      const isOpen = activeDropdown === menuId;
                      return (
                        <motion.li
                          key={menuId}
                          className="relative"
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1, duration: 0.5 }}
                        >
                          {/* Services toggle button */}
                          <button
                            type="button"
                            onClick={() => toggleDropdown(menuId)}
                            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 whitespace-nowrap cursor-pointer ${
                              isOpen
                                ? "text-[#FBF7F4] bg-white/15"
                                : "text-[#FBF7F4] hover:text-white hover:bg-white/10"
                            }`}
                          >
                            <span>{link.label}</span>
                            <motion.div
                              animate={{ rotate: isOpen ? 180 : 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <ChevronDown className="w-4 h-4 text-[#FBF7F4]" />
                            </motion.div>
                          </button>

                          {/* Mega menu dropdown */}
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                className={`absolute top-[calc(100%+16px)] ${isRTL ? "right-0" : "left-0"} w-64 sm:w-72 bg-background backdrop-blur-md rounded-xl shadow-xl border border-border/50 overflow-hidden z-50 p-2`}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                }}
                              >
                                <div className="flex flex-col space-y-1">
                                  {link.megaMenu.map((item) => (
                                    <Link
                                      key={item.path}
                                      to={item.path}
                                      onClick={handleLinkClick}
                                      onMouseDown={handleLinkClick}
                                      className="px-3.5 py-2.5 rounded-lg hover:bg-accent/10 transition-all flex items-center justify-between text-xs sm:text-[13px] font-bold text-foreground hover:text-accent group"
                                    >
                                      <span className="truncate">{item.label}</span>
                                      {isRTL ? (
                                        <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground group-hover:text-accent group-hover:-translate-x-0.5 transition-all shrink-0 ms-2" />
                                      ) : (
                                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0 ms-2" />
                                      )}
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.li>
                      );
                    }

                    return (
                      <motion.li
                        key={link.label}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        whileHover={{ y: -2 }}
                      >
                        <Link
                          to={link.path}
                          onClick={handleLinkClick}
                          className={`relative px-3.5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 block whitespace-nowrap group ${
                            location.pathname === link.path
                              ? "text-[#FBF7F4] bg-white/15"
                              : "text-[#FBF7F4] hover:text-white hover:bg-white/10"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>

              {/* CTA Button & Language Switcher */}
              <div className="hidden lg:flex items-center gap-3 flex-1 justify-end">
                <LanguageSwitcher className="text-[#FBF7F4] hover:text-white" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to={`/${currentLang}/contact`}
                    onClick={handleLinkClick}
                    className="group inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#032C48] text-white text-sm font-semibold tracking-wide rounded-lg shadow-md hover:bg-[#021f33] hover:text-white hover:shadow-lg hover:-translate-y-px active:translate-y-0 active:scale-[0.98] transition-all duration-200 ease-out border border-white/20"
                  >
                    <span className="relative z-10">{t('nav.freeConsultation')}</span>
                    {isRTL ? (
                      <ArrowLeft className="w-4 h-4 relative z-10 text-white group-hover:translate-x-[-2px] transition-transform duration-200" />
                    ) : (
                      <ArrowRight className="w-4 h-4 relative z-10 text-white group-hover:translate-x-[2px] transition-transform duration-200" />
                    )}
                  </Link>
                </motion.div>
              </div>

              {/* Mobile Controls */}
              <div className="flex lg:hidden items-center gap-2 flex-1 justify-end">
                <LanguageSwitcher />
                {/* Mobile Menu Button */}
                <button
                  onClick={toggleMobile}
                  className="relative group min-w-[44px] min-h-[44px] flex items-center justify-center p-2 transition-all"
                  aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
                >
                  <motion.div
                    animate={{ rotate: mobileOpen ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {mobileOpen ? (
                      <X className="w-6 h-6 text-foreground" />
                    ) : (
                      <Menu className="w-6 h-6 text-foreground" />
                    )}
                  </motion.div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={handleMobileClose}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            />

            {/* Sidebar Panel */}
            <motion.div
              initial={{ x: isRTL ? "100%" : "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: isRTL ? "100%" : "-100%", opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              dir={isRTL ? "rtl" : "ltr"}
              className={`mobile-menu-container fixed top-0 ${isRTL ? 'right-0' : 'left-0'} bottom-0 w-[85vw] max-w-sm bg-background/98 backdrop-blur-2xl z-50 shadow-2xl flex flex-col`}
              onMouseDown={(e) => {
                // Prevent event bubbling that might interfere with navigation
                e.stopPropagation();
              }}
            >

              {/* Header */}
              <div className="p-6 flex items-center justify-end">
                <button onClick={handleMobileClose} className="p-2">
                  <X className="w-6 h-6 text-foreground" />
                </button>
              </div>

              {/* Menu Items */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <ul className="space-y-2">
                  {navLinks.map((link, index) => {
                    const menuId = link.id || link.label;
                    if (link.megaMenu) {
                      const isMobileMenuOpen = mobileOpenDropdown === menuId;
                      return (
                        <motion.li
                          key={menuId}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          {/* Dropdown Toggle Button */}
                          <button
                            type="button"
                            onClick={() => setMobileOpenDropdown((prev) => (prev === menuId ? null : menuId))}
                            className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold rounded-xl transition-all text-foreground hover:bg-muted hover:text-accent cursor-pointer"
                          >
                            <span>{link.label}</span>
                            <motion.div
                              animate={{ rotate: isMobileMenuOpen ? 180 : 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <ChevronDown className="w-4 h-4" />
                            </motion.div>
                          </button>
                          
                          {/* Dropdown Content */}
                          <AnimatePresence>
                            {isMobileMenuOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <div className="space-y-1 mt-2 pl-2">
                                  {link.megaMenu.map((item, idx) => (
                                    <motion.div
                                      key={item.label}
                                      initial={{ opacity: 0, x: 20 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{
                                        delay: idx * 0.05,
                                      }}
                                    >
                                      <Link
                                        to={item.path}
                                        onClick={handleLinkClick}
                                        onMouseDown={handleLinkClick}
                                        className="block px-4 py-3 text-sm font-semibold rounded-xl transition-all text-foreground hover:text-accent hover:bg-accent/5 border border-transparent hover:border-white/10"
                                      >
                                        {item.label}
                                      </Link>
                                    </motion.div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.li>
                      );
                    }

                    return (
                      <motion.li
                        key={link.label}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Link
                          to={link.path}
                          onClick={handleLinkClick}
                          onMouseDown={handleLinkClick}
                          className={`block px-4 py-3.5 text-sm font-bold rounded-xl transition-all ${
                            location.pathname === link.path
                              ? "bg-accent/10 text-accent border border-white/10"
                              : "text-foreground hover:bg-muted hover:text-accent"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>

              {/* CTA Footer */}
              <motion.div
                className="p-6 bg-gradient-to-t from-accent/5 to-transparent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Link
                  to={`/${currentLang}/contact`}
                  onClick={handleLinkClick}
                  onMouseDown={handleLinkClick}
                  className="group flex items-center justify-center w-full py-4 bg-accent text-white font-semibold tracking-wide rounded-lg shadow-sm hover:bg-accent/90 active:scale-95 transition-all duration-200 ease-out"
                >
                  <span className="relative flex items-center gap-2">
                    {t('nav.freeConsultation')}
                    {isRTL ? (
                      <ArrowLeft className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;