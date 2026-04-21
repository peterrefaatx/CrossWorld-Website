import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { WHATSAPP_MESSAGES, SOCIAL_LINKS } from "@/config/constants";

export default function WhatsAppButton() {
  const whatsappUrl = `${SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(WHATSAPP_MESSAGES.default)}`;

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200, damping: 15 }}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.95 }}
      className="group fixed bottom-6 left-6 z-50 inline-flex items-center gap-3 px-5 py-3.5 bg-gradient-to-r from-[#25D366] to-[#20BA5A] text-white rounded-full shadow-[0_4px_20px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_30px_rgba(37,211,102,0.6)] transition-all duration-300 overflow-hidden"
      aria-label="تواصل عبر واتساب"
    >
      {/* Animated background pulse */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
      
      {/* Shine effect */}
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
      
      {/* Icon with animation */}
      <MessageCircle 
        className="w-6 h-6 relative z-10 group-hover:rotate-12 transition-transform duration-300" 
        fill="currentColor" 
      />
      
      {/* Text */}
      <span className="relative z-10 font-bold text-base">واتساب</span>
      
      {/* Glow effect */}
      <span className="absolute -inset-1 bg-gradient-to-r from-[#25D366]/0 via-[#25D366]/50 to-[#25D366]/0 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.a>
  );
}
