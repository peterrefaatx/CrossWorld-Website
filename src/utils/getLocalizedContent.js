/**
 * Get localized article title based on current language
 * @param {Object} article - Article object
 * @param {string} currentLang - Current language ('ar' or 'en')
 * @returns {string} - Localized title
 */
export const getArticleTitle = (article, currentLang) => {
  if (!article) return '';
  
  // If English and translation exists, use it
  if (currentLang === 'en' && article.titleEn) {
    return article.titleEn;
  }
  
  // Otherwise use original title
  return article.title || '';
};

/**
 * Get localized article content based on current language
 * @param {Object} article - Article object
 * @param {string} currentLang - Current language ('ar' or 'en')
 * @returns {string} - Localized content
 */
export const getArticleContent = (article, currentLang) => {
  if (!article) return '';
  
  // For Parainmigrantes, use translated description
  if (article.source === 'parainmigrantes.info') {
    return article.description || article.content || '';
  }
  
  // If English and translation exists, use it
  if (currentLang === 'en' && article.contentEn) {
    return article.contentEn;
  }
  
  // Otherwise use original content or description
  return article.content || article.description || '';
};

/**
 * Get localized testimonial text based on current language
 * @param {Object} testimonial - Testimonial object
 * @param {string} currentLang - Current language ('ar' or 'en')
 * @returns {string} - Localized text
 */
export const getTestimonialText = (testimonial, currentLang) => {
  if (!testimonial) return '';
  
  // If English and translation exists, use it
  if (currentLang === 'en' && testimonial.textEn) {
    return testimonial.textEn;
  }
  
  // Otherwise use original text
  return testimonial.text || '';
};

/**
 * Get localized testimonial role based on current language
 * @param {Object} testimonial - Testimonial object
 * @param {string} currentLang - Current language ('ar' or 'en')
 * @returns {string} - Localized role
 */
export const getTestimonialRole = (testimonial, currentLang) => {
  if (!testimonial) return '';
  
  // If English and translation exists, use it
  if (currentLang === 'en' && testimonial.roleEn) {
    return testimonial.roleEn;
  }
  
  // Otherwise use original role
  return testimonial.role || '';
};
