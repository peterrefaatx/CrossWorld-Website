import { useState, useEffect, useCallback, memo } from "react";
import { Link, useLocation } from "react-router-dom";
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
        desc: "للعاملين عن بُعد والمستقلين — إقامة قانونية في إسبانيا"
      },
      { 
        label: "إقامة Non-Lucrativa", 
        path: "/non-lucrativa",
        desc: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل"
      },
      { 
        label: "إقامة Arraigo Sociolaboral", 
        path: "/arraigo-sociolaboral",
        desc: "تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي"
      },
      { 
        label: "إقامة Arraigo Socioformativo", 
        path: "/arraigo-socioformativo",
        desc: "إقامة قانونية من خلال التكوين الرسمي والعمل الجزئي"
      },
      { 
        label: "إقامة Arraigo Segunda Oportunidad", 
        path: "/arraigo-segunda-oportunidad",
        desc: "فرصة ثانية لمن فقدوا إقامتهم السابقة في إسبانيا"
      },
      { 
        label: "التسوية الاستثنائية Regularización Excepcional", 
        path: "/regularizacion-excepcional",
        desc: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة"
      },
    ],
  },
  { label: "تواصل معنا", path: "/contact" },
];

// Memoized dropdown component to prevent unnecessary re-renders
const MegaMenuDropdown = memo(({ items, isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="absolute top-[calc(100%+16px)] right-0 w-[620px] bg-background/95 backdrop-blur-3xl rounded-2xl shadow-2xl shadow-black/50 border border-border/50 overflow-hidden z-50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient top border */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent" />
        
        <div className="p-4">
          <div className="grid grid-cols-2 gap-3">
            {items.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03, duration: 0.2 }}
              >
                <Link
                  to={item.path}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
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
));

MegaMenuDropdown.displayName = 'MegaMenuDropdown';

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  // Optimized scroll handler with throttling
  const handleScroll = useCallback(() => {
    const isScrolled = window.scrollY > 50;
    if (isScrolled !== scrolled) {
      setScrolled(isScrolled);
    }
  }, [scrolled]);

  useEffect(() => {
    // Throttle scroll events for better performance
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [handleScroll]);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownOpen && !event.target.closest('.dropdown-container')) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      // Use capture phase for better performance
      document.addEventListener('mousedown', handleClickOutside, true);
      document.addEventListener('touchstart', handleClickOutside, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, [dropdownOpen]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    if (!mobileOpen) return;

    const handleClickOutside = (event) => {
      const mobileMenu = document.querySelector('.mobile-menu-container');
      const hamburgerButton = event.target.closest('button[aria-label*="القائمة"]');
      
      // Don't close if clicking the hamburger button (it has its own toggle)
      if (hamburgerButton) return;
      
      // Close if clicking outside the mobile menu
      if (mobileMenu && !mobileMenu.contains(event.target)) {
        setMobileOpen(false);
      }
    };

    // Prevent body scroll when mobile menu is open
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    
    // Add event listeners
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.body.style.overflow = 'unset';
      document.body.style.touchAction = 'auto';
    };
  }, [mobileOpen]);

  const toggleDropdown = useCallback((e) => {
    e.stopPropagation();
    setDropdownOpen(prev => !prev);
  }, []);

  const closeDropdown = useCallback((e) => {
    if (e) e.stopPropagation();
    setDropdownOpen(false);
  }, []);

  const toggleMobile = useCallback((e) => {
    e.stopPropagation();
    setMobileOpen(prev => !prev);
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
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
        {/* Background with gradient */}
        <motion.div 
          className={`w-full transition-all duration-500 ${
            scrolled 
              ? "bg-background/95 backdrop-blur-2xl shadow-2xl shadow-black/20" 
              : "bg-background/60 backdrop-blur-md"
          }`}
        >
          {/* Animated gradient line */}
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: scrolled ? 1 : 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent origin-center"
          />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
            <div className={`flex items-center justify-between transition-all duration-500 ${
              scrolled ? "py-3" : "py-5"
            }`}>
              
              {/* Logo - Left Side (Right in RTL) */}
              <motion.div 
                className="flex items-center"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <Link to="/" className="relative group">
                  {/* Glow effect */}
                  <div className="absolute -inset-3 bg-gradient-to-r from-accent/0 via-accent/30 to-accent/0 rounded-lg blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <Logo />
                </Link>
              </motion.div>

              {/* Center Menu - Desktop */}
              <div className="hidden lg:flex flex-1 justify-center">
                <ul className="flex items-center gap-2">
                  {navLinks.map((link, index) =>
                    link.megaMenu ? (
                      <motion.li 
                        key={link.label} 
                        className="relative dropdown-container"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                      >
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
                        
                        <MegaMenuDropdown 
                          items={link.megaMenu}
                          isOpen={dropdownOpen}
                          onClose={closeDropdown}
                        />
                      </motion.li>
                    ) : (
                      <motion.li 
                        key={link.label}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                      >
                        <Link
                          to={link.path}
                          className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
                            location.pathname === link.path
                              ? "text-accent bg-accent/10"
                              : "text-foreground hover:text-accent hover:bg-accent/5"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </motion.li>
                    )
                  )}
                </ul>
              </div>

              {/* CTA Button - Right Side (Left in RTL) */}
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
                    className="group relative inline-flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] text-white text-sm font-bold rounded-xl shadow-[0_0_25px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)] transition-all duration-300 hover:bg-[position:100%_0] overflow-hidden"
                  >
                    {/* Shine effect */}
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                    
                    {/* Glow pulse */}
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
                aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              >
                <motion.div
                  animate={{ rotate: mobileOpen ? 90 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
                </motion.div>
              </button>
            </div>
          </div>
        </motion.div>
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
              onClick={(e) => {
                e.stopPropagation();
                closeMobile();
              }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
            />
            
            {/* Mobile Menu Panel */}
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              dir="rtl"
              className="mobile-menu-container fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm bg-background/98 backdrop-blur-2xl z-50 shadow-2xl flex flex-col border-l border-white/10"
            >
              {/* Gradient top border */}
              <div className="h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              
              {/* Header */}
              <div className="p-6 flex items-center justify-between border-b border-border">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Logo size="default" linkTo={null} />
                </motion.div>
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeMobile();
                  }}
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
                        className="pt-4 border-t border-border"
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
                              transition={{ delay: (index * 0.1) + (idx * 0.05) }}
                            >
                          <Link
                            to={item.path}
                            onClick={(e) => {
                              e.stopPropagation();
                              closeMobile();
                            }}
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
                          onClick={(e) => {
                            e.stopPropagation();
                            closeMobile();
                          }}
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
                className="p-6 bg-gradient-to-t from-accent/5 to-transparent border-t border-border"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Link
                  to="/contact"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeMobile();
                  }}
                  className="group relative flex items-center justify-center w-full py-4 bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] text-white font-bold rounded-xl shadow-lg shadow-accent/30 hover:shadow-accent/50 active:scale-95 transition-all overflow-hidden"
                >
                  {/* Shine effect */}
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

export default memo(Navbar);