import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const BASE_URL = 'https://www.crossworldspain.com';
const DEFAULT_IMAGE = `${BASE_URL}/images/Logo%20Vertical%20-%20Final.svg`;

/**
 * Helper to update or create a <meta> element by name or property attribute.
 */
function setMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Helper to update or create a <link> element by rel and optional extra attribute (e.g. hreflang).
 */
function setLinkTag(rel, href, extraAttr = null, extraVal = null) {
  let selector = `link[rel="${rel}"]`;
  if (extraAttr && extraVal) {
    selector += `[${extraAttr}="${extraVal}"]`;
  }
  let element = document.querySelector(selector);
  if (!href) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    if (extraAttr && extraVal) {
      element.setAttribute(extraAttr, extraVal);
    }
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

/**
 * Optimizes meta description lengths between 120 and 155 characters for Ahrefs / Google SERPs.
 */
export function optimizeMetaDescription(desc, max = 155, min = 120) {
  if (!desc) return '';
  let clean = desc.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) {
    return clean;
  }
  const searchSlice = clean.slice(0, max);
  const lastSentenceEnd = Math.max(
    searchSlice.lastIndexOf('. '),
    searchSlice.lastIndexOf('.\n'),
    searchSlice.lastIndexOf('? '),
    searchSlice.lastIndexOf('! ')
  );
  if (lastSentenceEnd >= min) {
    return searchSlice.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastClauseEnd = Math.max(
    searchSlice.lastIndexOf('، '),
    searchSlice.lastIndexOf(', '),
    searchSlice.lastIndexOf('; '),
    searchSlice.lastIndexOf(' - ')
  );
  if (lastClauseEnd >= min) {
    const cut = searchSlice.slice(0, lastClauseEnd).trim();
    return cut.endsWith('.') ? cut : cut + '.';
  }
  const lastSpace = searchSlice.lastIndexOf(' ');
  if (lastSpace >= min) {
    let cut = searchSlice.slice(0, lastSpace).trim();
    cut = cut.replace(/[\s,،;:\-–—\.]+$/, '');
    return cut + '.';
  }
  return searchSlice.slice(0, max - 1).trim() + '.';
}

/**
 * Formats browser titles strictly to "CrossWorld | [Page Name]" format (<= 60 chars).
 */
export function formatTitle(rawTitle, max = 60) {
  if (!rawTitle) return 'CrossWorld';
  let clean = rawTitle
    .replace(/^CrossWorld\s*[\|\-–—:]\s*/i, '')
    .replace(/\s*[\|\-–—:]\s*CrossWorld$/i, '')
    .trim();

  if (!clean || clean.toLowerCase() === 'crossworld') {
    return 'CrossWorld';
  }

  const candidate = `CrossWorld | ${clean}`;
  if (candidate.length <= max) {
    return candidate;
  }

  // Strip verbose prefixes
  let shortened = clean
    .replace(/^(The\s+)?Comprehensive\s+Guide\s+to\s+/i, '')
    .replace(/^(The\s+)?Definitive\s+Guide\s+to\s+/i, '')
    .replace(/^Complete\s+Guide\s+to\s+/i, '')
    .replace(/^Guide\s+to\s+/i, '')
    .replace(/^الدليل الشامل لـ\s*/i, '')
    .replace(/^الدليل الشامل:\s*/i, '')
    .replace(/^دليل\s+/i, '')
    .trim();

  if (`CrossWorld | ${shortened}`.length <= max) {
    return `CrossWorld | ${shortened}`;
  }

  const separators = [':', '?', '؟', ' - ', ' | '];
  for (const sep of separators) {
    if (shortened.includes(sep)) {
      const firstPart = shortened.split(sep)[0].trim();
      if (firstPart && `CrossWorld | ${firstPart}`.length <= max && `CrossWorld | ${firstPart}`.length >= 25) {
        return `CrossWorld | ${firstPart}`;
      }
    }
  }

  const maxCoreLen = max - 14;
  const slice = shortened.slice(0, maxCoreLen);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > 20 ? slice.slice(0, lastSpace) : slice;
  const finalCore = trimmed.replace(/[\s,،;:\-–—\.]+$/, '').trim();

  return `CrossWorld | ${finalCore}`;
}

/**
 * Centralized, production-grade technical SEO component for CrossWorld Spain.
 * @param {Object} [props]
 * @param {string} [props.titleKey]
 * @param {string} [props.descriptionKey]
 * @param {string} [props.fallbackTitle]
 * @param {string} [props.fallbackDesc]
 * @param {string} [props.canonicalPath]
 * @param {string} [props.image]
 * @param {string} [props.ogType]
 * @param {boolean} [props.noindex]
 * @param {boolean} [props.noHreflang]
 * @param {Object|Array} [props.schema]
 */
export default function SEO({
  titleKey = '',
  descriptionKey = '',
  fallbackTitle = '',
  fallbackDesc = '',
  canonicalPath = '',
  image = '',
  ogType = 'website',
  noindex = false,
  noHreflang = false,
  hreflangAlternates = null,
  schema = null,
  breadcrumbs = null,
  articleMeta = null,
} = {}) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const currentLang = i18n?.language === 'en' ? 'en' : 'ar';

  useEffect(() => {
    // 1. Resolve localized title
    let resolvedTitle = '';
    if (titleKey) {
      const translated = t(titleKey);
      if (translated && translated !== titleKey) {
        resolvedTitle = translated;
      }
    }
    if (!resolvedTitle && fallbackTitle) {
      resolvedTitle = fallbackTitle;
    }

    const finalTitle = formatTitle(resolvedTitle);
    document.title = finalTitle;

    // 2. Resolve localized description
    let resolvedDesc = '';
    if (descriptionKey) {
      let translated = t(descriptionKey);
      // Auto-fallback between .desc and .description if one was passed
      if (!translated || translated === descriptionKey) {
        if (descriptionKey.endsWith('.desc')) {
          const altKey = descriptionKey.replace(/\.desc$/, '.description');
          const altVal = t(altKey);
          if (altVal && altVal !== altKey) translated = altVal;
        } else if (descriptionKey.endsWith('.description')) {
          const altKey = descriptionKey.replace(/\.description$/, '.desc');
          const altVal = t(altKey);
          if (altVal && altVal !== altKey) translated = altVal;
        }
      }
      if (translated && translated !== descriptionKey) {
        resolvedDesc = translated;
      }
    }
    if (!resolvedDesc && fallbackDesc) {
      resolvedDesc = fallbackDesc;
    }
    const finalDesc = optimizeMetaDescription(resolvedDesc, 155, 120);

    // 3. Robots meta tag
    const robotsDirective = noindex ? 'noindex, nofollow' : 'index, follow';
    setMetaTag('name', 'robots', robotsDirective);

    // 4. Canonical URL & Hreflang
    const rawPath = canonicalPath || location.pathname;
    // Strip trailing slashes, queries, hashes
    const cleanPath = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    // If cleanPath is root '/', normalize to '/ar' since root redirects to '/ar'
    const normalizedCanonicalPath = cleanPath === '/' ? '/ar' : cleanPath;
    const canonicalUrl = `${BASE_URL}${normalizedCanonicalPath}`;

    if (noindex) {
      // Remove canonical on private/noindex pages to prevent mixed signals
      setLinkTag('canonical', null);
      setLinkTag('alternate', null, 'hreflang', 'ar');
      setLinkTag('alternate', null, 'hreflang', 'en');
      setLinkTag('alternate', null, 'hreflang', 'x-default');
    } else {
      setLinkTag('canonical', canonicalUrl);

      if (!noHreflang) {
        if (hreflangAlternates && typeof hreflangAlternates === 'object') {
          if (hreflangAlternates.ar) {
            const arUrl = hreflangAlternates.ar.startsWith('http') ? hreflangAlternates.ar : `${BASE_URL}${hreflangAlternates.ar}`;
            setLinkTag('alternate', arUrl, 'hreflang', 'ar');
          }
          if (hreflangAlternates.en) {
            const enUrl = hreflangAlternates.en.startsWith('http') ? hreflangAlternates.en : `${BASE_URL}${hreflangAlternates.en}`;
            setLinkTag('alternate', enUrl, 'hreflang', 'en');
          }
          const defaultTarget = hreflangAlternates.xDefault || hreflangAlternates.ar || hreflangAlternates.en;
          if (defaultTarget) {
            const defaultUrl = defaultTarget.startsWith('http') ? defaultTarget : `${BASE_URL}${defaultTarget}`;
            setLinkTag('alternate', defaultUrl, 'hreflang', 'x-default');
          }
        } else {
          // Compute multilingual alternate URLs automatically
          const subPath = normalizedCanonicalPath.replace(/^\/(?:ar|en)(?=\/|$)/, '') || '';
          const arUrl = `${BASE_URL}/ar${subPath}`;
          const enUrl = `${BASE_URL}/en${subPath}`;
          const xDefaultUrl = `${BASE_URL}/ar${subPath}`;

          setLinkTag('alternate', arUrl, 'hreflang', 'ar');
          setLinkTag('alternate', enUrl, 'hreflang', 'en');
          setLinkTag('alternate', xDefaultUrl, 'hreflang', 'x-default');
        }
      } else {
        setLinkTag('alternate', null, 'hreflang', 'ar');
        setLinkTag('alternate', null, 'hreflang', 'en');
        setLinkTag('alternate', null, 'hreflang', 'x-default');
      }
    }

    // 5. Primary Description Meta
    if (finalDesc) {
      setMetaTag('name', 'description', finalDesc);
    }

    // 6. Open Graph Tags
    setMetaTag('property', 'og:title', finalTitle);
    if (finalDesc) {
      setMetaTag('property', 'og:description', finalDesc);
    }
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:site_name', 'CrossWorld');
    setMetaTag('property', 'og:locale', currentLang === 'en' ? 'en_US' : 'ar_AR');

    let resolvedImage = image;
    if (!resolvedImage) {
      resolvedImage = DEFAULT_IMAGE;
    } else if (resolvedImage.startsWith('/')) {
      resolvedImage = `${BASE_URL}${resolvedImage}`;
    }
    setMetaTag('property', 'og:image', resolvedImage);

    // 7. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', finalTitle);
    if (finalDesc) {
      setMetaTag('name', 'twitter:description', finalDesc);
    }
    setMetaTag('name', 'twitter:image', resolvedImage);

    // 7a. Article-specific OG tags (article:published_time, article:author, etc.)
    if (ogType === 'article' && articleMeta) {
      if (articleMeta.publishedTime) {
        setMetaTag('property', 'article:published_time', articleMeta.publishedTime);
      }
      if (articleMeta.modifiedTime) {
        setMetaTag('property', 'article:modified_time', articleMeta.modifiedTime);
      }
      if (articleMeta.author) {
        setMetaTag('property', 'article:author', articleMeta.author);
      }
      if (articleMeta.section) {
        setMetaTag('property', 'article:section', articleMeta.section);
      }
    }

    // 7b. OG locale alternate for multilingual signals
    setMetaTag('property', 'og:locale:alternate', currentLang === 'en' ? 'ar_AR' : 'en_US');

    // 8. Structured Data (JSON-LD)
    // Merge BreadcrumbList into schema if breadcrumbs prop is provided
    let finalSchema = schema;
    if (breadcrumbs && Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
      const breadcrumbSchema = {
        '@type': 'BreadcrumbList',
        'itemListElement': breadcrumbs.map((crumb, idx) => {
          const entry = {
            '@type': 'ListItem',
            'position': idx + 1,
            'name': crumb.name,
          };
          if (crumb.url) {
            entry.item = crumb.url.startsWith('http') ? crumb.url : `${BASE_URL}${crumb.url}`;
          }
          return entry;
        }),
      };
      if (finalSchema) {
        finalSchema = Array.isArray(finalSchema)
          ? [...finalSchema, breadcrumbSchema]
          : [finalSchema, breadcrumbSchema];
      } else {
        finalSchema = breadcrumbSchema;
      }
    }

    const schemaScriptId = 'seo-page-schema';
    let scriptTag = document.getElementById(schemaScriptId);

    if (finalSchema) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = schemaScriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      const schemaData = Array.isArray(finalSchema) ? finalSchema : [finalSchema];
      const normalizedSchema = schemaData.map((s) => ({
        '@context': s['@context'] || 'https://schema.org',
        ...s,
      }));
      scriptTag.textContent = JSON.stringify(
        normalizedSchema.length === 1 ? normalizedSchema[0] : normalizedSchema,
        null,
        2
      );
    } else if (scriptTag) {
      scriptTag.remove();
    }

    // Cleanup on unmount or route change
    return () => {
      const existingScript = document.getElementById(schemaScriptId);
      if (existingScript) {
        existingScript.remove();
      }
      if (noindex) {
        setMetaTag('name', 'robots', 'index, follow');
      }
      // Clean up article-specific OG tags when navigating away
      ['article:published_time', 'article:modified_time', 'article:author', 'article:section'].forEach(prop => {
        const el = document.querySelector(`meta[property="${prop}"]`);
        if (el) el.remove();
      });
    };
  }, [
    titleKey,
    descriptionKey,
    fallbackTitle,
    fallbackDesc,
    canonicalPath,
    image,
    ogType,
    noindex,
    noHreflang,
    schema,
    breadcrumbs,
    articleMeta,
    t,
    currentLang,
    location.pathname,
  ]);

  return null;
}
