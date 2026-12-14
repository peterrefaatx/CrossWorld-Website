import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, ShieldCheck, Laptop } from 'lucide-react';
import { CONTACT } from '@/config/constants';
import { detectArticleCluster } from '@/data/articleClusters';
import { trackEvent, trackWhatsAppClick } from '@/lib/analytics';

export default function ConsultationCard({
  currentLang = 'ar',
  isRTL = true,
  category = '',
  articleId = null,
  articleSlug = '',
}) {
  const cluster = detectArticleCluster({ id: articleId, category });
  const isNomad = cluster.key === 'digital_nomad';

  const rawWaMsg = isRTL ? cluster.waMessageAr : cluster.waMessageEn;
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(rawWaMsg)}`;

  const trackHubClick = () => {
    trackEvent('service_cta_click', {
      placement: 'sidebar_card',
      service: cluster.serviceParam,
      article_slug: articleSlug || String(articleId || ''),
      lang: currentLang,
    });
  };

  const trackWa = () => {
    trackWhatsAppClick();
    trackEvent('article_whatsapp_click', {
      placement: 'sidebar_card',
      service: cluster.serviceParam,
      article_slug: articleSlug || String(articleId || ''),
      lang: currentLang,
    });
  };

  return (
    <div className="bg-[#F8FAFB] rounded-[6px] border border-[#032C48]/10 p-5 shadow-xs relative overflow-hidden">
      <div className="space-y-3.5">
        {/* Cluster Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-white text-[#032C48] border border-[#032C48]/10 shadow-2xs">
          {isNomad ? (
            <Laptop className="w-3.5 h-3.5 text-[#F15F22]" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 text-[#F15F22]" />
          )}
          <span>{isRTL ? cluster.badgeAr : cluster.badgeEn}</span>
        </div>

        {/* Heading & Subtext */}
        <div className="space-y-1.5">
          <h3 className="text-sm sm:text-base font-bold text-[#032C48] leading-snug">
            {isRTL ? cluster.ctaHeadingAr : cluster.ctaHeadingEn}
          </h3>
          <p className="text-xs text-[#032C48]/75 leading-relaxed">
            {isRTL ? cluster.ctaDescAr : cluster.ctaDescEn}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-1.5 space-y-2">
          <Link
            to={`/${currentLang}/${cluster.hubPath}/`}
            onClick={trackHubClick}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#F15F22] hover:bg-[#d94f18] text-white font-semibold text-xs rounded-[5px] transition-colors shadow-2xs group"
          >
            <span>{isRTL ? cluster.hubBtnAr : cluster.hubBtnEn}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
          </Link>

          <Link
            to={`/${currentLang}/contact/?service=${cluster.serviceParam}`}
            onClick={trackHubClick}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 bg-[#032C48] hover:bg-[#021D30] text-white font-semibold text-xs rounded-[5px] transition-colors shadow-2xs"
          >
            <span>{isRTL ? 'احجز تقييم ملفك مجاناً' : 'Book Free Case Assessment'}</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWa}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 bg-white hover:bg-[#EEF4F8] text-[#032C48] font-semibold text-xs rounded-[5px] transition-colors border border-[#032C48]/15 shadow-2xs"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            <span>{isRTL ? cluster.waBtnAr : cluster.waBtnEn}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
