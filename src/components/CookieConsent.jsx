import React, { useState, useEffect, memo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, BarChart3 } from "lucide-react";

const COOKIE_STORAGE_KEY = "crossworld_cookie_consent_v2";

function CookieConsent() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [isVisible, setIsVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Expose quick reset function on window for testing
    window.showCookieConsent = () => {
      try {
        localStorage.removeItem(COOKIE_STORAGE_KEY);
        localStorage.removeItem("crossworld_cookie_consent");
      } catch (e) {}
      setIsVisible(true);
    };

    // Check if forced via URL parameter (e.g. ?cookies=reset or #cookies)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("cookies") === "reset" || window.location.hash === "#cookies") {
      try {
        localStorage.removeItem(COOKIE_STORAGE_KEY);
        localStorage.removeItem("crossworld_cookie_consent");
      } catch (e) {}
      setIsVisible(true);
      return;
    }

    // Check if user has already made a cookie choice
    try {
      const consent = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!consent) {
        // Subtle delay for smooth entrance
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 500);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      // In case localStorage is blocked
      setIsVisible(true);
    }
  }, []);

  // Manage body class while cookie consent is active so other floating elements (like WhatsApp) remain underneath
  useEffect(() => {
    if (isVisible) {
      document.body.classList.add("cookie-consent-active");
    } else {
      document.body.classList.remove("cookie-consent-active");
    }
    return () => {
      document.body.classList.remove("cookie-consent-active");
    };
  }, [isVisible]);

  const handleAccept = () => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, "accepted");
    } catch (e) {
      // Ignore localStorage errors
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
      });
    }
    setIsVisible(false);
    setShowModal(false);
  };

  const handleDecline = () => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, "declined");
    } catch (e) {
      // Ignore localStorage errors
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    setIsVisible(false);
    setShowModal(false);
  };

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <div
            dir={isRTL ? "rtl" : "ltr"}
            className="fixed bottom-0 inset-x-0 w-full z-[99999] pointer-events-auto"
            aria-live="polite"
            role="region"
            aria-label={isRTL ? "موافقة ملفات تعريف الارتباط" : "Cookie Consent"}
          >
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              className={`w-full bg-[#032C48] text-white border-t border-white/15 shadow-[0_-10px_35px_rgba(0,0,0,0.55)] px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 ${
                isRTL ? "font-baloo" : "font-roboto"
              }`}
            >
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3.5 sm:gap-6">
                {/* Notice Body Text + Inline Learn More Link */}
                <div className="flex-1 text-xs sm:text-sm text-slate-100/95 leading-relaxed font-normal text-center md:text-start">
                  <span>
                    {t(
                      "cookies.text",
                      "By clicking Accept or continuing to use our site you agree to the use of cookies to analyze site usage and to enhance your browsing experience on our website."
                    )}
                  </span>{" "}
                  <button
                    type="button"
                    onClick={() => setShowModal(true)}
                    className="underline font-semibold text-white hover:text-[#B3DEE2] transition-colors cursor-pointer inline-block ms-1.5 whitespace-nowrap"
                  >
                    {t("cookies.learnMore", "Learn More")}
                  </button>
                </div>

                {/* Button Actions: Decline (ghost with border) & Accept (crisp white) */}
                <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto shrink-0 justify-center md:justify-end">
                  <button
                    type="button"
                    onClick={handleDecline}
                    className="flex-1 md:flex-initial px-5 py-2 sm:py-2.5 rounded-lg font-semibold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 active:bg-white/25 border border-white/30 transition-all text-center cursor-pointer select-none whitespace-nowrap"
                  >
                    {t("cookies.decline", "Decline")}
                  </button>
                  <button
                    type="button"
                    onClick={handleAccept}
                    className="flex-1 md:flex-initial px-6 sm:px-7 py-2 sm:py-2.5 rounded-lg font-bold text-xs sm:text-sm text-[#032C48] bg-white hover:bg-slate-100 active:bg-slate-200 shadow-sm transition-all text-center cursor-pointer select-none border-0 whitespace-nowrap"
                  >
                    {t("cookies.accept", "Accept")}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Learn More / Policy Details Modal */}
      <AnimatePresence>
        {showModal && (
          <div
            dir={isRTL ? "rtl" : "ltr"}
            className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`bg-[#032C48] text-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-white/15 relative overflow-hidden ${
                isRTL ? "font-baloo text-right" : "font-roboto text-left"
              }`}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="absolute top-4 rtl:left-4 ltr:right-4 p-2 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg sm:text-xl font-bold font-cairo text-white mb-2">
                {t("cookies.modalTitle", "Cookie Policy & Preferences")}
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                {t(
                  "cookies.modalDesc",
                  "We use cookies and similar technologies to ensure our website functions securely and reliably, and to analyze traffic so we can provide you with the best possible immigration consulting experience."
                )}
              </p>

              <div className="mb-5 text-xs text-slate-400">
                <span>{isRTL ? "لمزيد من التفاصيل، يُرجى الاطلاع على " : "For more details, please review our "}</span>
                <Link
                  to={`/${currentLang}/privacy-policy#section-9`}
                  rel="nofollow"
                  onClick={() => setShowModal(false)}
                  className="text-[#B3DEE2] hover:underline font-medium inline-flex items-center gap-1"
                >
                  <span>{isRTL ? "سياسة الخصوصية وملفات الارتباط" : "Privacy & Cookie Policy"}</span>
                </Link>
              </div>

              {/* Categories */}
              <div className="space-y-3.5 mb-6 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#B3DEE2] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-white mb-1">
                      {t("cookies.essentialTitle", "Strictly Necessary Cookies")}
                    </h4>
                    <p className="text-slate-300 leading-relaxed text-xs">
                      {t(
                        "cookies.essentialDesc",
                        "These cookies are required for basic site functionality, such as security, language preferences, and form submissions. They cannot be disabled."
                      )}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                  <BarChart3 className="w-5 h-5 text-[#B3DEE2] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-white mb-1">
                      {t("cookies.analyticsTitle", "Analytics & Performance")}
                    </h4>
                    <p className="text-slate-300 leading-relaxed text-xs">
                      {t(
                        "cookies.analyticsDesc",
                        "Help us understand how visitors interact with our pages to improve our content, services, and overall navigation experience."
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleDecline}
                  className="flex-1 py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 transition-colors text-center border border-white/30 cursor-pointer"
                >
                  {t("cookies.decline", "Decline")}
                </button>
                <button
                  type="button"
                  onClick={handleAccept}
                  className="flex-1 py-2.5 px-4 rounded-lg font-bold text-xs sm:text-sm text-[#032C48] bg-white hover:bg-slate-100 transition-colors text-center shadow-sm cursor-pointer"
                >
                  {t("cookies.accept", "Accept")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default memo(CookieConsent);
