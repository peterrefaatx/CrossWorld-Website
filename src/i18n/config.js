import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import translationAR from './locales/ar.json';
import translationEN from './locales/en.json';

const resources = {
  ar: {
    translation: translationAR
  },
  en: {
    translation: translationEN
  }
};

// Custom language detector for URL path
const pathLanguageDetector = {
  name: 'customPath',
  lookup() {
    const path = window.location.pathname;
    const match = path.match(/^\/(ar|en)/);
    return match ? match[1] : null;
  },
  cacheUserLanguage(lng) {
    // Only cache valid languages, not admin or other paths
    if (lng === 'ar' || lng === 'en') {
      localStorage.setItem('i18nextLng', lng);
    }
  }
};

const languageDetector = new LanguageDetector();
languageDetector.addDetector(pathLanguageDetector);

i18n
  .use(languageDetector) // Detect user language
  .use(initReactI18next) // Pass i18n to react-i18next
  .init({
    resources,
    fallbackLng: 'ar', // Default language if detection fails
    debug: true,
    
    interpolation: {
      escapeValue: false // React already escapes values
    },
    
    detection: {
      order: ['customPath', 'localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage'],
      excludeCacheFor: ['cimode']
    }
  });

export default i18n;
