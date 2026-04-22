import { useState, useEffect, useCallback, useRef, startTransition } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { flushSync } from "react-dom";
import { Menu, X, ChevronDown, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../Logo";

const navLinks = [
  { label: "الرئيسية", path: "/" },
  { label: "من نحن", path: "/about" },
  {
    label: "خدماتنا",
    megaMenu: [
      {
        label: "إقامة Digital Nomad",
        path: "/nomadas-digitales",
        desc: "للعاملين عن بُعد والمستقلين — إقامة قانونية في إسبانيا",
      },
      {
        label: "إقامة Non-Lucrativa",
        path: "/non-lucrativa",
        desc: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل",
      },
      {
        label: "إقامة Arraigo Sociolaboral",
        path: "/arraigo-sociolaboral",
        desc: "تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي",
      },
      {
        label: "إقامة Arraigo Socioformativo",
        path: "/arraigo-socioformativo",
        desc: "إقامة قانونية من خلال التكوين الرسمي والعمل الجزئي",
      },
      {
        label: "إقامة Arraigo Segunda Oportunidad",
        path: "/arraigo-segunda-oportunidad",
        desc: "فرصة ثانية لمن فقدوا إقامتهم السابقة في إسبانيا",
      },
      {
        label: "التسوية الاستثنائية Regularización Excepcional",
        path: "/regularizacion-excepcional",
        desc: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة",
      },
    ],
  },
  { label: "تواصل معنا", path: "/contact" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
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
        dir="rtl"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 right-0 left-0 z-50 w-full"
      >
        {/* Strong gradient border at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-accent to-transparent animate-navbar-glow" />
        
        {/* Animated shimmer effect - highly visible */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/30 to-transparent translate-x-[-200%] animate-shimmer" />
        </div>
        
        {/* Strong gradient overlay on background with pulsing effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-accent/20 via-blue-500/10 to-accent/20 pointer-events-none animate-navbar-glow" />
        
        <div
          className={`w-full transition-all duration-500 relative ${
            scrolled
              ? "bg-gradient-to-r from-[#011420] via-[#032c48] to-[#011420] backdrop-blur-2xl shadow-2xl shadow-accent/10"
              : "bg-gradient-to-r from-background/70 via-card/60 to-background/70 backdrop-blur-md"
          }`}
        >


          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
            <div
              className={`flex items-center justify-between transition-all duration-500 ${
                scrolled ? "py-3" : "py-5"
              }`}
            >
              {/* Logo */}
              <motion.div
                className="flex items-center"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <Link to="/" onClick={closeDropdown}>
                  <Logo />
                </Link>
              </motion.div>

              {/* Desktop Nav */}
              <div className="hidden lg:flex flex-1 justify-center">
                <ul className="flex items-center gap-2">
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
                          className={`flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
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
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute top-[calc(100%+16px)] right-0 w-[620px] bg-background/95 backdrop-blur-3xl rounded-2xl shadow-2xl shadow-black/50 border border-border/50 overflow-hidden z-50"
                              onMouseDown={(e) => {
                                // Prevent event bubbling that might interfere with navigation
                                e.stopPropagation();
                              }}
                            >
                              <div className="h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent" />
                              <div className="p-4">
                                <div className="grid grid-cols-2 gap-3">
                                  {link.megaMenu.map((item, idx) => (
                                    <motion.div
                                      key={item.label}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{
                                        delay: idx * 0.03,
                                        duration: 0.2,
                                      }}
                                    >
                                      {/*
                                        Using Link with enhanced onClick for immediate dropdown closure.
                                        The key is to use flushSync in the onClick handler.
                                      */}
                                      <Link
                                        to={item.path}
                                        onClick={handleLinkClick}
                                        onMouseDown={handleLinkClick}
                                        className="group block p-4 rounded-xl hover:bg-accent/5 border border-transparent hover:border-accent/20 transition-all duration-200"
                                      >
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                          <h3 className="font-changa text-base font-bold text-primary group-hover:text-accent transition-colors">
                                            {item.label}
                                          </h3>
                                          <ArrowLeft className="w-4 h-4 text-muted-foreground group-hover:text-accent group-hover:-translate-x-1 transition-all flex-shrink-0 mt-1" />
                                        </div>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                          {item.desc}
                                        </p>
                                      </Link>
                                    </motion.div>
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
                          className={`relative px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 block group ${
                            location.pathname === link.path
                              ? "text-accent bg-accent/10"
                              : "text-foreground hover:text-accent hover:bg-accent/5"
                          }`}
                        >
                          {/* Premium gradient underline on hover */}
                          <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent group-hover:w-full transition-all duration-300" />
                          {link.label}
                        </Link>
                      </motion.li>
                    )
                  )}
                </ul>
              </div>

              {/* CTA Button */}
              <div className="hidden lg:flex items-center gap-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to="/contact"
                    onClick={handleLinkClick}
                    className="group relative inline-flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] text-white text-sm font-bold rounded-xl shadow-[0_0_25px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)] transition-all duration-300 hover:bg-[position:100%_0] overflow-hidden"
                  >
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                    <span className="absolute -inset-1 bg-gradient-to-r from-accent/0 via-accent/50 to-accent/0 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="relative z-10">استشارة مجانية</span>
                    <ArrowLeft className="w-4 h-4 relative z-10 group-hover:translate-x-[-3px] transition-transform duration-300" />
                  </Link>
                </motion.div>
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={toggleMobile}
                className="lg:hidden relative group min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl bg-card/80 backdrop-blur-md border border-border shadow-sm hover:bg-card transition-all"
                aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
              >
                <motion.div
                  animate={{ rotate: mobileOpen ? 90 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {mobileOpen ? (
                    <X className="w-5 h-5 text-foreground" />
                  ) : (
                    <Menu className="w-5 h-5 text-foreground" />
                  )}
                </motion.div>
              </button>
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
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              dir="rtl"
              className="mobile-menu-container fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm bg-background/98 backdrop-blur-2xl z-50 shadow-2xl flex flex-col"
              onMouseDown={(e) => {
                // Prevent event bubbling that might interfere with navigation
                e.stopPropagation();
              }}
            >

              {/* Header */}
              <div className="p-6 flex items-center justify-between">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Logo size="default" linkTo={null} />
                </motion.div>
                <motion.button
                  onClick={handleMobileClose}
                  onMouseDown={handleMobileClose}
                  className="p-2 rounded-xl bg-muted hover:bg-accent/10 text-foreground hover:text-accent transition-all"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-5 h-5" />
                </motion.button>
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
                        <span className="block mb-3 text-xs font-bold text-accent uppercase tracking-widest pl-4">
                          {link.label}
                        </span>
                        <div className="space-y-1">
                          {link.megaMenu.map((item, idx) => (
                            <motion.div
                              key={item.label}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                delay: index * 0.1 + idx * 0.05,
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
                  to="/contact"
                  onClick={handleLinkClick}
                  onMouseDown={handleLinkClick}
                  className="group relative flex items-center justify-center w-full py-4 bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] text-white font-bold rounded-xl shadow-lg shadow-accent/30 hover:shadow-accent/50 active:scale-95 transition-all overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-active:translate-x-[200%] transition-transform duration-700" />
                  <span className="relative flex items-center gap-2">
                    احجز استشارة مجانية
                    <ArrowLeft className="w-4 h-4" />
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