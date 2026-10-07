import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { CONTACT, WHATSAPP_MESSAGES } from '@/config/constants';

export default function ConsultationCard({ currentLang = 'ar', isRTL = true }) {
  const whatsappMessage = encodeURIComponent(
    WHATSAPP_MESSAGES.default ||
      (isRTL
        ? 'مرحباً، أود الاستفسار بخصوص مستجدات الهجرة والإقامة في إسبانيا'
        : 'Hello, I would like to inquire about immigration and residency in Spain')
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${whatsappMessage}`;

  return (
    <div className="bg-[#F8FAFB] rounded-[6px] border border-[#032C48]/10 p-5 shadow-xs relative overflow-hidden">
      <div className="space-y-3.5">
        {/* Minimal Badge (Offwhite & Navy - No Orange) */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-white text-[#032C48] border border-[#032C48]/10 shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-[#032C48]" />
          <span>{isRTL ? "استشارة مجانية" : "Free Consultation"}</span>
        </div>

        {/* Heading & Subtext */}
        <div className="space-y-1.5">
          <h3 className="text-sm sm:text-base font-bold text-[#032C48] leading-snug">
            {isRTL ? "هل تود مراجعة ملفك مع فريقنا المعتمد؟" : "Need guidance with your residency case?"}
          </h3>
          <p className="text-xs text-[#032C48]/75 leading-relaxed">
            {isRTL
              ? "فريقنا في مدريد جاهز لدراسة وضعك وتحديد المسار الأضمن للإقامة والتسوية."
              : "Our team in Madrid reviews your documents and verifies the optimal pathway."}
          </p>
        </div>

        {/* Action Buttons (Navy & Offwhite - No Orange) */}
        <div className="pt-1.5 space-y-2">
          <Link
            to={`/${currentLang}/contact`}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#032C48] hover:bg-[#021D30] text-white font-semibold text-xs rounded-[5px] transition-colors shadow-2xs group"
          >
            <span>{isRTL ? "احجز استشارتك الآن" : "Book Free Consultation"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 bg-white hover:bg-[#EEF4F8] text-[#032C48] font-semibold text-xs rounded-[5px] transition-colors border border-[#032C48]/15 shadow-2xs"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            <span>{isRTL ? "محادثة سريعة عبر واتساب" : "Chat on WhatsApp"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
