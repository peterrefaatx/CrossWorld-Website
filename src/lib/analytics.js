// Analytics utility for tracking events
// Configured with Google Analytics ID: G-4J9QP61N4W

/**
 * Checks if a given path or current window path is an excluded internal route
 * (/team and /islamworld should never be tracked in GA4)
 */
export const isExcludedRoute = (path) => {
  try {
    const p = (path || (typeof window !== 'undefined' ? window.location.pathname : '')).toLowerCase();
    return p.startsWith('/team') || p.startsWith('/islamworld') || p.startsWith('/datacenter');
  } catch {
    return false;
  }
};

/**
 * Track page view
 * @param {string} path - Page path
 * @param {string} title - Page title
 */
export const trackPageView = (path, title) => {
  if (typeof window === 'undefined') return;

  if (isExcludedRoute(path)) {
    // Explicitly disable GA4 tracking for internal routes
    window['ga-disable-G-4J9QP61N4W'] = true;
    return;
  }

  // Re-enable GA4 when returning to public pages
  window['ga-disable-G-4J9QP61N4W'] = false;

  if (window.gtag) {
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
  if (typeof window === 'undefined') return;

  if (isExcludedRoute(params?.page_path) || window['ga-disable-G-4J9QP61N4W']) {
    return;
  }

  if (window.gtag) {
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
