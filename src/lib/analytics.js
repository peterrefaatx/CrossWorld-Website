// Analytics utility for tracking events
// Replace 'G-XXXXXXXXXX' in index.html with your actual Google Analytics ID

/**
 * Track page view
 * @param {string} path - Page path
 * @param {string} title - Page title
 */
export const trackPageView = (path, title) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title,
    });
  }
};

/**
 * Track custom event
 * @param {string} eventName - Event name
 * @param {object} params - Event parameters
 */
export const trackEvent = (eventName, params = {}) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
};

/**
 * Track form submission
 * @param {string} formName - Form identifier
 */
export const trackFormSubmit = (formName) => {
  trackEvent('form_submit', {
    form_name: formName,
  });
};

/**
 * Track button click
 * @param {string} buttonName - Button identifier
 * @param {string} location - Where the button is located
 */
export const trackButtonClick = (buttonName, location) => {
  trackEvent('button_click', {
    button_name: buttonName,
    location: location,
  });
};

/**
 * Track service view
 * @param {string} serviceName - Service name
 */
export const trackServiceView = (serviceName) => {
  trackEvent('service_view', {
    service_name: serviceName,
  });
};

/**
 * Track article view
 * @param {string} articleId - Article ID
 * @param {string} articleTitle - Article title
 */
export const trackArticleView = (articleId, articleTitle) => {
  trackEvent('article_view', {
    article_id: articleId,
    article_title: articleTitle,
  });
};

/**
 * Track WhatsApp click
 */
export const trackWhatsAppClick = () => {
  trackEvent('whatsapp_click', {
    contact_method: 'whatsapp',
  });
};

/**
 * Track external link click
 * @param {string} url - External URL
 * @param {string} linkText - Link text
 */
export const trackExternalLink = (url, linkText) => {
  trackEvent('external_link_click', {
    url: url,
    link_text: linkText,
  });
};

/**
 * Track error
 * @param {string} errorMessage - Error message
 * @param {string} errorLocation - Where error occurred
 */
export const trackError = (errorMessage, errorLocation) => {
  trackEvent('error', {
    error_message: errorMessage,
    error_location: errorLocation,
  });
};

// Export all tracking functions
export default {
  trackPageView,
  trackEvent,
  trackFormSubmit,
  trackButtonClick,
  trackServiceView,
  trackArticleView,
  trackWhatsAppClick,
  trackExternalLink,
  trackError,
};
