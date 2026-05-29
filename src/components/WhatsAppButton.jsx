import { FloatingWhatsApp } from "@carlos8a/react-whatsapp-floating-button";
import { useEffect } from "react";
import { useTranslation } from 'react-i18next';

export default function WhatsAppButton() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Add custom CSS to override the WhatsApp button font and direction
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .floating-whatsapp * {
        font-family: 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      }
      .floating-whatsapp-chatbox * {
        font-family: 'IBM Plex Sans Arabic', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      }
      .floating-whatsapp-chatbox {
        direction: ${isRTL ? 'rtl' : 'ltr'} !important;
        ${isRTL ? 'right: 24px !important; left: auto !important;' : 'left: 24px !important; right: auto !important;'}
        border-radius: 8px !important;
      }
      .floating-whatsapp-button {
        ${isRTL ? 'right: 24px !important; left: auto !important;' : 'left: 24px !important; right: auto !important;'}
      }
      .floating-whatsapp-chatbox-content {
        direction: ${isRTL ? 'rtl' : 'ltr'} !important;
        text-align: ${isRTL ? 'right' : 'left'} !important;
      }
      /* Header alignment */
      .floating-whatsapp-chatbox header,
      .floating-whatsapp-chatbox-header {
        direction: ${isRTL ? 'rtl' : 'ltr'} !important;
        text-align: ${isRTL ? 'right' : 'left'} !important;
      }
      .floating-whatsapp-chatbox header > div,
      .floating-whatsapp-chatbox-header > div {
        ${isRTL ? 'margin-right: 12px !important; margin-left: 0 !important;' : 'margin-left: 12px !important; margin-right: 0 !important;'}
        text-align: ${isRTL ? 'right' : 'left'} !important;
      }
      .floating-whatsapp-button-text {
        direction: ${isRTL ? 'rtl' : 'ltr'} !important;
      }
      .floating-whatsapp-message {
        text-align: ${isRTL ? 'right' : 'left'} !important;
      }
      /* Avatar styling */
      .floating-whatsapp-avatar,
      .floating-whatsapp .floating-whatsapp-avatar,
      div[class*="avatar"] {
        width: 50px !important;
        height: 50px !important;
        min-width: 50px !important;
        min-height: 50px !important;
        max-width: 50px !important;
        max-height: 50px !important;
        background: white !important;
        border-radius: 50% !important;
        padding: 6px !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
        overflow: visible !important;
        position: relative !important;
      }
      .floating-whatsapp-avatar img,
      .floating-whatsapp .floating-whatsapp-avatar img,
      div[class*="avatar"] img {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
        border-radius: 50% !important;
      }
      /* Reposition green status dot to edge */
      .floating-whatsapp-avatar::after,
      .floating-whatsapp .floating-whatsapp-avatar::after,
      div[class*="avatar"]::after {
        display: block !important;
        opacity: 1 !important;
        visibility: visible !important;
        position: absolute !important;
        bottom: 2px !important;
        right: 2px !important;
        width: 12px !important;
        height: 12px !important;
        background-color: #25D366 !important;
        border: 2px solid white !important;
        border-radius: 50% !important;
        z-index: 10 !important;
      }
      /* Header avatar */
      .floating-whatsapp-chatbox header img,
      .floating-whatsapp-chatbox-header img {
        width: 38px !important;
        height: 38px !important;
        background: white !important;
        border-radius: 50% !important;
        padding: 4px !important;
        object-fit: contain !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, [isRTL]);

  return (
    <FloatingWhatsApp
      phoneNumber="34604811874"
      accountName="CrossWorld Spain"
      avatar="/images/logo favicon.png"
      statusMessage={isRTL ? "نرد عادة خلال دقائق" : "Usually replies within minutes"}
      initialMessageByServer={isRTL 
        ? "مرحباً! كيف يمكننا مساعدتك في الحصول على الإقامة في إسبانيا؟"
        : "Hello! How can we help you with your residence in Spain?"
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
        bottom: "24px",
        [isRTL ? 'right' : 'left']: "24px",
      }}
    />
  );
}
