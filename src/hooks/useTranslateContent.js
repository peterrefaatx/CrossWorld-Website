import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Translation cache to avoid re-translating the same text
const translationCache = new Map();

/**
 * Translates text from Arabic to English using MyMemory Translation API
 * @param {string} text - Text to translate
 * @returns {Promise<string>} - Translated text or original if translation fails
 */
const translateText = async (text) => {
  if (!text || text.trim() === '') return text;
  
  // Check cache first
  if (translationCache.has(text)) {
    return translationCache.get(text);
  }
  
  try {
    const encodedText = encodeURIComponent(text);
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=ar|en`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      console.warn(`Translation API returned status ${response.status}`);
      return text;
    }

    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
      const translated = data.responseData.translatedText;
      // Cache the translation
      translationCache.set(text, translated);
      return translated;
    }
    
    return text;
  } catch (error) {
    console.warn('Translation failed:', error.message);
    return text;
  }
};

/**
 * Hook to translate content based on current language
 * @param {string} originalText - Original text (in Arabic)
 * @param {boolean} shouldTranslate - Whether translation should happen
 * @returns {string} - Translated text or original
 */
export const useTranslateContent = (originalText, shouldTranslate = true) => {
  const { i18n } = useTranslation();
  const [translatedText, setTranslatedText] = useState(originalText);
  const [isTranslating, setIsTranslating] = useState(false);
  
  const currentLang = i18n.language || 'ar';
  const needsTranslation = currentLang === 'en' && shouldTranslate;

  useEffect(() => {
    // If language is Arabic or translation not needed, use original
    if (!needsTranslation) {
      setTranslatedText(originalText);
      return;
    }

    // If already in cache, use cached version immediately
    if (translationCache.has(originalText)) {
      setTranslatedText(translationCache.get(originalText));
      return;
    }

    // Translate the text
    let isMounted = true;
    setIsTranslating(true);

    const doTranslation = async () => {
      const translated = await translateText(originalText);
      if (isMounted) {
        setTranslatedText(translated);
        setIsTranslating(false);
      }
    };

    // Add small delay to batch translations
    const timer = setTimeout(doTranslation, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [originalText, needsTranslation]);

  return { text: translatedText, isTranslating };
};

/**
 * Hook to translate an entire article object
 * @param {Object} article - Article object with title and content
 * @returns {Object} - Article with translated fields
 */
export const useTranslateArticle = (article) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const needsTranslation = currentLang === 'en';

  const { text: translatedTitle } = useTranslateContent(article?.title || '', needsTranslation);
  const { text: translatedContent } = useTranslateContent(
    article?.content?.substring(0, 200) || '', 
    needsTranslation
  );

  if (!needsTranslation || !article) {
    return article;
  }

  return {
    ...article,
    title: translatedTitle,
    content: translatedContent,
    titleOriginal: article.title,
    contentOriginal: article.content
  };
};

/**
 * Hook to translate a testimonial object
 * @param {Object} testimonial - Testimonial object
 * @returns {Object} - Testimonial with translated fields
 */
export const useTranslateTestimonial = (testimonial) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'ar';
  const needsTranslation = currentLang === 'en';

  const { text: translatedText } = useTranslateContent(testimonial?.text || '', needsTranslation);
  const { text: translatedRole } = useTranslateContent(testimonial?.role || '', needsTranslation);

  if (!needsTranslation || !testimonial) {
    return testimonial;
  }

  return {
    ...testimonial,
    text: translatedText,
    role: translatedRole,
    textOriginal: testimonial.text,
    roleOriginal: testimonial.role
  };
};

export default useTranslateContent;
