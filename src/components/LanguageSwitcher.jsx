import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';

export default function LanguageSwitcher({ className = "", theme = "dark" } = {}) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'en';
  const isLight = theme === "light";

  const switchLanguage = (newLang) => {
    if (i18n.language === newLang) return;
    const currentPath = location.pathname.replace(/^\/(ar|en)/, '');
    const newPath = `/${newLang}${currentPath}${location.search}${location.hash}`;
    navigate(newPath);
    i18n.changeLanguage(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 py-1 px-1.5 rounded-md transition-colors ${
        className ? className : isLight ? "text-[#032C48]" : "text-[#FBF7F4]"
      }`}
    >
      <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-medium tracking-wide select-none">
        <button
          type="button"
          onClick={() => switchLanguage('ar')}
          className={`transition-all duration-200 cursor-pointer bg-transparent border-none p-0 focus:outline-none ${
            currentLang === 'ar'
              ? 'text-[#F15F22] font-bold drop-shadow-xs'
              : isLight
              ? 'text-[#032C48]/65 hover:text-[#F15F22]'
              : 'text-white/75 hover:text-[#F15F22]'
          }`}
          aria-label="التحويل إلى العربية"
        >
          العربية
        </button>
        <span className={`text-xs select-none ${isLight ? "text-[#032C48]/30" : "text-white/40"}`}>/</span>
        <button
          type="button"
          onClick={() => switchLanguage('en')}
          className={`transition-all duration-200 cursor-pointer bg-transparent border-none p-0 focus:outline-none ${
            currentLang === 'en'
              ? 'text-[#F15F22] font-bold drop-shadow-xs'
              : isLight
              ? 'text-[#032C48]/65 hover:text-[#F15F22]'
              : 'text-white/75 hover:text-[#F15F22]'
          }`}
          aria-label="Switch to English"
        >
          English
        </button>
      </div>
    </div>
  );
}
