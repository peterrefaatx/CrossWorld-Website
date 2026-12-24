import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { getWhatsAppUrl } from "@/config/constants";

function WhatsAppIcon({ className = "w-6 h-6", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      {...props}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.11 7.44C8.94 7.44 8.67 7.51 8.44 7.76C8.21 8.01 7.56 8.63 7.56 9.88C7.56 11.13 8.47 12.35 8.6 12.52C8.73 12.69 10.4 15.27 12.96 16.37C15.1 17.29 15.53 17.11 16 17.06C16.47 17.01 17.52 16.44 17.74 15.82C17.96 15.2 17.96 14.67 17.89 14.56C17.82 14.45 17.65 14.38 17.39 14.25C17.13 14.12 15.84 13.49 15.6 13.4C15.36 13.31 15.19 13.27 15.02 13.52C14.85 13.77 14.36 14.38 14.21 14.56C14.06 14.74 13.91 14.76 13.65 14.63C13.39 14.5 12.56 14.23 11.58 13.35C10.82 12.67 10.3 11.83 10.15 11.58C10 11.33 10.13 11.19 10.26 11.06C10.38 10.94 10.53 10.74 10.66 10.59C10.79 10.44 10.83 10.33 10.92 10.16C11.01 10 10.97 9.85 10.9 9.72C10.83 9.59 10.26 8.21 10.02 7.64C9.79 7.08 9.56 7.16 9.39 7.15C9.23 7.15 9.04 7.44 9.11 7.44Z" />
    </svg>
  );
}

export default function WhatsAppButton() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const chatboxRef = useRef(null);

  // Detect language directly from URL path or i18n
  const currentLang = location.pathname.startsWith("/en")
    ? "en"
    : location.pathname.startsWith("/ar")
    ? "ar"
    : i18n.language && i18n.language.startsWith("en")
    ? "en"
    : "ar";
  const isRTL = currentLang === "ar";
  const isReadingSurface =
    location.pathname.includes("/articles") || location.pathname.includes("/article/");
  const isContactRoute = location.pathname.includes("/contact");
  const isHomeRoute = /^\/(ar|en)?\/?$/.test(location.pathname);
  const [isOverHero, setIsOverHero] = useState(isHomeRoute);

  const whatsappUrl = getWhatsAppUrl("default", isRTL);

  // Hide floating WhatsApp button while viewing the homepage hero section
  useEffect(() => {
    const checkHeroVisibility = () => {
      const heroEl = document.querySelector('[data-hero-section="true"]');
      if (!heroEl) {
        setIsOverHero(isHomeRoute && window.scrollY < window.innerHeight * 0.6);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setIsOverHero(rect.bottom > 180);
    };

    checkHeroVisibility();
    window.addEventListener("scroll", checkHeroVisibility, { passive: true });
    window.addEventListener("resize", checkHeroVisibility, { passive: true });
    const timer = setTimeout(checkHeroVisibility, 250);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", checkHeroVisibility);
      window.removeEventListener("resize", checkHeroVisibility);
    };
  }, [location.pathname, isHomeRoute]);

  const hideWhileOnHero = isOverHero && !isOpen;

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (
        isOpen &&
        chatboxRef.current &&
        !chatboxRef.current.contains(e.target) &&
        !e.target.closest(".whatsapp-main-trigger")
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const currentTime = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isContactRoute) return null;

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      aria-hidden={hideWhileOnHero}
      className={`whatsapp-floating-container fixed z-[9990] select-none transition-[opacity,transform] duration-300 ${
        hideWhileOnHero
          ? "opacity-0 translate-y-4 pointer-events-none"
          : "opacity-100 translate-y-0 pointer-events-auto"
      }`}
      style={{
        bottom: "14px",
        ...(isRTL ? { right: "14px" } : { left: "14px" }),
      }}
    >
      {/* 1. Tooltip (Visible when closed outside reading/hub surfaces to avoid covering article headlines) */}
      {!isOpen && !isReadingSurface && (
        <div
          onClick={toggleOpen}
          className={`whatsapp-tooltip absolute bottom-2.5 flex items-center gap-1.5 py-2 px-3.5 bg-[#f3f4f6] hover:bg-[#e5e7eb] text-[#1f2937] text-xs font-semibold rounded-full border-0 shadow-md cursor-pointer whitespace-nowrap transition-[background-color,transform] duration-200 hover:-translate-y-0.5 active:translate-y-0 select-none ${
            isRTL ? "right-[72px]" : "left-[72px]"
          }`}
        >
          <span>{isRTL ? "تحتاج مساعدة؟ تحدث معنا" : "Need help? Chat with us."}</span>
          {/* Tooltip pointer arrow */}
          <span
            className={`absolute top-1/2 -translate-y-1/2 w-0 h-0 border-y-[6px] border-y-transparent ${
              isRTL
                ? "-right-1.5 border-l-[6px] border-l-[#f3f4f6]"
                : "-left-1.5 border-r-[6px] border-r-[#f3f4f6]"
            }`}
          />
        </div>
      )}

      {/* 2. Floating Circular WhatsApp Button */}
      <button
        type="button"
        onClick={toggleOpen}
        tabIndex={hideWhileOnHero ? -1 : 0}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close WhatsApp chat" : "Open WhatsApp chat"}
        className={`whatsapp-main-trigger ${
          isReadingSurface ? "w-12 h-12 sm:w-[56px] sm:h-[56px]" : "w-[60px] h-[60px]"
        } rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(37,211,102,0.4)] hover:shadow-[0_8px_22px_rgba(37,211,102,0.45)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 active:scale-[0.94] cursor-pointer relative z-10 border-0 outline-none focus:outline-none ring-0 focus:ring-0`}
      >
        <WhatsAppIcon
          className={`${isReadingSurface ? "w-6 h-6 sm:w-7 sm:h-7" : "w-8 h-8"} fill-white absolute transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? "opacity-0 scale-50 rotate-90" : "opacity-100 scale-100 rotate-0"
          }`}
        />
        <X
          className={`${isReadingSurface ? "w-5 h-5 sm:w-6 sm:h-6" : "w-7 h-7"} text-white absolute transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 -rotate-90"
          }`}
          aria-hidden="true"
        />
      </button>

      {/* 3. WhatsApp Chat Box */}
      {isOpen && (
        <div
          ref={chatboxRef}
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Chatbox"
          className={`whatsapp-card-enter absolute bottom-[72px] w-[350px] max-w-[calc(100vw-28px)] bg-white rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.25)] border-0 overflow-hidden flex flex-col z-20 ${
            isRTL ? "right-0" : "left-0"
          }`}
        >
          {/* Header */}
          <div className="bg-[#075E54] text-white p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 p-1">
                <img
                  src="/images/logostencil.svg"
                  alt="CrossWorld"
                  className="w-full h-full object-contain"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#25D366]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className={`font-bold text-sm text-white leading-tight ${isRTL ? "font-cairo" : "font-heading"}`}>
                  CrossWorld
                </span>
                <span className="text-[11px] text-white/85 leading-tight mt-0.5">
                  {isRTL ? "نرد عادة خلال دقائق" : "Usually replies within minutes"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-0 outline-none"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Body */}
          <div
            className="p-4 bg-[#EFEAE2] flex flex-col gap-2 min-h-[160px] max-h-[260px] overflow-y-auto"
            style={{
              backgroundImage:
                "radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            <div className="self-start max-w-[85%] bg-[#DCF8C6] text-slate-800 p-3 rounded-xl rounded-tr-none text-xs leading-relaxed shadow-xs relative">
              <span className="block font-bold text-[11px] text-[#075E54] mb-1">
                CrossWorld
              </span>
              <p className="whitespace-pre-line text-slate-800 font-normal">
                {isRTL
                  ? "مرحباً بك!\nاجعل حلم الإقامة في إسبانيا واقعاً سلساً.. ما نوع الإقامة التي تهمك؟"
                  : "Welcome to CrossWorld!\nMake living in Spain a seamless reality.. What type of residency are you interested in?"}
              </p>
              <span className="block text-[10px] text-slate-500 mt-1.5 text-end font-medium">
                {currentTime}
              </span>
            </div>
          </div>

          {/* Footer with Direct Universal WhatsApp Link */}
          <div className="p-3 bg-[#F0F2F5] border-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#075E54] hover:bg-[#054c44] text-white font-bold text-sm shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer border-0 outline-none"
            >
              <WhatsAppIcon className="w-5 h-5 fill-current" />
              <span className={isRTL ? "font-cairo" : "font-heading"}>
                {isRTL ? "ابدأ المحادثة" : "Start Chat"}
              </span>
            </a>
          </div>
        </div>
      )}

      {/* Inline styles for smooth icon morph, card rise & cookie consent suppression */}
      <style>{`
        @keyframes whatsapp-card-rise {
          0% { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.97); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes whatsapp-tooltip-glide {
          0% { opacity: 0; transform: translate3d(6px, 0, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .whatsapp-card-enter {
          animation: whatsapp-card-rise 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: bottom;
        }
        .whatsapp-tooltip {
          animation: whatsapp-tooltip-glide 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .whatsapp-card-enter,
          .whatsapp-tooltip {
            animation: none !important;
          }
          .whatsapp-main-trigger,
          .whatsapp-main-trigger svg {
            transition: none !important;
          }
        }
        .whatsapp-main-trigger {
          border: none !important;
          outline: none !important;
          -webkit-tap-highlight-color: transparent !important;
        }
        .whatsapp-main-trigger:focus,
        .whatsapp-main-trigger:focus-visible,
        .whatsapp-main-trigger:active {
          border: none !important;
          outline: none !important;
          box-shadow: 0 4px 16px rgba(37,211,102,0.4) !important;
        }
        body.cookie-consent-active .whatsapp-floating-container {
          opacity: 0 !important;
          pointer-events: none !important;
          transform: scale(0.85) !important;
          transition: opacity 0.3s ease, transform 0.3s ease !important;
        }
        @media (max-width: 1023px) {
          body.article-sticky-bar-active .whatsapp-floating-container {
            opacity: 0 !important;
            pointer-events: none !important;
            transform: translateY(16px) scale(0.9) !important;
            transition: opacity 0.2s ease, transform 0.2s ease !important;
          }
        }
      `}</style>
    </div>
  );
}
