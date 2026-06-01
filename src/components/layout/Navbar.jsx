import { useState, useEffect, useCallback, useRef, startTransition } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { flushSync } from "react-dom";
import { Menu, X, ChevronDown, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../Logo";
import LanguageSwitcher from "../LanguageSwitcher";
import { useTranslation } from 'react-i18next';

// Navigation links will be generated from translations
const getNavLinks = (t, lang) => [
  { label: t('nav.home'), path: `/${lang}` },
  { label: t('nav.about'), path: `/${lang}/about` },
  {
    label: t('nav.residencies'),
    megaMenu: [
      {
        label: t('services.digitalNomad.title'),
        path: `/${lang}/nomadas-digitales`,
        desc: t('services.digitalNomad.description'),
      },
      {
        label: t('services.nonLucrativa.title'),
        path: `/${lang}/non-lucrativa`,
        desc: t('services.nonLucrativa.description'),
      },
      {
        label: t('services.arraigoSociolaboral.title'),
        path: `/${lang}/arraigo-sociolaboral`,
        desc: t('services.arraigoSociolaboral.description'),
      },
      {
        label: t('services.arraigoSocioformativo.title'),
        path: `/${lang}/arraigo-socioformativo`,
        desc: t('services.arraigoSocioformativo.description'),
      },
      {
        label: t('services.arraigoSegunda.title'),
        path: `/${lang}/arraigo-segunda-oportunidad`,
        desc: t('services.arraigoSegunda.description'),
      },
      /*
      {
        label: t('services.regularizacion.title'),
        path: `/${lang}/regularizacion-excepcional`,
        desc: t('services.regularizacion.description'),
      },
      */
    ],
  },
  { label: t('nav.news'), path: `/${lang}/articles` },
  { label: t('nav.contact'), path: `/${lang}/contact` },
];

function Navbar() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = currentLang === 'ar';
  const navLinks = getNavLinks(t, currentLang);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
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
    setDropdownOpen(false);
    setMobileDropdownOpen(false);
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
    if (!dropdownOpen) return;
    
    const handleOutside = (e) => {
      // Check if click is outside the dropdown container
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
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
  }, [dropdownOpen]);

  // Improved close functions with immediate state updates
  const closeDropdown = useCallback(() => {
    setDropdownOpen(false);
  }, []);
  
  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const toggleDropdown = useCallback(
    () => setDropdownOpen((prev) => !prev),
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
      setDropdownOpen(false);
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
      <motion.nav
        dir={isRTL ? "rtl" : "ltr"}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 right-0 left-0 z-50 w-full"
      >
        <div
          className={`w-full transition-all duration-500 relative ${
            scrolled
              ? "bg-background/60 backdrop-blur-sm shadow-lg shadow-black/5"
              : "bg-transparent"
          }`}
        >


          <div className="mx-auto px-4 sm:px-6 lg:px-12 w-full">
            <div
              className={`flex items-center justify-between transition-all duration-500 ${
                scrolled ? "py-3" : "py-5"
              }`}
            >
              {/* Logo */}
              <div className="flex items-center flex-1">
                <Logo linkTo={`/${currentLang}`} />
              </div>

              {/* Desktop Nav - Centered */}
              <div className="hidden lg:flex flex-1 justify-center">
                <ul className="flex items-center gap-1">
                  {navLinks.map((link, index) =>
                    link.megaMenu ? (
                      <motion.li
                        key={link.label}
                        className="relative"
                        ref={dropdownRef}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                      >
                        {/* Services toggle button */}
                        <button
                          onClick={toggleDropdown}
                          className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 whitespace-nowrap ${
                            dropdownOpen
                              ? "text-accent bg-accent/10"
                              : "text-foreground hover:text-accent hover:bg-accent/5"
                          }`}
                        >
                          {link.label}
                          <motion.div
                            animate={{ rotate: dropdownOpen ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </motion.div>
                        </button>

                        {/* Mega menu dropdown */}
                        <AnimatePresence>
                          {dropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 5 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute top-[calc(100%+16px)] right-0 w-[620px] bg-background backdrop-blur-md rounded-2xl shadow-xl border border-border/50 overflow-hidden z-50"
                              onMouseDown={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <div className="h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent" />
                              <div className="p-4">
                                <div className="grid grid-cols-2 gap-3">
                                  {link.megaMenu.map((item) => (
                                    <div key={item.label}>
                                      <Link
                                        to={item.path}
                                        onClick={handleLinkClick}
                                        onMouseDown={handleLinkClick}
                                        className="group block p-4 rounded-xl hover:bg-accent/5 border border-transparent hover:border-accent/20 transition-colors duration-150"
                                      >
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                          <h3 className="font-heading text-base font-bold text-primary group-hover:text-accent transition-colors">
                                            {item.label}
                                          </h3>
                                          {isRTL ? (
                                            <ArrowLeft className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors flex-shrink-0 mt-1" />
                                          ) : (
                                            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors flex-shrink-0 mt-1" />
                                          )}
                                        </div>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                          {item.desc}
                                        </p>
                                      </Link>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    ) : (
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
                              ? "text-accent"
                              : "text-foreground hover:text-accent"
                          }`}
                        >
                          {link.label}
                          <span className={`absolute bottom-1 left-3.5 right-3.5 h-px bg-accent rounded-full transition-all duration-200 ${
                            location.pathname === link.path ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                          } group-hover:opacity-100 group-hover:scale-x-100 origin-left`} />
                        </Link>
                      </motion.li>
                    )
                  )}
                </ul>
              </div>

              {/* CTA Button & Language Switcher */}
              <div className="hidden lg:flex items-center gap-3 flex-1 justify-end">
                <LanguageSwitcher />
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
                    className="group inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-accent text-white text-sm font-semibold tracking-wide rounded-lg shadow-sm hover:bg-accent/90 hover:shadow-md hover:-translate-y-px active:translate-y-0 active:scale-[0.98] transition-all duration-200 ease-out"
                  >
                    <span className="relative z-10">{t('nav.freeConsultation')}</span>
                    {isRTL ? (
                      <ArrowLeft className="w-4 h-4 relative z-10 group-hover:translate-x-[-2px] transition-transform duration-200" />
                    ) : (
                      <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-[2px] transition-transform duration-200" />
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
      </motion.nav>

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
              <div className="p-6 flex items-center justify-between">
                <div>
                  <Logo size="default" linkTo={null} />
                </div>
                <button onClick={handleMobileClose} className="p-2">
                  <X className="w-6 h-6 text-foreground" />
                </button>
              </div>

              {/* Menu Items */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <ul className="space-y-2">
                  {navLinks.map((link, index) =>
                    link.megaMenu ? (
                      <motion.li
                        key={link.label}
                        className="pt-4"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        {/* Dropdown Toggle Button */}
                        <button
                          onClick={() => setMobileDropdownOpen(!mobileDropdownOpen)}
                          className="w-full flex items-center justify-between px-4 py-3.5 text-sm font-bold rounded-xl transition-all text-foreground hover:bg-muted hover:text-accent"
                        >
                          <span>{link.label}</span>
                          <motion.div
                            animate={{ rotate: mobileDropdownOpen ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </motion.div>
                        </button>
                        
                        {/* Dropdown Content */}
                        <AnimatePresence>
                          {mobileDropdownOpen && (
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
                    ) : (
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
                    )
                  )}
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