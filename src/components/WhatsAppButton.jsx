import { FloatingWhatsApp } from "@carlos8a/react-whatsapp-floating-button";
import { useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

export default function WhatsAppButton() {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  // Detect language directly from URL path or i18n
  const currentLang = location.pathname.startsWith('/en')
    ? 'en'
    : location.pathname.startsWith('/ar')
    ? 'ar'
    : (i18n.language && i18n.language.startsWith('en'))
    ? 'en'
    : 'ar';
  const isRTL = currentLang === 'ar';

  // Ensure document direction matches language
  useEffect(() => {
    const expectedDir = isRTL ? 'rtl' : 'ltr';
    if (document.documentElement.dir !== expectedDir) {
      document.documentElement.dir = expectedDir;
      document.documentElement.lang = currentLang;
    }
  }, [isRTL, currentLang]);

  // Click handler on WhatsApp button: spin animation and toggle open/close
  useEffect(() => {
    const btn = document.querySelector(".floating-whatsapp-button, div[class*='_whatsappButton_']");
    if (!btn) return;

    const handleBtnClick = () => {
      // 1. Spin animation without layout thrashing / forced reflow
      btn.classList.remove("whatsapp-spin-anim");
      requestAnimationFrame(() => {
        btn.classList.add("whatsapp-spin-anim");
        setTimeout(() => {
          btn.classList.remove("whatsapp-spin-anim");
        }, 580);
      });

      // 2. Toggle open/close: if already open, click close button
      const chatbox = document.querySelector("div[class*='_whatsappChatBox_']");
      if (chatbox) {
        const isAlreadyOpen = chatbox.className.includes("_open_") || 
                              chatbox.className.includes("open") ||
                              (chatbox.style.height && chatbox.style.height !== "0px" && chatbox.style.height !== "0");
        if (isAlreadyOpen) {
          const closeBtn = chatbox.querySelector("button[class*='_close_'], button[type='button']");
          if (closeBtn) {
            closeBtn.click();
          }
        }
      }
    };

    btn.addEventListener("click", handleBtnClick);
    return () => {
      btn.removeEventListener("click", handleBtnClick);
    };
  }, []);

  // Click handler on tooltip to also open/toggle WhatsApp chat
  useEffect(() => {
    const handleTooltipClick = (e) => {
      const tooltip = e.target.closest("div[class*='_tooltip_']");
      if (tooltip) {
        const btn = document.querySelector(".floating-whatsapp-button, div[class*='_whatsappButton_']");
        if (btn) {
          btn.click();
        }
      }
    };

    document.addEventListener("click", handleTooltipClick);
    return () => {
      document.removeEventListener("click", handleTooltipClick);
    };
  }, []);

  // Ensure closed WhatsApp chatbox has no focusable descendants (fixes PageSpeed [aria-hidden="true"] audit)
  useEffect(() => {
    const updateInertAndFocus = () => {
      const chatbox = document.querySelector("div[class*='_whatsappChatBox_'], .floating-whatsapp-chatbox");
      if (!chatbox) return;
      const isClosed =
        chatbox.getAttribute("aria-hidden") === "true" ||
        chatbox.className.includes("_close_") ||
        chatbox.style.height === "0px" ||
        chatbox.style.height === "0";

      if (isClosed) {
        chatbox.setAttribute("inert", "");
        chatbox.querySelectorAll("button, input, textarea, a").forEach((el) => {
          el.setAttribute("tabindex", "-1");
        });
      } else {
        chatbox.removeAttribute("inert");
        chatbox.querySelectorAll("button, input, textarea, a").forEach((el) => {
          el.removeAttribute("tabindex");
        });
      }
    };

    updateInertAndFocus();

    const observer = new MutationObserver(updateInertAndFocus);
    const target = document.querySelector("div[class*='_floatingWhatsapp_'], .floating-whatsapp, body");
    if (target) {
      observer.observe(target, { attributes: true, subtree: true, attributeFilter: ["class", "style", "aria-hidden"] });
    }

    return () => observer.disconnect();
  }, []);

  // Custom CSS rules to ensure brand font, same #25D366 green, circular button, rounded start chat button, and proper RTL alignment
  useEffect(() => {
    let style = document.getElementById("crossworld-whatsapp-custom-style");
    if (!style) {
      style = document.createElement('style');
      style.id = "crossworld-whatsapp-custom-style";
      document.head.appendChild(style);
    }

    style.textContent = `
      /* Closed chatbox must not be focusable or visible to assistive tech */
      div[class*="_whatsappChatBox_"][aria-hidden="true"],
      div[class*="_whatsappChatBox_"][class*="_close_"],
      .floating-whatsapp-chatbox[aria-hidden="true"] {
        visibility: hidden !important;
        pointer-events: none !important;
      }
      div[class*="_whatsappChatBox_"][class*="_open_"],
      .floating-whatsapp-chatbox[class*="_open_"] {
        visibility: visible !important;
        pointer-events: auto !important;
      }
      /* Spin Animation on Click */
      @keyframes whatsapp-btn-spin {
        0% { transform: rotate(0deg) scale(1); }
        35% { transform: rotate(180deg) scale(0.86); }
        75% { transform: rotate(375deg) scale(1.08); }
        100% { transform: rotate(360deg) scale(1); }
      }

      .whatsapp-spin-anim {
        animation: whatsapp-btn-spin 0.55s cubic-bezier(0.25, 1, 0.5, 1) !important;
      }

      /* Brand Typography */
      html[dir="rtl"] .floating-whatsapp,
      html[dir="rtl"] .floating-whatsapp *,
      html[dir="rtl"] div[class*="_floatingWhatsapp_"],
      html[dir="rtl"] div[class*="_floatingWhatsapp_"] *,
      html[dir="rtl"] div[class*="_whatsappChatBox_"] * {
        font-family: 'Baloo Bhaijaan 2', 'Cairo', 'Mada', sans-serif !important;
      }

      html[dir="ltr"] .floating-whatsapp,
      html[dir="ltr"] .floating-whatsapp *,
      html[dir="ltr"] div[class*="_floatingWhatsapp_"],
      html[dir="ltr"] div[class*="_floatingWhatsapp_"] *,
      html[dir="ltr"] div[class*="_whatsappChatBox_"] * {
        font-family: 'Roboto', 'Outfit', 'Inter', sans-serif !important;
      }

      div[class*="_statusTitle_"] {
        font-weight: 700 !important;
        font-size: 16px !important;
        letter-spacing: -0.01em !important;
      }

      /* When Cookie Consent is active, keep WhatsApp button underneath / hidden until user decides */
      body.cookie-consent-active .floating-whatsapp-button,
      body.cookie-consent-active div[class*="_whatsappButton_"],
      body.cookie-consent-active div[class*="_floatingWhatsapp_"] {
        z-index: 10 !important;
        opacity: 0 !important;
        pointer-events: none !important;
        transform: scale(0.8) !important;
        transition: opacity 0.3s ease, transform 0.3s ease !important;
      }

      /* Rounded Circle Floating Button (#25D366) */
      .floating-whatsapp-button,
      div[class*="_whatsappButton_"] {
        border-radius: 50% !important;
        bottom: 14px !important;
        background-color: #25D366 !important;
        box-shadow: 0 4px 16px rgba(37, 211, 102, 0.4) !important;
        transition: transform 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease !important;
        width: 60px !important;
        height: 60px !important;
        z-index: 9990 !important;
      }

      html[dir="rtl"] div[class*="_whatsappButton_"],
      .crossworld-whatsapp-rtl div[class*="_whatsappButton_"] {
        right: 14px !important;
        left: auto !important;
      }

      html[dir="ltr"] div[class*="_whatsappButton_"],
      .crossworld-whatsapp-ltr div[class*="_whatsappButton_"] {
        left: 14px !important;
        right: auto !important;
      }

      .floating-whatsapp-button:hover,
      div[class*="_whatsappButton_"]:hover {
        transform: scale(1.06);
        background-color: #1EBE5D !important;
        box-shadow: 0 6px 20px rgba(37, 211, 102, 0.5) !important;
      }

      .floating-whatsapp-button:after,
      div[class*="_whatsappButton_"]:after {
        border-radius: 50% !important;
      }

      /* Chat Header: Official WhatsApp Dark Green #075E54, Sharp Corners */
      .floating-whatsapp-chatbox header,
      .floating-whatsapp-chatbox-header,
      header[class*="_chatHeader_"],
      div[class*="_chatHeader_"] {
        background-color: #075E54 !important;
        border-radius: 7px 7px 0 0 !important;
        border-top-left-radius: 7px !important;
        border-top-right-radius: 7px !important;
        padding: 14px 16px !important;
        min-height: 72px !important;
        box-sizing: border-box !important;
      }

      /* RTL Header Layout */
      html[dir="rtl"] div[class*="_chatHeader_"] {
        direction: rtl !important;
        text-align: right !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
      }

      html[dir="rtl"] div[class*="_status_"] {
        direction: rtl !important;
        text-align: right !important;
        align-items: flex-start !important;
        flex: 1 !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      html[dir="rtl"] div[class*="_statusTitle_"] {
        text-align: right !important;
        width: 100% !important;
        color: #ffffff !important;
      }

      html[dir="rtl"] div[class*="_statusSubtitle_"] {
        text-align: right !important;
        width: 100% !important;
        color: rgba(255, 255, 255, 0.9) !important;
      }

      html[dir="rtl"] button[class*="_close_"] {
        margin-right: auto !important;
        margin-left: 0 !important;
        padding: 6px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      html[dir="rtl"] button[class*="_close_"] svg {
        fill: #ffffff !important;
      }

      /* LTR Header Layout */
      html[dir="ltr"] div[class*="_chatHeader_"] {
        direction: ltr !important;
        text-align: left !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
      }

      html[dir="ltr"] div[class*="_status_"] {
        direction: ltr !important;
        text-align: left !important;
        align-items: flex-start !important;
        flex: 1 !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      html[dir="ltr"] div[class*="_statusTitle_"] {
        text-align: left !important;
        width: 100% !important;
        color: #ffffff !important;
      }

      html[dir="ltr"] div[class*="_statusSubtitle_"] {
        text-align: left !important;
        width: 100% !important;
        color: rgba(255, 255, 255, 0.9) !important;
      }

      html[dir="ltr"] button[class*="_close_"] {
        margin-left: auto !important;
        margin-right: 0 !important;
        padding: 6px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      html[dir="ltr"] button[class*="_close_"] svg {
        fill: #ffffff !important;
      }

      /* ChatBox Positioning & Frame (7px rounded corners, slightly increased width 360px) */
      div[class*="_whatsappChatBox_"],
      .floating-whatsapp-chatbox {
        border-radius: 7px !important;
        width: 360px !important;
        bottom: 82px !important;
        box-shadow: 0 10px 32px rgba(0, 0, 0, 0.22) !important;
        overflow: hidden !important;
      }

      html[dir="rtl"] div[class*="_whatsappChatBox_"],
      .crossworld-whatsapp-rtl div[class*="_whatsappChatBox_"] {
        direction: rtl !important;
        right: 14px !important;
        left: auto !important;
      }

      html[dir="ltr"] div[class*="_whatsappChatBox_"],
      .crossworld-whatsapp-ltr div[class*="_whatsappChatBox_"] {
        direction: ltr !important;
        left: 14px !important;
        right: auto !important;
      }

      @media (max-width: 575px) {
        html[dir="rtl"] div[class*="_whatsappChatBox_"],
        .crossworld-whatsapp-rtl div[class*="_whatsappChatBox_"] {
          right: 14px !important;
          left: auto !important;
          width: 360px !important;
          max-width: calc(100% - 28px) !important;
          margin: 0 !important;
          border-radius: 7px !important;
        }
        html[dir="ltr"] div[class*="_whatsappChatBox_"],
        .crossworld-whatsapp-ltr div[class*="_whatsappChatBox_"] {
          left: 14px !important;
          right: auto !important;
          width: 360px !important;
          max-width: calc(100% - 28px) !important;
          margin: 0 !important;
          border-radius: 7px !important;
        }
      }

      /* CHAT BODY & MESSAGE BUBBLE - RTL (ARABIC) */
      html[dir="rtl"] div[class*="_chatBody_"] {
        direction: rtl !important;
        text-align: right !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important; /* In RTL, aligns to right edge */
        padding: 18px !important;
      }

      html[dir="rtl"] div[class*="_message_"] {
        direction: rtl !important;
        text-align: right !important;
        align-self: flex-start !important;
        margin-right: 10px !important;
        margin-left: auto !important;
        border-radius: 8px 0 8px 8px !important; /* Sharp top-right corner where tail is */
        position: relative !important;
        max-width: calc(100% - 50px) !important;
        background-color: #DCF8C6 !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15) !important;
      }

      html[dir="rtl"] div[class*="_message_"] span[class*="_triangle_"] {
        position: absolute !important;
        top: 0 !important;
        right: -10px !important;
        left: auto !important;
        width: 0 !important;
        height: 0 !important;
        border-style: solid !important;
        border-width: 0 0 20px 20px !important;
        border-color: transparent transparent transparent #DCF8C6 !important;
      }

      html[dir="rtl"] span[class*="_accountName_"] {
        display: block !important;
        text-align: right !important;
        direction: rtl !important;
        font-weight: 700 !important;
      }

      html[dir="rtl"] p[class*="_messageBody_"] {
        text-align: right !important;
        direction: rtl !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        margin-top: 4px !important;
        color: #111827 !important;
        white-space: pre-line !important;
      }

      html[dir="rtl"] span[class*="_messageTime_"] {
        display: flex !important;
        justify-content: flex-start !important;
        direction: ltr !important;
        margin-top: 6px !important;
        font-size: 11px !important;
        color: #6b7280 !important;
      }

      /* CHAT BODY & MESSAGE BUBBLE - LTR (ENGLISH) */
      html[dir="ltr"] div[class*="_chatBody_"] {
        direction: ltr !important;
        text-align: left !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        padding: 18px !important;
      }

      html[dir="ltr"] div[class*="_message_"] {
        direction: ltr !important;
        text-align: left !important;
        align-self: flex-start !important;
        margin-left: 10px !important;
        margin-right: auto !important;
        border-radius: 0 8px 8px 8px !important;
        position: relative !important;
        max-width: calc(100% - 50px) !important;
        background-color: #DCF8C6 !important;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15) !important;
      }

      html[dir="ltr"] div[class*="_message_"] span[class*="_triangle_"] {
        position: absolute !important;
        top: 0 !important;
        left: -10px !important;
        right: auto !important;
        width: 0 !important;
        height: 0 !important;
        border-style: solid !important;
        border-width: 0 20px 20px 0 !important;
        border-color: transparent #DCF8C6 transparent transparent !important;
      }

      html[dir="ltr"] span[class*="_accountName_"] {
        display: block !important;
        text-align: left !important;
        direction: ltr !important;
        font-weight: 700 !important;
      }

      html[dir="ltr"] p[class*="_messageBody_"] {
        text-align: left !important;
        direction: ltr !important;
        font-size: 14px !important;
        line-height: 1.6 !important;
        margin-top: 4px !important;
        color: #111827 !important;
        white-space: pre-line !important;
      }

      html[dir="ltr"] span[class*="_messageTime_"] {
        display: flex !important;
        justify-content: flex-end !important;
        direction: ltr !important;
        margin-top: 6px !important;
        font-size: 11px !important;
        color: #6b7280 !important;
      }

      /* START CHAT BUTTON: ROUNDED CORNERS (#075E54) */
      button[class*="startChatButton"],
      button[class*="_startChatButton_"],
      .floating-whatsapp-chatbox button[type="submit"],
      div[class*="_whatsappChatBox_"] button[type="submit"],
      div[class*="_chatFooterForm_"] button {
        border-radius: 7px !important;
        background-color: #075E54 !important;
        color: #ffffff !important;
        padding: 10px 24px !important;
        font-weight: 600 !important;
        font-size: 14px !important;
        box-shadow: 0 2px 8px rgba(7, 94, 84, 0.35) !important;
        transition: all 0.2s ease-in-out !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
      }

      button[class*="startChatButton"]:hover,
      button[class*="_startChatButton_"]:hover,
      div[class*="_chatFooterForm_"] button:hover {
        background-color: #054c44 !important;
        transform: translateY(-1px) !important;
        box-shadow: 0 4px 12px rgba(7, 94, 84, 0.5) !important;
      }

      html[dir="rtl"] svg[class*="_whatsappIconWrapper_"] {
        margin-left: 6px !important;
        margin-right: 0 !important;
      }

      html[dir="ltr"] svg[class*="_whatsappIconWrapper_"] {
        margin-right: 6px !important;
        margin-left: 0 !important;
      }

      /* Logo Stencil Avatar */
      .floating-whatsapp-avatar,
      div[class*="_avatar_"] {
        width: 44px !important;
        height: 44px !important;
        min-width: 44px !important;
        min-height: 44px !important;
        max-width: 44px !important;
        max-height: 44px !important;
        background: transparent !important;
        background-color: transparent !important;
        border-radius: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        position: relative !important;
        overflow: visible !important;
      }

      .floating-whatsapp-avatar img,
      div[class*="_avatar_"] img {
        width: 100% !important;
        height: 100% !important;
        max-width: 44px !important;
        max-height: 44px !important;
        background: transparent !important;
        background-color: transparent !important;
        border-radius: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
        object-fit: contain !important;
      }

      /* Status indicator dot */
      div[class*="_avatar_"]:after {
        bottom: 0px !important;
        right: 0px !important;
        width: 10px !important;
        height: 10px !important;
        background-color: #25D366 !important;
        border: 2px solid #075E54 !important;
        border-radius: 50% !important;
        z-index: 5 !important;
      }

      /* Tooltip with Light Grey Background */
      div[class*="_tooltip_"] {
        background-color: #f3f4f6 !important;
        background: #f3f4f6 !important;
        color: #1f2937 !important;
        border: 1px solid #e5e7eb !important;
        border-radius: 20px !important;
        padding: 8px 16px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1) !important;
        z-index: 9998 !important;
        cursor: pointer !important;
        white-space: nowrap !important;
        line-height: 1.4 !important;
        display: flex !important;
        align-items: center !important;
        transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease !important;
        user-select: none !important;
      }

      div[class*="_tooltip_"]:hover {
        background-color: #e5e7eb !important;
        background: #e5e7eb !important;
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.15) !important;
      }

      div[class*="_tooltip_"] span {
        color: #1f2937 !important;
        font-weight: 600 !important;
        font-size: 13px !important;
      }

      /* RTL Tooltip Positioning & Arrow */
      html[dir="rtl"] div[class*="_tooltip_"],
      .crossworld-whatsapp-rtl div[class*="_tooltip_"] {
        right: 84px !important;
        left: auto !important;
        bottom: 24px !important;
        direction: rtl !important;
      }

      html[dir="rtl"] div[class*="_tooltipArrow_"],
      .crossworld-whatsapp-rtl div[class*="_tooltipArrow_"] {
        left: 100% !important;
        right: auto !important;
        top: 50% !important;
        margin-top: -6px !important;
        border-width: 6px !important;
        border-style: solid !important;
        border-color: transparent transparent transparent #f3f4f6 !important;
      }

      html[dir="rtl"] div[class*="_tooltip_"]:hover div[class*="_tooltipArrow_"],
      .crossworld-whatsapp-rtl div[class*="_tooltip_"]:hover div[class*="_tooltipArrow_"] {
        border-color: transparent transparent transparent #e5e7eb !important;
      }

      /* LTR Tooltip Positioning & Arrow */
      html[dir="ltr"] div[class*="_tooltip_"],
      .crossworld-whatsapp-ltr div[class*="_tooltip_"] {
        left: 84px !important;
        right: auto !important;
        bottom: 24px !important;
        direction: ltr !important;
      }

      html[dir="ltr"] div[class*="_tooltipArrow_"],
      .crossworld-whatsapp-ltr div[class*="_tooltipArrow_"] {
        right: 100% !important;
        left: auto !important;
        top: 50% !important;
        margin-top: -6px !important;
        border-width: 6px !important;
        border-style: solid !important;
        border-color: transparent #f3f4f6 transparent transparent !important;
      }

      html[dir="ltr"] div[class*="_tooltip_"]:hover div[class*="_tooltipArrow_"],
      .crossworld-whatsapp-ltr div[class*="_tooltip_"]:hover div[class*="_tooltipArrow_"] {
        border-color: transparent #e5e7eb transparent transparent !important;
      }

      @media (max-width: 480px) {
        div[class*="_tooltip_"] {
          font-size: 12px !important;
          padding: 6px 12px !important;
        }
      }
    `;

    return () => {
      // Keep style active across updates
    };
  }, []);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className={isRTL ? "crossworld-whatsapp-rtl" : "crossworld-whatsapp-ltr"}
    >
      <FloatingWhatsApp
        key={isRTL ? "whatsapp-ar" : "whatsapp-en"}
        phoneNumber="34624783598"
        accountName="CrossWorld"
        avatar="/images/logostencil.svg"
        statusMessage={isRTL ? "نرد عادة خلال دقائق" : "Usually replies within minutes"}
        tooltipText={isRTL ? "تحتاج مساعدة؟ تحدث معنا" : "Need help? Chat with us."}
        initialMessageByServer={isRTL 
          ? "مرحباً بك!\nاجعل حلم الإقامة في إسبانيا واقعاً سلساً.. ما نوع الإقامة التي تهمك؟"
          : "Welcome to CrossWorld!\nMake living in Spain a seamless reality.. What type of residency are you interested in?"
        }
        initialMessageByClient={isRTL
          ? "مرحباً! وجدت معلومات التواصل الخاصة بكم على موقعكم. أود التحدث معكم بخصوص خيارات الإقامة في إسبانيا."
          : "Hello! I found your contact information on your website. I would like to talk to you about residence options in Spain."
        }
        startChatText={isRTL ? "ابدأ المحادثة" : "Start Chat"}
        allowClickAway={true}
        allowEsc={true}
        darkMode={false}
        notification={false}
        buttonStyle={{
          bottom: "14px",
          left: isRTL ? "auto" : "14px",
          right: isRTL ? "14px" : "auto",
          borderRadius: "50%",
        }}
        chatboxStyle={{
          bottom: "82px",
          left: isRTL ? "auto" : "14px",
          right: isRTL ? "14px" : "auto",
          borderRadius: "7px",
          width: "360px",
        }}
      />
    </div>
  );
}
