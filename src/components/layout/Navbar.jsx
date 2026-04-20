import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, MessageCircle, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "../Logo";

const navLinks = [
  { label: "الرئيسية", path: "/" },
  { label: "من نحن", path: "/about" },
  {
    label: "خدماتنا",
    megaMenu: [
      { 
        label: "تأشيرة الرحل الرقميين", 
        path: "/nomadas-digitales",
        desc: "للعاملين عن بُعد والمستقلين — إقامة قانونية في إسبانيا"
      },
      { 
        label: "تأشيرة الإقامة غير الربحية", 
        path: "/non-lucrativa",
        desc: "للمقيمين بدخل ثابت من خارج إسبانيا دون الحاجة للعمل"
      },
      { 
        label: "إقامة Arraigo Sociolaboral", 
        path: "/arraigo-sociolaboral",
        desc: "تسوية الوضع القانوني من خلال عقد عمل واندماج اجتماعي"
      },
      { 
        label: "التسوية الاستثنائية", 
        path: "/regularizacion-excepcional",
        desc: "فرصة محدودة لتقنين الأوضاع — شروط مبسطة ومعالجة سريعة"
      },
    ],
  },
  { label: "تواصل معنا", path: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location]);

  return (
    <>
      <motion.nav
        dir="rtl"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 w-full`}
      >
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent pointer-events-none" />
        
        <div 
          className={`w-full transition-all duration-500 relative ${
            scrolled 
              ? "bg-gradient-to-r from-card/95 via-card/90 to-card/95 backdrop-blur-2xl shadow-2xl shadow-black/30 border-b border-accent/20 py-2 px-4 sm:px-6 lg:px-12" 
              : "bg-gradient-to-r from-card/40 via-card/30 to-card/40 backdrop-blur-md border-b border-accent/10 py-4 px-4 sm:px-6 lg:px-12"
          }`}
        >
          {/* Accent line on scroll */}
          {scrolled && (
            <motion.div 
              layoutId="navbar-accent"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent"
            />
          )}
          
          <div className="flex items-center justify-between flex-row-reverse lg:flex-row">
            {/* Hamburger - First in RTL mobile */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden relative group min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl bg-card/80 backdrop-blur-md border border-border shadow-sm hover:bg-card transition-all"
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            >
              {mobileOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
            </button>

            {/* Brand */}
            <div className="flex items-center mr-4 group">
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute -inset-2 bg-gradient-to-r from-accent/0 via-accent/20 to-accent/0 rounded-lg blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Logo />
              </div>
            </div>

            {/* Desktop Nav - Centered */}
            <div className="hidden lg:flex flex-1 justify-center">
              <ul className="flex items-center gap-1">
              {navLinks.map((link) =>
                link.megaMenu ? (
                  <li key={link.label} className="relative">
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className={`relative flex items-center gap-1 px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-300 group ${
                        location.pathname.startsWith("/nomadas") || location.pathname.startsWith("/non-lucrativa") || location.pathname.startsWith("/arraigo") || location.pathname.startsWith("/regularizacion")
                          ? "text-accent bg-accent/10 shadow-lg shadow-accent/20"
                          : "text-foreground/70 hover:text-foreground hover:bg-accent/5"
                      }`}
                    >
                      {link.label}
                      <ChevronDown className={`w-4 h-4 transition-all duration-300 ${dropdownOpen ? "rotate-180 text-accent" : ""}`} />
                      {/* Underline animation */}
                      <span className={`absolute bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent transition-all duration-300 ${
                        dropdownOpen || location.pathname.startsWith("/nomadas") || location.pathname.startsWith("/non-lucrativa") || location.pathname.startsWith("/arraigo") || location.pathname.startsWith("/regularizacion") ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                      }`} />
                    </button>
                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="absolute top-[calc(100%+12px)] right-0 w-[600px] bg-card/95 backdrop-blur-2xl rounded-2xl shadow-2xl shadow-black/20 border border-border overflow-hidden p-4"
                        >
                          <div className="grid grid-cols-2 gap-3">
                            {link.megaMenu.map((item) => (
                              <Link
                                key={item.label}
                                to={item.path}
                                className="group p-4 rounded-xl hover:bg-accent/5 border border-transparent hover:border-accent/20 transition-all duration-300"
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
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                ) : (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className={`relative px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-300 group ${
                        location.pathname === link.path
                          ? "text-accent bg-accent/10 shadow-lg shadow-accent/20"
                          : "text-foreground/70 hover:text-foreground hover:bg-accent/5"
                      }`}
                    >
                      {link.label}
                      {/* Underline animation */}
                      <span className={`absolute bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent transition-all duration-300 ${
                        location.pathname === link.path ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                      }`} />
                    </Link>
                  </li>
                )
              )}
            </ul>
            </div>

            {/* CTA + Desktop spacing */}
            <div className="hidden lg:flex items-center gap-4">
              <a
                href="https://wa.me/34604811874?text=مرحباً، أود الاستفسار عن خدماتكم"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#25D366]/20 to-[#25D366]/10 text-[#25D366] text-sm font-semibold rounded-full hover:from-[#25D366]/30 hover:to-[#25D366]/20 transition-all duration-300 border border-[#25D366]/20 hover:border-[#25D366]/40 hover:shadow-lg hover:shadow-[#25D366]/20"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-[#25D366]/0 via-[#25D366]/10 to-[#25D366]/0 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <MessageCircle className="w-4 h-4 group-hover:scale-110 transition-transform relative z-10" />
                <span className="relative z-10">واتساب</span>
              </a>
              <Link
                to="/contact"
                className="group relative overflow-hidden inline-flex items-center justify-center gap-2 px-7 py-3 bg-gradient-to-r from-accent via-accent to-accent/80 text-white text-sm font-bold rounded-full transition-all duration-300 hover:shadow-2xl hover:shadow-accent/40 hover:-translate-y-0.5 border border-accent/50 hover:border-accent"
              >
                {/* Glow effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-accent/0 via-accent/50 to-accent/0 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                
                <span className="relative z-10">استشارة مجانية</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-40"
            />
            <motion.div
              initial={{ x: "100%", borderTopLeftRadius: "50%", borderBottomLeftRadius: "50%" }}
              animate={{ x: 0, borderTopLeftRadius: "0%", borderBottomLeftRadius: "0%" }}
              exit={{ x: "100%", borderTopLeftRadius: "50%", borderBottomLeftRadius: "50%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              dir="rtl"
              className="fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm bg-card/95 backdrop-blur-2xl z-50 shadow-2xl flex flex-col border-l border-border"
            >
              <div className="p-6 flex items-center justify-between">
                <Logo size="default" linkTo={null} />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                <ul className="space-y-2 mt-4">
                  {navLinks.map((link) =>
                    link.megaMenu ? (
                      <li key={link.label} className="pt-4 border-t border-border mt-4">
                        <span className="block mb-4 text-xs font-bold text-muted-foreground uppercase tracking-widest pl-4">
                          {link.label}
                        </span>
                        <div className="space-y-1">
                          {link.megaMenu.map((item) => (
                            <Link
                              key={item.label}
                              to={item.path}
                              onClick={() => setMobileOpen(false)}
                              className="block px-4 py-3 text-sm font-semibold rounded-2xl transition-all text-foreground/70 hover:text-accent hover:bg-accent/5"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <Link
                          to={link.path}
                          onClick={() => setMobileOpen(false)}
                          className={`block px-4 py-3.5 text-sm font-bold rounded-2xl transition-all ${
                            location.pathname === link.path
                              ? "bg-accent/10 text-accent"
                              : "text-foreground/70 hover:bg-muted"
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>
              
              <div className="p-6 bg-muted/50 backdrop-blur-md">
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center w-full py-4 bg-accent text-white font-bold rounded-2xl shadow-lg shadow-accent/25 hover:opacity-90 active:scale-95 transition-all"
                >
                  احجز استشارة مجانية
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}