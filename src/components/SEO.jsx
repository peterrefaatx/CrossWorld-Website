import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

export default function SEO({ titleKey, descriptionKey, fallbackTitle, fallbackDesc }) {
  const { t } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    // 1. Get localized title and description
    const pageTitle = titleKey ? t(titleKey) : fallbackTitle;
    const pageDesc = descriptionKey ? t(descriptionKey) : fallbackDesc;

    // 2. Set document title
    if (pageTitle) {
      document.title = pageTitle.includes('CrossWorld') ? pageTitle : `${pageTitle} | CrossWorld`;
    }

    // 3. Set description meta tag
    let descMeta = document.querySelector('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.setAttribute('name', 'description');
      document.head.appendChild(descMeta);
    }
    if (pageDesc) {
      descMeta.setAttribute('content', pageDesc);
    }

    // 4. Set Open Graph (OG) title and description
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    if (pageTitle) {
      ogTitle.setAttribute('content', pageTitle.includes('CrossWorld') ? pageTitle : `${pageTitle} | CrossWorld`);
    }

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      document.head.appendChild(ogDesc);
    }
    if (pageDesc) {
      ogDesc.setAttribute('content', pageDesc);
    }

    // 5. Update canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    const currentUrl = `https://www.crossworldspain.com${location.pathname}`;
    canonicalLink.setAttribute('href', currentUrl);

  }, [titleKey, descriptionKey, fallbackTitle, fallbackDesc, t, location.pathname]);

  return null;
}
