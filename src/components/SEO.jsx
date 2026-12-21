import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const BASE_URL = 'https://www.crossworldspain.com';
const DEFAULT_IMAGE = `${BASE_URL}/images/logo-official-brand.png`;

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
 * Sanitizes Arabic strings with embedded Latin letters/words (e.g. CrossWorld, UGE, SMI, FP)
 * by applying Unicode Bidirectional markers (RLM: \u200F) to prevent punctuation & sentence inversion
 * in social media and chat previews (WhatsApp, Messenger, Telegram, Twitter, etc.).
 */
export function sanitizeArabicBidi(text) {
  if (!text) return '';
  let str = String(text).trim();
  // 1. Isolate neutral punctuation following Latin letters: e.g. "CrossWorld: " -> "CrossWorld\u200F: "
  str = str.replace(/([A-Za-z0-9])\s*([:\-–—|؛،,])\s*/g, '$1\u200F $2 ');
  // 2. Isolate parentheses wrapping Latin words: e.g. "(UGE)" -> "\u200F(UGE)\u200F"
  str = str.replace(/\(([^()\u0600-\u06FF]*[A-Za-z][^()\u0600-\u06FF]*)\)/g, '\u200F($1)\u200F');
  // 3. Ensure string starts with Unicode Right-to-Left Mark (RLM)
  if (!str.startsWith('\u200F')) {
    str = '\u200F' + str;
  }
  // 4. Ensure string ends with Unicode Right-to-Left Mark (RLM)
  if (!str.endsWith('\u200F')) {
    str = str + '\u200F';
  }
  return str.replace(/\u200F+/g, '\u200F').replace(/\s+/g, ' ').trim();
}

/**
 * Optimizes meta description lengths between 120 and 155 characters for Ahrefs / Google SERPs.
 */
export function optimizeMetaDescription(desc, max = 155, min = 120, lang = 'ar') {
  if (!desc) return '';
  let clean = desc.replace(/\u200F/g, '').replace(/\s+/g, ' ').trim();
  let result = clean;
  if (clean.length > max) {
    const searchSlice = clean.slice(0, max);
    const lastSentenceEnd = Math.max(
      searchSlice.lastIndexOf('. '),
      searchSlice.lastIndexOf('.\n'),
      searchSlice.lastIndexOf('? '),
      searchSlice.lastIndexOf('! ')
    );
    if (lastSentenceEnd >= min) {
      result = searchSlice.slice(0, lastSentenceEnd + 1).trim();
    } else {
      const lastClauseEnd = Math.max(
        searchSlice.lastIndexOf('، '),
        searchSlice.lastIndexOf(', '),
        searchSlice.lastIndexOf('; '),
        searchSlice.lastIndexOf(' - ')
      );
      if (lastClauseEnd >= min) {
        const cut = searchSlice.slice(0, lastClauseEnd).trim();
        result = cut.endsWith('.') ? cut : cut + '.';
      } else {
        const lastSpace = searchSlice.lastIndexOf(' ');
        if (lastSpace >= min) {
          let cut = searchSlice.slice(0, lastSpace).trim();
          cut = cut.replace(/[\s,،;:\-–—\.]+$/, '');
          result = cut + '.';
        } else {
          result = searchSlice.slice(0, max - 1).trim() + '.';
        }
      }
    }
  }
  const isAr = lang === 'ar' || /[\u0600-\u06FF]/.test(result);
  return isAr ? sanitizeArabicBidi(result) : result;
}

/**
 * Formats browser titles strictly to "Page Title | CrossWorld" (Arabic) or "CrossWorld | Page Title" (English) <= 60 chars.
 */
export function formatTitle(rawTitle, max = 60, lang = 'ar') {
  if (!rawTitle) return 'CrossWorld';
  let clean = rawTitle
    .replace(/^CrossWorld\s*[\|\-–—:]\s*/i, '')
    .replace(/\s*[\|\-–—:]\s*CrossWorld$/i, '')
    .replace(/\u200F/g, '')
    .trim();

  if (!clean || clean.toLowerCase() === 'crossworld') {
    return 'CrossWorld';
  }

  const isAr = lang === 'ar' || /[\u0600-\u06FF]/.test(clean);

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

  const maxCoreLen = max - 14;
  let core = clean;
  if (`${clean} | CrossWorld`.length > max) {
    if (`${shortened} | CrossWorld`.length <= max) {
      core = shortened;
    } else {
      const separators = [':', '?', '؟', ' - ', ' | '];
      let found = false;
      for (const sep of separators) {
        if (shortened.includes(sep)) {
          const firstPart = shortened.split(sep)[0].trim();
          if (firstPart && firstPart.length <= maxCoreLen && firstPart.length >= 20) {
            core = firstPart;
            found = true;
            break;
          }
        }
      }
      if (!found) {
        const slice = shortened.slice(0, maxCoreLen);
        const lastSpace = slice.lastIndexOf(' ');
        const trimmed = lastSpace > 20 ? slice.slice(0, lastSpace) : slice;
        core = trimmed.replace(/[\s,،;:\-–—\.]+$/, '').trim();
      }
    }
  }

  if (isAr) {
    return sanitizeArabicBidi(`${core} | CrossWorld`);
  }
  return `${core} | CrossWorld`;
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
  langOverride = null,
} = {}) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const currentLang = langOverride === 'en' || langOverride === 'ar'
    ? langOverride
    : (i18n?.language === 'en' ? 'en' : 'ar');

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

    const finalTitle = formatTitle(resolvedTitle, 60, currentLang);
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
    const finalDesc = optimizeMetaDescription(resolvedDesc, 155, 120, currentLang);

    // 3. Robots meta tag
    const robotsDirective = noindex ? 'noindex, nofollow, noarchive, nosnippet' : 'index, follow';
    setMetaTag('name', 'robots', robotsDirective);
    setMetaTag('name', 'googlebot', robotsDirective);

    // 4. Canonical URL & Hreflang with strict trailing slash
    const rawPath = canonicalPath || location.pathname;
    const cleanPath = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '');
    const normalizedCanonicalPath = cleanPath ? `${cleanPath}/` : '/ar/';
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
            const arUrl = hreflangAlternates.ar.startsWith('http') ? hreflangAlternates.ar : `${BASE_URL}${hreflangAlternates.ar.replace(/\/+$/, '')}/`;
            setLinkTag('alternate', arUrl, 'hreflang', 'ar');
          }
          if (hreflangAlternates.en) {
            const enUrl = hreflangAlternates.en.startsWith('http') ? hreflangAlternates.en : `${BASE_URL}${hreflangAlternates.en.replace(/\/+$/, '')}/`;
            setLinkTag('alternate', enUrl, 'hreflang', 'en');
          }
          const defaultTarget = hreflangAlternates.xDefault || hreflangAlternates.ar || hreflangAlternates.en;
          if (defaultTarget) {
            const defaultUrl = defaultTarget.startsWith('http') ? defaultTarget : `${BASE_URL}${defaultTarget.replace(/\/+$/, '')}/`;
            setLinkTag('alternate', defaultUrl, 'hreflang', 'x-default');
          }
        } else {
          // Compute multilingual alternate URLs automatically with trailing slash
          const subPath = normalizedCanonicalPath.replace(/^\/(?:ar|en)(?=\/|$)/, '').replace(/\/+$/, '');
          const subPathClean = subPath ? `${subPath}/` : '/';
          const arUrl = `${BASE_URL}/ar${subPathClean}`;
          const enUrl = `${BASE_URL}/en${subPathClean}`;
          const xDefaultUrl = `${BASE_URL}/ar${subPathClean}`;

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
        setMetaTag('name', 'googlebot', 'index, follow');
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
