import { MessageCircle } from "lucide-react";
import { CONTACT, WHATSAPP_MESSAGES, SOCIAL_LINKS } from "@/config/constants";

export default function WhatsAppButton() {
  const whatsappUrl = `${SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(WHATSAPP_MESSAGES.default)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      aria-label="تواصل عبر واتساب"
    >
      <MessageCircle className="w-7 h-7" fill="currentColor" />
    </a>
  );
}
