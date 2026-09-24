import { useLocation } from 'react-router-dom';
import { Home, MessageCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SEO from '@/components/SEO';

export default function PageNotFound() {
    const location = useLocation();
    const pageName = location.pathname.substring(1);
    const { i18n } = useTranslation();
    const isRTL = i18n?.language === 'ar';

    return (
        <div 
            dir={isRTL ? "rtl" : "ltr"}
            className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-[#F8FAFB] text-[#032C48] font-baloo overflow-hidden select-none"
        >
            <SEO
                fallbackTitle={isRTL ? "الصفحة غير موجودة" : "Page Not Found"}
                fallbackDesc={isRTL ? "الصفحة المطلوبة غير متوفرة أو تم نقلها." : "The requested page was not found or has been moved."}
                noindex={true}
            />
            {/* Top Brand Stripe */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#032C48] via-[#F15F22] to-[#032C48] absolute top-0 left-0 z-20" />

            {/* Background Stencil Watermark */}
            <div
                className="absolute -bottom-16 -right-16 w-80 h-80 sm:w-96 sm:h-96 pointer-events-none select-none z-0 opacity-15"
                aria-hidden="true"
            >
                <img
                    src="/images/logostencil.svg"
                    alt=""
                    className="w-full h-full object-contain"
                />
            </div>

            {/* Main Container */}
            <div className="max-w-lg w-full bg-white border border-[#032C48]/10 rounded-none shadow-xl p-6 sm:p-10 text-center relative z-10 overflow-hidden">
                {/* Brand Logo */}
                <div className="flex justify-center mb-5">
                    <img
                        src="/images/logo last.svg"
                        alt="CrossWorld Spain"
                        className="h-14 sm:h-16 w-auto object-contain pointer-events-none"
                    />
                </div>

                {/* Badge */}
                <div className="flex justify-center mb-3">
                    <span className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold rounded-none bg-[#F15F22] text-white shadow-xs tracking-wider uppercase">
                        404 • Page Not Found
                    </span>
                </div>

                {/* 404 Large Number */}
                <div className="relative mb-2">
                    <span className="text-6xl sm:text-7xl font-black text-[#032C48]/15 font-roboto tracking-tight select-none">
                        404
                    </span>
                </div>

                {/* Title */}
                <h1 className="text-xl sm:text-2xl font-black text-[#032C48] font-cairo leading-snug mb-1">
                    {isRTL ? "الصفحة المطلوبة غير موجودة" : "Page Not Found"}
                </h1>
                <p className="text-xs sm:text-sm font-semibold text-[#032C48]/55 font-roboto uppercase tracking-wider mb-4">
                    The requested URL was not found
                </p>

                {/* Description */}
                <p className="text-xs sm:text-sm text-[#032C48]/75 leading-relaxed mb-6 font-medium max-w-sm mx-auto">
                    {isRTL ? (
                        <>الصفحة <span className="font-bold text-[#032C48] font-mono dir-ltr inline-block">"/{pageName}"</span> قد تكون نُقلت أو حُذفت، أو أن الرابط غير صحيح.</>
                    ) : (
                        <>The page <span className="font-bold text-[#032C48] font-mono">"/{pageName}"</span> may have been moved or doesn't exist.</>
                    )}
                </p>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button 
                        type="button"
                        onClick={() => window.location.href = isRTL ? '/ar' : '/en'} 
                        className="px-6 py-3 bg-[#032C48] hover:bg-[#F15F22] text-white font-bold text-sm rounded-none shadow-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                    >
                        <Home className="w-4 h-4" />
                        <span>{isRTL ? "العودة للرئيسية" : "Back to Home"}</span>
                    </button>
                    <a
                        href={isRTL ? "/ar/contact" : "/en/contact"}
                        className="px-6 py-3 border border-[#032C48]/20 bg-transparent hover:bg-[#032C48]/5 text-[#032C48] font-bold text-sm rounded-none transition-all duration-200 flex items-center justify-center gap-2 hover:border-[#032C48]"
                    >
                        <span>{isRTL ? "تواصل معنا" : "Contact Us"}</span>
                        {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                    </a>
                </div>

                {/* Quick WhatsApp Assistance */}
                <div className="mt-8 pt-5 border-t border-[#032C48]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#032C48]/70">
                    <span>{isRTL ? "بحاجة لمساعدة فورية؟" : "Need immediate assistance?"}</span>
                    <a
                        href="https://wa.me/34624783598"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-bold text-[#25D366] hover:text-[#20bd5a] transition-colors"
                    >
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        <span>WhatsApp: +34 624 783 598</span>
                    </a>
                </div>
            </div>
        </div>
    );
}