// Translation cache to avoid re-translating
const cache = new Map();

/**
 * Translates text from Arabic to English using MyMemory API
 * @param {string} text - Text to translate
 * @returns {Promise<string>} - Translated text
 */
export const translateToEnglish = async (text) => {
  if (!text || text.trim() === '') return text;
  
  // Check cache
  if (cache.has(text)) {
    return cache.get(text);
  }
  
  try {
    const encodedText = encodeURIComponent(text.substring(0, 500)); // Limit length
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=ar|en`
    );

    if (!response.ok) return text;

    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      const translated = data.responseData.translatedText;
      cache.set(text, translated);
      return translated;
    }
    
    return text;
  } catch (error) {
    console.warn('Translation failed:', error.message);
    return text;
  }
};

/**
 * Get translated or original text based on language and article source
 * @param {Object} article - Article object
 * @param {string} field - Field to get ('title' or 'content')
 * @param {string} currentLang - Current language ('ar' or 'en')
 * @returns {string} - Text to display
 */
export const getArticleText = (article, field, currentLang) => {
  if (!article) return '';
  
  // If Arabic, always return original
  if (currentLang === 'ar') {
    return article[field] || '';
  }
  
  // If external article, it already has translations
  const isExternal = article.source === 'espanaenarabe.com' || article.source === 'parainmigrantes.info';
  
  if (isExternal) {
    // External articles: use description for content, title as-is
    if (field === 'content') {
      return article.description || article.content || '';
    }
    return article[field] || '';
  }
  
  // For own articles in English, we need to translate
  // But we can't do async here, so return original and let component handle it
  return article[field] || '';
};
