import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useParams();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    
    // Get current path without language prefix
    const currentPath = location.pathname.replace(/^\/(ar|en)/, '');
    
    // Navigate to new language path
    const newPath = `/${newLang}${currentPath}${location.search}${location.hash}`;
    navigate(newPath);
    
    // Update i18n and document
    i18n.changeLanguage(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  return (
    <motion.button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-card/50 hover:bg-card border border-border hover:border-accent/50 transition-all duration-200"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label="Switch Language"
    >
      <Globe className="w-4 h-4 text-accent" />
      <span className="text-sm font-semibold text-foreground">
        {i18n.language === 'ar' ? 'EN' : 'AR'}
      </span>
    </motion.button>
  );
}
