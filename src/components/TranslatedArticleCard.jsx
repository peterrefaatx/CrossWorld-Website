import { useTranslateContent } from "@/hooks/useTranslateContent";
import { useTranslation } from 'react-i18next';

/**
 * Wrapper component that translates article title and content for display
 * Only translates when language is English and article is not from external RSS
 */
export const TranslatedArticleTitle = ({ article, className, children }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  
  // Check if this is an external article (already has translation)
  const isExternal = article.source === 'espanaenarabe.com' || article.source === 'parainmigrantes.info';
  
  // Only translate own articles when in English
  const shouldTranslate = currentLang === 'en' && !isExternal;
  
  const { text: translatedTitle } = useTranslateContent(article.title, shouldTranslate);
  
  return (
    <h3 className={className}>
      {translatedTitle}
    </h3>
  );
};

export const TranslatedArticleContent = ({ article, maxLength = 200, className }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  
  // Check if this is an external article
  const isExternal = article.source === 'espanaenarabe.com' || article.source === 'parainmigrantes.info';
  
  // Get content based on article type
  const content = isExternal 
    ? (article.description || article.content || '')
    : (article.content || article.description || '');
  
  // Only translate own articles when in English
  const shouldTranslate = currentLang === 'en' && !isExternal;
  
  const { text: translatedContent } = useTranslateContent(
    content.substring(0, maxLength), 
    shouldTranslate
  );
  
  return (
    <p className={className}>
      {translatedContent.substring(0, maxLength) + "…"}
    </p>
  );
};
