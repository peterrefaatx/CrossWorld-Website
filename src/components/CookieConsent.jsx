import { useState, useEffect, useRef, memo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { X, ShieldCheck, BarChart3, Megaphone, Check } from "lucide-react";

const COOKIE_STORAGE_KEY = "crossworld_cookie_consent_v2";

function applyGtagConsent({ analytics, ads }) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: analytics ? "granted" : "denied",
      ad_storage: ads ? "granted" : "denied",
      ad_user_data: ads ? "granted" : "denied",
      ad_personalization: ads ? "granted" : "denied",
    });
  }
}

function CookieConsent() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language || "ar";
  const isRTL = currentLang === "ar" || currentLang.startsWith("ar");

  const [isVisible, setIsVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(false);
  const settingsBtnRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    window.showCookieConsent = () => {
      try {
        localStorage.removeItem(COOKIE_STORAGE_KEY);
        localStorage.removeItem("crossworld_cookie_consent");
      } catch {}
      setAnalyticsEnabled(false);
      setAdsEnabled(false);
      setIsVisible(true);
    };

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("cookies") === "reset" || window.location.hash === "#cookies") {
      try {
        localStorage.removeItem(COOKIE_STORAGE_KEY);
        localStorage.removeItem("crossworld_cookie_consent");
      } catch {}
      setIsVisible(true);
      return;
    }

    try {
      const consent = localStorage.getItem(COOKIE_STORAGE_KEY);
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), 500);
        return () => clearTimeout(timer);
      }
      if (consent === "accepted") {
        setAnalyticsEnabled(true);
        setAdsEnabled(true);
      } else if (consent.startsWith("{")) {
        const parsed = JSON.parse(consent);
        setAnalyticsEnabled(Boolean(parsed.analytics));
        setAdsEnabled(Boolean(parsed.ads));
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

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

  // Modal Escape key handling and focus management
  useEffect(() => {
    if (!showModal) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowModal(false);
        settingsBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showModal]);

  const closeModal = () => {
    setShowModal(false);
    settingsBtnRef.current?.focus();
  };

  const handleAcceptAll = () => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, "accepted");
    } catch {}
    setAnalyticsEnabled(true);
    setAdsEnabled(true);
    applyGtagConsent({ analytics: true, ads: true });
    setIsVisible(false);
    setShowModal(false);
  };

  const handleDeclineAll = () => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, "declined");
    } catch {}
    setAnalyticsEnabled(false);
    setAdsEnabled(false);
    applyGtagConsent({ analytics: false, ads: false });
    setIsVisible(false);
    setShowModal(false);
  };

  const handleSavePreferences = () => {
    try {
      if (analyticsEnabled && adsEnabled) {
        localStorage.setItem(COOKIE_STORAGE_KEY, "accepted");
      } else if (!analyticsEnabled && !adsEnabled) {
        localStorage.setItem(COOKIE_STORAGE_KEY, "declined");
      } else {
        localStorage.setItem(
          COOKIE_STORAGE_KEY,
          JSON.stringify({ analytics: analyticsEnabled, ads: adsEnabled })
        );
      }
    } catch {}
    applyGtagConsent({ analytics: analyticsEnabled, ads: adsEnabled });
    setIsVisible(false);
    setShowModal(false);
  };

  const equalBtnClass =
    "px-4 sm:px-5 py-2 min-h-[38px] sm:min-h-[40px] rounded-lg font-bold text-xs sm:text-sm text-[#032C48] bg-white hover:bg-[#F1F5F9] active:bg-[#E2E8F0] border border-white transition-colors text-center cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:ring-offset-2 focus-visible:ring-offset-[#032C48]";

  return (
    <>
      {isVisible && (
        <div
          dir={isRTL ? "rtl" : "ltr"}
          className="fixed bottom-0 inset-x-0 w-full z-[99999] pointer-events-auto animate-cookie-slide-up"
          aria-live="polite"
          role="region"
          aria-label={isRTL ? "تفضيلات ملفات تعريف الارتباط" : "Cookie Consent"}
        >
          <div
            className={`w-full bg-[#032C48] text-white border-t border-white/15 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 ${
              isRTL ? "font-cairo" : "font-heading"
            }`}
          >
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 md:gap-6">
              <p className="flex-1 text-[11.5px] sm:text-[13px] text-white/90 leading-[1.5] font-normal text-start">
                <span>
                  {t(
                    "cookies.text",
                    "We use essential cookies to keep this site working, and optional analytics and advertising cookies only with your consent."
                  )}
                </span>{" "}
                <button
                  ref={settingsBtnRef}
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="underline underline-offset-2 font-bold text-white hover:text-[#F15F22] transition-colors cursor-pointer whitespace-nowrap ms-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22] focus-visible:rounded-[4px]"
                >
                  {t("cookies.learnMore", "Settings")}
                </button>
              </p>

              <div className="grid grid-cols-2 md:flex items-center gap-2 sm:gap-2.5 shrink-0">
                <button type="button" onClick={handleDeclineAll} className={equalBtnClass}>
                  {t("cookies.decline", "Decline")}
                </button>
                <button type="button" onClick={handleAcceptAll} className={equalBtnClass}>
                  {t("cookies.accept", "Accept All")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div
          dir={isRTL ? "rtl" : "ltr"}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-[#021A2B]/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
        >
          <div
            className={`bg-white text-[#032C48] rounded-lg max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-[#E2E8F0] relative animate-modal-pop ${
              isRTL ? "font-cairo text-right" : "font-heading text-left"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3 id="cookie-modal-title" className="text-lg font-black text-[#032C48] leading-snug">
                {t("cookies.modalTitle", "Cookie Preferences")}
              </h3>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-lg bg-[#EEF4F8] text-[#032C48] hover:bg-[#E2E8F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
                aria-label={t("cookies.close", isRTL ? "إغلاق" : "Close")}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed mb-4">
              {t(
                "cookies.modalDesc",
                "Choose which optional cookies you allow. Analytics and advertising remain off until you opt in."
              )}{" "}
              <Link
                to={`/${currentLang}/privacy-policy/#section-9`}
                rel="nofollow"
                onClick={closeModal}
                className="text-[#C2410C] hover:text-[#9A3412] underline underline-offset-2 font-bold"
              >
                {isRTL ? "سياسة الخصوصية" : "Privacy Policy"}
              </Link>
            </p>

            <div className="space-y-2.5 mb-5">
              {/* Strictly Necessary */}
              <div className="p-3.5 rounded-lg bg-[#EEF4F8] flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-[#032C48] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-xs sm:text-[13px] font-bold text-[#032C48]">
                      {t("cookies.essentialTitle", "Strictly Necessary Cookies")}
                    </h4>
                    <p className="text-[11.5px] sm:text-xs text-[#475569] leading-relaxed mt-0.5">
                      {t(
                        "cookies.essentialDesc",
                        "Required for security, language settings, and core functionality. Always active."
                      )}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="w-[18px] h-[18px] rounded-[5px] bg-[#94A3B8] text-white flex items-center justify-center shrink-0 mt-0.5"
                >
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              </div>

              {/* Analytics */}
              <label className="p-3.5 rounded-lg bg-[#EEF4F8] flex items-start justify-between gap-3 cursor-pointer select-none">
                <div className="flex items-start gap-2.5 min-w-0">
                  <BarChart3 className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-xs sm:text-[13px] font-bold text-[#032C48]">
                      {t("cookies.analyticsTitle", "Analytics & Performance")}
                    </h4>
                    <p className="text-[11.5px] sm:text-xs text-[#475569] leading-relaxed mt-0.5">
                      {t(
                        "cookies.analyticsDesc",
                        "Helps us understand page usage so we can improve content and navigation."
                      )}
                    </p>
                  </div>
                </div>
                <span className="relative flex items-center justify-center mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={analyticsEnabled}
                    onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#F15F22]/40 ${
                      analyticsEnabled
                        ? "bg-[#F15F22] border-[#F15F22] text-white"
                        : "bg-white border-[#94A3B8]"
                    }`}
                  >
                    {analyticsEnabled && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </span>
              </label>

              {/* Advertising */}
              <label className="p-3.5 rounded-lg bg-[#EEF4F8] flex items-start justify-between gap-3 cursor-pointer select-none">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Megaphone className="w-4 h-4 text-[#F15F22] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-xs sm:text-[13px] font-bold text-[#032C48]">
                      {t("cookies.adsTitle", "Advertising & Measurement")}
                    </h4>
                    <p className="text-[11.5px] sm:text-xs text-[#475569] leading-relaxed mt-0.5">
                      {t(
                        "cookies.adsDesc",
                        "Used to measure campaign effectiveness and personalize relevant ads."
                      )}
                    </p>
                  </div>
                </div>
                <span className="relative flex items-center justify-center mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={adsEnabled}
                    onChange={(e) => setAdsEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#F15F22]/40 ${
                      adsEnabled
                        ? "bg-[#F15F22] border-[#F15F22] text-white"
                        : "bg-white border-[#94A3B8]"
                    }`}
                  >
                    {adsEnabled && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDeclineAll}
                className="py-2.5 px-4 rounded-lg font-bold text-xs sm:text-sm text-[#032C48] bg-[#EEF4F8] hover:bg-[#E2E8F0] border border-[#CBD5E1] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                {t("cookies.decline", "Decline")}
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                className="py-2.5 px-4 rounded-lg font-bold text-xs sm:text-sm text-white bg-[#032C48] hover:bg-[#053E64] border border-[#032C48] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F15F22]"
              >
                {t("cookies.save", "Save Preferences")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default memo(CookieConsent);
