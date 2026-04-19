import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, MessageCircle } from "lucide-react";

export default function SidebarCTA() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="sticky top-24 space-y-4"
    >
      {/* Consultation Card */}
      <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl border border-accent/20 p-6 backdrop-blur-sm">
        <h3 className="font-changa text-lg font-bold text-primary mb-2">
          احجز استشارتك المجانية
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          تحدث مع متخصصينا لمعرفة أفضل مسار لحالتك
        </p>
        <Link
          to="/contact"
          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-accent text-white font-bold rounded-xl hover:bg-accent/90 transition-all duration-300 group"
        >
          احجز الآن
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* WhatsApp Card */}
      <a
        href="https://wa.me/34604811874?text=مرحباً، أود الاستفسار عن الخدمات"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 p-4 bg-[#25D366]/10 border border-[#25D366]/20 rounded-xl hover:bg-[#25D366]/20 transition-all duration-300 group"
      >
        <div className="w-10 h-10 rounded-lg bg-[#25D366]/20 flex items-center justify-center group-hover:bg-[#25D366]/30 transition-colors">
          <MessageCircle className="w-5 h-5 text-[#25D366]" />
        </div>
        <div>
          <div className="text-sm font-bold text-[#25D366]">تواصل عبر واتساب</div>
          <div className="text-xs text-[#25D366]/70">رد سريع خلال ساعات</div>
        </div>
      </a>
    </motion.div>
  );
}
