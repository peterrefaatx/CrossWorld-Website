import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, ShieldCheck, Laptop } from 'lucide-react';
import { CONTACT, WHATSAPP_MESSAGES } from '@/config/constants';

const NOMAD_ARTICLE_IDS = new Set([10, 11, 12, 13, 14, 15, 17, 18, 22, 29, 30, 31, 32, 33, 38, 40]);

export default function ConsultationCard({ currentLang = 'ar', isRTL = true, category = '', articleId = null }) {
  const isNomad =
    NOMAD_ARTICLE_IDS.has(Number(articleId)) ||
    (category &&
      (category.toLowerCase().includes('nomad') ||
        category.includes('الرحل') ||
        category.includes('العمل عن بعد') ||
        category.toLowerCase().includes('freelanc') ||
        category.toLowerCase().includes('beckham')));

  const whatsappMessage = encodeURIComponent(
    isNomad
      ? (WHATSAPP_MESSAGES.digitalNomad || (isRTL ? 'مرحباً، أود الاستفسار عن إقامة وتأشيرة الرحل الرقميين في إسبانيا' : 'Hello, I would like to inquire about Spain Digital Nomad Residency'))
      : (WHATSAPP_MESSAGES.default || (isRTL ? 'مرحباً، أود الاستفسار بخصوص مستجدات الهجرة والإقامة في إسبانيا' : 'Hello, I would like to inquire about immigration and residency in Spain'))
  );
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${whatsappMessage}`;

  return (
    <div className="bg-[#F8FAFB] rounded-[6px] border border-[#032C48]/10 p-5 shadow-xs relative overflow-hidden">
      <div className="space-y-3.5">
        {/* Minimal Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-white text-[#032C48] border border-[#032C48]/10 shadow-2xs">
          {isNomad ? (
            <>
              <Laptop className="w-3.5 h-3.5 text-[#F15F22]" />
              <span>{isRTL ? "إقامة العمل عن بعد (2,850€+)" : "Nomad Permit (€2,850+/mo)"}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-[#032C48]" />
              <span>{isRTL ? "استشارة مجانية" : "Free Consultation"}</span>
            </>
          )}
        </div>

        {/* Heading & Subtext */}
        <div className="space-y-1.5">
          <h3 className="text-sm sm:text-base font-bold text-[#032C48] leading-snug">
            {isNomad
              ? (isRTL ? "هل تود التقديم على إقامة نوماد 3 سنوات؟" : "Qualify for Spain's 3-Year Nomad Permit?")
              : (isRTL ? "هل تود مراجعة ملفك مع فريقنا المعتمد؟" : "Need guidance with your residency case?")}
          </h3>
          <p className="text-xs text-[#032C48]/75 leading-relaxed">
            {isNomad
              ? (isRTL
                  ? "نراجع عقودك وملاءتك المالية ونسهل تقديم ملفك أمام UGE بمدريد لمعالجة سريعة خلال 20 يوم عمل."
                  : "Our Madrid team pre-evaluates your contracts, income & Beckham Law eligibility for fast 20-day UGE approval.")
              : (isRTL
                  ? "فريقنا في مدريد جاهز لدراسة وضعك وتحديد المسار الأضمن للإقامة والتسوية."
                  : "Our team in Madrid reviews your documents and verifies the optimal pathway.")}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-1.5 space-y-2">
          {isNomad ? (
            <Link
              to={`/${currentLang}/nomadas-digitales/`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-xs rounded-[5px] transition-colors shadow-2xs group"
            >
              <span>{isRTL ? "دليل مسار الرحل الرقميين" : "Explore 3-Year Nomad Visa"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
            </Link>
          ) : (
            <Link
              to={`/${currentLang}/contact/`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#032C48] hover:bg-[#021D30] text-white font-semibold text-xs rounded-[5px] transition-colors shadow-2xs group"
            >
              <span>{isRTL ? "احجز استشارتك الآن" : "Book Free Consultation"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
            </Link>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 bg-white hover:bg-[#EEF4F8] text-[#032C48] font-semibold text-xs rounded-[5px] transition-colors border border-[#032C48]/15 shadow-2xs"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            <span>
              {isNomad
                ? (isRTL ? "استشر محامي العمل عن بعد" : "WhatsApp Nomad Counsel")
                : (isRTL ? "محادثة سريعة عبر واتساب" : "Chat on WhatsApp")}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
