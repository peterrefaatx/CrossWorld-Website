import { FloatingWhatsApp } from "@carlos8a/react-whatsapp-floating-button";
import { useEffect } from "react";

export default function WhatsAppButton() {
  // Add custom CSS to override the WhatsApp button font
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .floating-whatsapp * {
        font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      }
      .floating-whatsapp-chatbox * {
        font-family: 'Cairo', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <FloatingWhatsApp
      phoneNumber="34604811874"
      accountName="CrossWorld Spain"
      avatar="/images/logo favicon.png"
      statusMessage="نرد عادة خلال دقائق"
      initialMessageByServer="مرحباً! كيف يمكننا مساعدتك في الحصول على الإقامة في إسبانيا؟"
      initialMessageByClient="مرحباً! وجدت معلومات التواصل الخاصة بكم على موقعكم. أود التحدث معكم بخصوص خيارات الإقامة في إسبانيا."
      startChatText="ابدأ المحادثة"
      allowClickAway={true}
      allowEsc={true}
      darkMode={false}
      notification={false}
      buttonStyle={{
        bottom: "24px",
        left: "24px",
      }}
    />
  );
}
