const BYPASS_PREFIXES = [
  '/api',
  '/uploads',
  '/team',
  '/tasks',
  '/islamworld',
  '/datacenter',
  '/linktree',
  '/assets',
  '/images',
  '/herosecvideos',
  '/.well-known',
  '/cdn-cgi',
];

const HEX_ARTICLE_TO_SLUG = {
  '6ac28ae63e8d70c69df97254': 'autonomo-freelancer-spain-digital-nomad-guide-2026',
  '6ac28ae63e8d70c69df97255': 'best-spanish-cities-digital-nomads-cost-comparison-2026',
  '6ac28948ad08530681f194c7': 'digital-nomad-spain-consulate-vs-uge-application-2026',
  '6ac28948ad08530681f194c6': 'beckham-law-digital-nomad-spain-taxes-2026',
  '6ac28948ad08530681f194c5': 'digital-nomad-visa-spain-requirements-2026',
  '6a1b1c70b69ae6561c054fd4': 'regularizacion-menores-formulario-ex25-espana-2026',
  '6a1b1b473b576e9395a31279': 'admision-a-tramite-numero-seguridad-social-regularizacion-2026',
  '6a1b1b473b576e9395a31278': 'plan-choque-agilizar-nacionalidad-espanola-2026',
  '6a1b1b473b576e9395a31277': 'semana-primera-ley-regularizacion-inmigrantes-espana-2026',
  '6a1b1b473b576e9395a31276': 'voluntariado-espana-union-europea-cuerpo-solidaridad',
  '6a1b1b473b576e9395a31275': 'lista-asociaciones-informe-vulnerabilidad-espana-2026',
  'digital-nomad-visa-egypt-approval-autonomo-2026': 'caso-real-aprobacion-nomada-digital-egipto-autonomo-3-anos',
  'approval-residencia-menor-nacido-espana-2026': 'aprobacion-residencia-menor-nacido-espana-nacionalidad-un-ano',
  'concesion-nomada-digital-autonomo-madrid-2026': 'concesion-oficial-residencia-nomada-digital-egipto-autonomo-madrid',
};

const EXACT_REDIRECTS = new Map([
  ['/', '/ar/'],
  ['/about', '/ar/'],
  ['/ar/about', '/ar/'],
  ['/en/about', '/en/'],
  ['/services', '/ar/'],
  ['/ar/services', '/ar/'],
  ['/en/services', '/en/'],
  ['/privacy', '/ar/privacy-policy/'],
  ['/ar/privacy', '/ar/privacy-policy/'],
  ['/en/privacy', '/en/privacy-policy/'],
  ['/refund', '/ar/refund-policy/'],
  ['/ar/refund', '/ar/refund-policy/'],
  ['/en/refund', '/en/refund-policy/'],
  ['/ar/estudios', '/ar/estudiar-en-espana/'],
  ['/en/estudios', '/en/estudiar-en-espana/'],
  ['/ar/study-spain', '/ar/estudiar-en-espana/'],
  ['/en/study-spain', '/en/estudiar-en-espana/'],
  ['/ar/fp-spain', '/ar/formacion-profesional/'],
  ['/en/fp-spain', '/en/formacion-profesional/'],
  ['/ar/traduccion-jurada', '/ar/traduccion-jurada-legalizacion/'],
  ['/en/traduccion-jurada', '/en/traduccion-jurada-legalizacion/'],
  ['/ar/certified-translation-legalization', '/ar/traduccion-jurada-legalizacion/'],
  ['/en/certified-translation-legalization', '/en/traduccion-jurada-legalizacion/'],
  ['/ar/article/tramites-tie-nie-huellas-nomadas-digitales-espana', '/ar/nomadas-digitales/'],
  ['/en/article/tramites-tie-nie-huellas-nomadas-digitales-espana', '/en/nomadas-digitales/'],
]);

function shouldBypassPath(lowerPath) {
  for (const prefix of BYPASS_PREFIXES) {
    if (lowerPath === prefix || lowerPath.startsWith(`${prefix}/`)) {
      return true;
    }
  }
  const lastSegment = lowerPath.split('/').filter(Boolean).pop() || '';
  if (lastSegment.includes('.') && !lowerPath.endsWith('/index.html')) {
    return true;
  }
  return false;
}

export function resolveEdgeRedirect(requestUrl) {
  const url = requestUrl instanceof URL ? requestUrl : new URL(requestUrl);
  const host = url.hostname.toLowerCase();

  // Keep localhost and *.pages.dev preview hosts on their own origin during testing
  const needsProdHostUpgrade =
    host === 'crossworldspain.com' || (host === 'www.crossworldspain.com' && url.protocol === 'http:');
  const targetOrigin = needsProdHostUpgrade ? 'https://www.crossworldspain.com' : url.origin;

  let pathname = url.pathname || '/';
  const lowerPath = pathname.toLowerCase();

  if (shouldBypassPath(lowerPath)) {
    if (needsProdHostUpgrade) {
      return `${targetOrigin}${pathname}${url.search}`;
    }
    return null;
  }

  // Strip /index.html on public routes before evaluating canonical trailing-slash targets
  if (lowerPath.endsWith('/index.html')) {
    const stripped = pathname.slice(0, -'/index.html'.length) || '/';
    const strippedKey = stripped === '/' ? '/' : stripped.replace(/\/+$/, '').toLowerCase();
    const mapped = EXACT_REDIRECTS.get(strippedKey);
    if (mapped) {
      return `${targetOrigin}${mapped}${url.search}`;
    }
    const withSlash = stripped === '/' ? '/ar/' : `${stripped.replace(/\/+$/, '')}/`;
    return `${targetOrigin}${withSlash}${url.search}`;
  }

  const lookupKey = lowerPath === '/' ? '/' : lowerPath.replace(/\/+$/, '');
  const exactTarget = EXACT_REDIRECTS.get(lookupKey);
  if (exactTarget) {
    return `${targetOrigin}${exactTarget}${url.search}`;
  }

  // Legacy numeric article IDs & mapped hex ObjectIds under /(ar|en)/article/:id
  const articleMatch = pathname.match(/^\/(ar|en)\/article\/([^/]+)\/?$/i);
  if (articleMatch) {
    const lang = articleMatch[1].toLowerCase();
    const rawId = articleMatch[2];
    const hexTargetSlug = HEX_ARTICLE_TO_SLUG[rawId] || HEX_ARTICLE_TO_SLUG[rawId.toLowerCase()];
    if (hexTargetSlug) {
      return `${targetOrigin}/${lang}/article/${hexTargetSlug}/${url.search}`;
    }
    if (/^\d+$/.test(rawId)) {
      return `${targetOrigin}/${lang}/articles/${url.search}`;
    }
  }

  // Enforce trailing slash on all public /ar and /en routes without file extensions
  if (/^\/(ar|en)(?:\/.*)?$/i.test(pathname) && !pathname.endsWith('/')) {
    return `${targetOrigin}${pathname}/${url.search}`;
  }

  if (needsProdHostUpgrade) {
    return `${targetOrigin}${pathname}${url.search}`;
  }

  return null;
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return context.next();
  }

  const redirectLocation = resolveEdgeRedirect(new URL(request.url));
  if (redirectLocation) {
    return Response.redirect(redirectLocation, 301);
  }

  return context.next();
}
