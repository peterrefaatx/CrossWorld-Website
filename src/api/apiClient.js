const API_URL = import.meta.env.VITE_API_URL;



// Fail fast if API URL is not configured

if (!API_URL) {

  throw new Error(

    'VITE_API_URL environment variable is required. ' +

    'Please create a .env file with VITE_API_URL=your_api_url'

  );

}



// API version

const API_VERSION = '/v1';



// Multi-Tier Identity-Scoped Cache (L1 Memory + L2 SessionStorage for non-sensitive public reads only)
const memoryCache = new Map();
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes fresh
const STORAGE_PREFIX = 'cw_admin_cache:';
const PRIVATE_ENDPOINT_PREFIXES = [
  '/submissions',
  '/invoices',
  '/testimonials/admin',
  '/articles/admin',
  '/auth',
  '/datacenter',
  '/team',
  '/settings',
];
let lastCacheScope = null;

const isPrivateEndpoint = (endpoint = '') => {
  const path = String(endpoint).split('?')[0];
  return PRIVATE_ENDPOINT_PREFIXES.some((prefix) => path.startsWith(prefix));
};

const parseTokenIdentity = (token) => {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(json);
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    if (!payload.id) return null;
    return {
      scope: `u:${String(payload.id)}:${String(payload.role || 'staff')}`,
      id: String(payload.id),
      role: String(payload.role || 'staff'),
    };
  } catch {
    return null;
  }
};

const getActiveCacheIdentity = () => {
  const token = getToken();
  if (!token) return { scope: 'anon', authenticated: false, role: null };
  const parsed = parseTokenIdentity(token);
  if (parsed) {
    return { scope: parsed.scope, authenticated: true, role: parsed.role };
  }
  // Fallback non-secret digest if token format is opaque
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    hash = ((hash << 5) - hash + token.charCodeAt(i)) | 0;
  }
  return { scope: `tok:${Math.abs(hash)}`, authenticated: true, role: null };
};

const buildScopedKey = (scope, endpoint) => `${scope}::${endpoint}`;

const readStorageCache = (scopedKey) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + scopedKey);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeStorageCache = (scopedKey, data, timestamp) => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      STORAGE_PREFIX + scopedKey,
      JSON.stringify({ data, timestamp })
    );
  } catch {
    // SessionStorage full or unavailable, degrade gracefully
  }
};

const removeStorageCache = (prefixOrPattern) => {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        const sub = k.slice(STORAGE_PREFIX.length);
        // Always purge legacy unscoped keys (missing '::') or matching pattern
        const endpointPart = sub.includes('::') ? sub.split('::').slice(1).join('::') : sub;
        if (
          !prefixOrPattern ||
          !sub.includes('::') ||
          endpointPart.startsWith(prefixOrPattern) ||
          endpointPart.includes(prefixOrPattern)
        ) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch {}
};

// Invalidate or clear in-memory and persistent cache
export const clearCache = (prefixOrPattern) => {
  if (!prefixOrPattern) {
    memoryCache.clear();
    removeStorageCache();
    return;
  }
  for (const key of memoryCache.keys()) {
    const endpointPart = key.includes('::') ? key.split('::').slice(1).join('::') : key;
    if (
      !key.includes('::') ||
      endpointPart.startsWith(prefixOrPattern) ||
      endpointPart.includes(prefixOrPattern)
    ) {
      memoryCache.delete(key);
    }
  }
  removeStorageCache(prefixOrPattern);
};

// Background prefetch for instant admin panel navigation (Admins & Editors only)
export const prefetchAdminData = async () => {
  const { authenticated, role } = getActiveCacheIdentity();
  if (!authenticated || (role !== 'admin' && role !== 'editor')) return;

  const endpoints = [
    '/submissions',
    '/testimonials/admin',
    '/articles/admin',
    '/invoices',
  ];

  for (const ep of endpoints) {
    const identity = getActiveCacheIdentity();
    if (!identity.authenticated) return;
    const scopedKey = buildScopedKey(identity.scope, ep);
    const mem = memoryCache.get(scopedKey);
    if (mem && Date.now() - mem.timestamp < DEFAULT_TTL) continue;

    try {
      await apiRequest(ep);
    } catch {
      // Non-blocking background fetch
    }
  }
};

const DEFAULT_TOKEN_LIFETIME = 90 * 24 * 60 * 60 * 1000; // 90 days persistent session for PWA

// Get token from localStorage and check expiry
const getToken = () => {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('auth_token');
  if (!token) return null;

  const parsed = parseTokenIdentity(token);
  if (token.includes('.') && !parsed) {
    // JWT is structurally invalid or past its signed exp claim
    removeToken();
    return null;
  }

  const expiry = localStorage.getItem('token_expiry');
  if (!expiry || isNaN(parseInt(expiry))) {
    const freshExpiry = Date.now() + DEFAULT_TOKEN_LIFETIME;
    localStorage.setItem('token_expiry', freshExpiry.toString());
    return token;
  }

  if (Date.now() > parseInt(expiry)) {
    removeToken();
    return null;
  }

  return token;
};

// Set token in localStorage with 90-day expiry for persistent PWA login and reset prior caches on account change
const setToken = (token) => {
  if (typeof window === 'undefined' || !token) return;
  const prevScope = lastCacheScope;
  clearCache();
  const expiry = Date.now() + DEFAULT_TOKEN_LIFETIME;
  localStorage.setItem('auth_token', token);
  localStorage.setItem('token_expiry', expiry.toString());
  const nextIdentity = parseTokenIdentity(token);
  lastCacheScope = nextIdentity ? nextIdentity.scope : null;
  if (prevScope && lastCacheScope && prevScope !== lastCacheScope) {
    window.dispatchEvent(new CustomEvent('cw:auth-switched', { detail: { scope: lastCacheScope } }));
  }
};

// Remove client PII & private workspace caches cached in localStorage across Team & Data Center portals
export const clearWorkspaceClientStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    [
      'cw_team_clients_v6',
      'cw_team_tasks_v6',
      'cw_team_users_v6',
      'cw_team_programs_v6',
      'cw_team_deleted_ids_v1',
      'cw_team_deleted_checklist_ids_v1',
      'cw_team_store_initialized_v3',
      'cw_dc_saved_v1',
      'cw_dc_recent_v1',
      'cw_dc_queries_v1',
      'cw_dc_consultation_v1',
      'cw_dc_collections_v1',
      'cw_dc_notes_v1',
      'cw_dc_compare_v1',
      'cw_dc_report_meta_v1',
      'cw_dc_pending_sync_v1',
      'crossworld_dc_eligibility_v1',
      'cw_dc_cutoffs_v1',
    ].forEach((k) => localStorage.removeItem(k));
  } catch {}
};

// Remove token from localStorage, purge user sessions, and wipe ALL private caches
const removeToken = () => {
  if (typeof window === 'undefined') return;
  lastCacheScope = null;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('token_expiry');
  localStorage.removeItem('cw_admin_user_session');
  localStorage.removeItem('cw_team_auth_session_v6');
  localStorage.removeItem('cw_team_jwt');
  clearWorkspaceClientStorage();
  clearCache();
  window.dispatchEvent(new CustomEvent('cw:auth-cleared'));
};

// API request helper with Identity-Scoped Cache (L1 Memory + non-private L2 SessionStorage)
const apiRequest = async (endpoint, options = {}) => {
  const { skipCache = false, ttl = DEFAULT_TTL, ...fetchOptions } = options;
  const token = getToken();
  const identity = token
    ? getActiveCacheIdentity()
    : { scope: 'anon', authenticated: false, role: null };

  // Detect out-of-band account switch and wipe previous account's memory cache
  if (lastCacheScope && lastCacheScope !== identity.scope) {
    clearCache();
  }
  lastCacheScope = identity.scope;

  const isPrivate = isPrivateEndpoint(endpoint);
  const canUseCache = !skipCache && (!isPrivate || identity.authenticated);
  const scopedKey = buildScopedKey(identity.scope, endpoint);

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...fetchOptions.headers,
  };

  const method = (fetchOptions.method || 'GET').toUpperCase();
  const isGet = method === 'GET';

  if (isGet && canUseCache) {
    const cachedMemory = memoryCache.get(scopedKey);
    if (cachedMemory && Date.now() - cachedMemory.timestamp < ttl) {
      return cachedMemory.data;
    }

    // Only read persistent sessionStorage cache for non-private public endpoints
    if (!isPrivate) {
      const cachedStorage = readStorageCache(scopedKey);
      if (cachedStorage && Date.now() - cachedStorage.timestamp < ttl) {
        memoryCache.set(scopedKey, cachedStorage);
        return cachedStorage.data;
      }
    }
  }

  const response = await fetch(`${API_URL}${API_VERSION}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    const errMsgLower = String(error?.message || '').toLowerCase();
    const isAuthEndpoint = endpoint.startsWith('/auth/login') || endpoint.startsWith('/auth/verify-2fa') || endpoint.startsWith('/auth/resend-2fa');
    const isTokenRejected =
      response.status === 401 ||
      (response.status === 403 && (errMsgLower.includes('token') || errMsgLower.includes('expired')));

    if (token && !isAuthEndpoint && isTokenRejected) {
      removeToken();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cw:auth-expired', { detail: { status: response.status, endpoint } }));
      }
    }
    throw { status: response.status, message: error.message || 'Request failed', data: error };
  }

  const data = await response.json();

  if (isGet && canUseCache) {
    // Re-check current identity after await to prevent caching across an intervening logout/account switch
    const postIdentity = getActiveCacheIdentity();
    if (postIdentity.scope === identity.scope && (!isPrivate || postIdentity.authenticated)) {
      const cacheEntry = { data, timestamp: Date.now() };
      memoryCache.set(scopedKey, cacheEntry);
      if (!isPrivate) {
        writeStorageCache(scopedKey, data, cacheEntry.timestamp);
      }
    }
  } else if (!isGet) {
    // Invalidate cache for the resource family on mutation (POST, PUT, DELETE, PATCH)
    const pathWithoutQuery = endpoint.split('?')[0];
    const segments = pathWithoutQuery.split('/').filter(Boolean);
    if (segments.length > 0) {
      clearCache(`/${segments[0]}`);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cw:admin-data-mutated', { detail: { endpoint, method } }));
    }
  }

  return data;
};



// Auth API
export const auth = {
  login: async (email, password, deviceId, deviceName) => {
    clearCache();
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, deviceId, deviceName }),
    });

    if (data.token) {
      setToken(data.token);
    }

    return data;
  },

  verify2FA: async ({ tempToken, code, deviceId, deviceName, trustDevice = true }) => {
    clearCache();
    const data = await apiRequest('/auth/verify-2fa', {
      method: 'POST',
      body: JSON.stringify({ tempToken, code, deviceId, deviceName, trustDevice }),
    });

    if (data.token) {
      setToken(data.token);
    }

    return data;
  },

  resend2FA: async (tempToken) => {
    return apiRequest('/auth/resend-2fa', {
      method: 'POST',
      body: JSON.stringify({ tempToken }),
    });
  },

  logout: () => {
    removeToken();
    try {
      localStorage.setItem('cw_auth_logout_ts', String(Date.now()));
    } catch {}
  },



  me: async () => {

    return apiRequest('/auth/me');

  },



  register: async (email, password, full_name) => {

    return apiRequest('/auth/register', {

      method: 'POST',

      body: JSON.stringify({ email, password, full_name }),

    });

  },



  changePassword: async (currentPassword, newPassword) => {

    return apiRequest('/auth/change-password', {

      method: 'PUT',

      body: JSON.stringify({ currentPassword, newPassword }),

    });

  },



  // User management (admin only)

  getUsers: async () => {

    return apiRequest('/auth/users');

  },



  createUser: async (userData) => {

    return apiRequest('/auth/users', {

      method: 'POST',

      body: JSON.stringify(userData),

    });

  },



  updateUser: async (id, userData) => {

    return apiRequest(`/auth/users/${id}`, {

      method: 'PUT',

      body: JSON.stringify(userData),

    });

  },



  deleteUser: async (id) => {

    return apiRequest(`/auth/users/${id}`, {

      method: 'DELETE',

    });

  },

};



const HEX_ID_TO_SLUG = {
  "6ac28ae63e8d70c69df97254": "autonomo-freelancer-spain-digital-nomad-guide-2026",
  "6ac28ae63e8d70c69df97255": "best-spanish-cities-digital-nomads-cost-comparison-2026",
  "6ac28948ad08530681f194c7": "digital-nomad-spain-consulate-vs-uge-application-2026",
  "6ac28948ad08530681f194c6": "beckham-law-digital-nomad-spain-taxes-2026",
  "6ac28948ad08530681f194c5": "digital-nomad-visa-spain-requirements-2026",
  "6a1b1c70b69ae6561c054fd4": "regularizacion-menores-formulario-ex25-espana-2026",
  "6a1b1b473b576e9395a31279": "admision-a-tramite-numero-seguridad-social-regularizacion-2026",
  "6a1b1b473b576e9395a31278": "plan-choque-agilizar-nacionalidad-espanola-2026",
  "6a1b1b473b576e9395a31277": "semana-primera-ley-regularizacion-inmigrantes-espana-2026",
  "6a1b1b473b576e9395a31276": "voluntariado-espana-union-europea-cuerpo-solidaridad",
  "6a1b1b473b576e9395a31275": "lista-asociaciones-informe-vulnerabilidad-espana-2026",
};

const normalizeArticlesData = (items) => {
  if (!Array.isArray(items)) return items;
  return items.map((art) => {
    const slug = art.slug || HEX_ID_TO_SLUG[art.id] || HEX_ID_TO_SLUG[art._id];
    if (slug) {
      return {
        ...art,
        slug: slug,
        slug_ar: art.slug_ar || slug,
        slug_en: art.slug_en || slug,
      };
    }
    return art;
  });
};

// Helper to fetch the static articles JSON file
const getArticlesJson = async () => {
  const localBackendUrl = API_URL ? `${API_URL.replace('/api', '')}/uploads/articles.json` : null;

  // 1. Try local backend server if active
  if (localBackendUrl) {
    try {
      const response = await fetch(`${localBackendUrl}?t=${Date.now()}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          return normalizeArticlesData(data);
        }
      }
    } catch {
      // Backend not running, proceed to bundled static files
    }
  }

  // 2. Try Vite public bundle (/uploads/articles.json)
  try {
    const response = await fetch(`/uploads/articles.json?t=${Date.now()}`);
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return normalizeArticlesData(data);
      }
    }
  } catch {
    // Proceed to CDN
  }

  // 3. Try Cloudinary CDN
  const jsonUrl = import.meta.env.VITE_ARTICLES_JSON_URL;
  if (jsonUrl) {
    const response = await fetch(`${jsonUrl}?t=${Date.now()}`);
    if (response.ok) {
      const data = await response.json();
      return normalizeArticlesData(data);
    }
  }

  return [];
};

// Helper to fetch the static testimonials JSON file
const getTestimonialsJson = async () => {
  const jsonUrl = import.meta.env.VITE_TESTIMONIALS_JSON_URL || 
    (API_URL ? `${API_URL.replace('/api', '')}/uploads/testimonials.json` : '/uploads/testimonials.json');
  
  const urlWithCacheBuster = `${jsonUrl}?t=${Date.now()}`;
  const response = await fetch(urlWithCacheBuster);
  if (!response.ok) {
    throw new Error(`Failed to fetch testimonials JSON: ${response.statusText}`);
  }
  return response.json();
};

const looksLikeArabicText = (str = '') => /[\u0600-\u06FF]/.test(String(str));

const looksLikeUntranslatedSpanish = (orig, candidate) => {
  if (!candidate) return true;
  const o = String(orig || '').trim().toLowerCase();
  const c = String(candidate || '').trim().toLowerCase();
  if (!c) return true;
  if (o && c === o) return true;
  if (/[¿¡]/.test(candidate)) return true;
  return (
    /[áéíóúñü]/i.test(candidate) &&
    /\b(el|la|los|las|de|del|al|un|una|en|por|para|con|sin|sobre|qué|cómo|cuál|puedes|pueden|también|siendo|estas|son|más|extranjería|nacionalidad)\b/i.test(candidate)
  );
};

const isFeedItemTranslated = (item, feedType) => {
  if (!item || typeof item !== 'object') return false;
  if (feedType === 'spain-in-arabic') {
    const titleOrig = String(item.title || '').trim();
    const titleEn = String(item.titleEn || '').trim();
    if (!titleEn || titleEn === titleOrig || looksLikeArabicText(titleEn)) return false;
    if (item.description) {
      const descEn = String(item.descriptionEn || '').trim();
      if (!descEn || descEn === String(item.description).trim() || looksLikeArabicText(descEn)) return false;
    }
    return true;
  }

  // Parainmigrantes: require BOTH Arabic translation (title) AND valid English translation (titleEn)
  const titleAr = String(item.title || '').trim();
  const titleEs = String(item.titleOriginal || item.titleEs || '').trim();
  const titleEn = String(item.titleEn || '').trim();
  if (!titleAr || !looksLikeArabicText(titleAr)) return false;
  if (!titleEn || looksLikeArabicText(titleEn) || looksLikeUntranslatedSpanish(titleEs, titleEn)) return false;
  if (item.description || item.descriptionEs) {
    const descEs = String(item.descriptionOriginal || item.descriptionEs || '').trim();
    const descEn = String(item.descriptionEn || '').trim();
    if (!descEn || looksLikeArabicText(descEn) || looksLikeUntranslatedSpanish(descEs, descEn)) return false;
  }
  return true;
};

const scoreFeedTranslation = (data, feedType) => {
  const list = data?.articles;
  if (!Array.isArray(list) || list.length === 0) return { validCount: 0, total: 0, ratio: 0 };
  const validCount = list.filter((item) => isFeedItemTranslated(item, feedType)).length;
  return { validCount, total: list.length, ratio: validCount / list.length };
};

const fetchValidatedFeed = async ({ filename, cdnUrl, feedType }) => {
  const localBackendUrl = API_URL ? `${API_URL.replace('/api', '')}/uploads/${filename}` : `/uploads/${filename}`;
  const bundledUrl = `/uploads/${filename}`;

  const candidates = import.meta.env.DEV
    ? [localBackendUrl, bundledUrl, cdnUrl].filter(Boolean)
    : [cdnUrl, bundledUrl].filter(Boolean);

  let bestMatch = null;
  let fallbackData = null;

  for (const baseUrl of candidates) {
    try {
      const response = await fetch(`${baseUrl}?t=${Date.now()}`);
      if (!response.ok) continue;
      const data = await response.json();
      if (!data || !Array.isArray(data.articles) || data.articles.length === 0) continue;

      if (!fallbackData) {
        fallbackData = data;
      }

      const score = scoreFeedTranslation(data, feedType);
      if (score.validCount === score.total) {
        return data;
      }
      if (
        score.validCount > 0 &&
        (!bestMatch || score.ratio > bestMatch.score.ratio || (score.ratio === bestMatch.score.ratio && score.validCount > bestMatch.score.validCount))
      ) {
        bestMatch = { data, score };
      }
    } catch {
      // Try next feed source
    }
  }

  if (bestMatch) {
    return bestMatch.data;
  }
  if (fallbackData) {
    return fallbackData;
  }
  throw new Error(`Failed to fetch valid ${filename} from all sources`);
};

// Helper to fetch the static Spain in Arabic JSON file with translation validation & bundled fallback
const getSpainInArabicJson = () =>
  fetchValidatedFeed({
    filename: 'spain-in-arabic.json',
    cdnUrl: import.meta.env.VITE_SPAIN_IN_ARABIC_JSON_URL,
    feedType: 'spain-in-arabic',
  });

// Helper to fetch the static Para Inmigrantes JSON file with translation validation & bundled fallback
const getParaInmigrantesJson = () =>
  fetchValidatedFeed({
    filename: 'parainmigrantes.json',
    cdnUrl: import.meta.env.VITE_PARA_INMIGRANTES_JSON_URL,
    feedType: 'parainmigrantes',
  });

// Articles API
export const articles = {

  getPublished: async () => {
    try {
      return await getArticlesJson();
    } catch (error) {
      console.warn('Failed to fetch articles from static JSON, falling back to live API:', error);
      return apiRequest('/articles');
    }
  },

  getById: async (id) => {
    try {
      const list = await getArticlesJson();
      const found = list.find(a => a.id.toString() === id.toString());
      if (found) return found;
    } catch (error) {
      console.warn('Failed to find article in static JSON, falling back to live API:', error);
    }
    return apiRequest(`/articles/${id}`);
  },



  getAllAdmin: async () => {

    return apiRequest('/articles/admin', { skipCache: true });

  },



  create: async (article) => {

    return apiRequest('/articles', {

      method: 'POST',

      body: JSON.stringify(article),

    });

  },



  update: async (id, article) => {

    return apiRequest(`/articles/${id}`, {

      method: 'PUT',

      body: JSON.stringify(article),

    });

  },



  delete: async (id) => {

    return apiRequest(`/articles/${id}`, {

      method: 'DELETE',

    });

  },

};



const isLocalhost = typeof window !== 'undefined' && 
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Testimonials API
export const testimonials = {

  getPublished: async () => {
    if (isLocalhost) {
      try {
        const localData = await apiRequest('/testimonials');
        if (localData && localData.length > 0) {
          return localData;
        }
      } catch (err) {
        console.warn('Failed to fetch from local API, falling back to static JSON:', err);
      }
    }

    try {
      const data = await getTestimonialsJson();
      if (data && data.length > 0) {
        return data;
      }
      return await apiRequest('/testimonials');
    } catch (error) {
      console.warn('Failed to fetch testimonials from static JSON, falling back to live API:', error);
      return apiRequest('/testimonials');
    }
  },

  getAllAdmin: async () => {

    return apiRequest('/testimonials/admin', { skipCache: true });

  },



  create: async (testimonial) => {

    return apiRequest('/testimonials', {

      method: 'POST',

      body: JSON.stringify(testimonial),

    });

  },



  update: async (id, testimonial) => {

    return apiRequest(`/testimonials/${id}`, {

      method: 'PUT',

      body: JSON.stringify(testimonial),

    });

  },



  delete: async (id) => {

    return apiRequest(`/testimonials/${id}`, {

      method: 'DELETE',

    });

  },

  // Public submission (bypasses apiRequest due to FormData)
  submitPublic: async (formData) => {
    const response = await fetch(`${API_URL}${API_VERSION}/testimonials/public`, {
      method: 'POST',
      body: formData // Browser sets correct Content-Type for FormData automatically
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw { status: response.status, message: error.message, data: error };
    }

    return await response.json();
  },

  // Admin actions
  approve: async (id) => {
    return apiRequest(`/testimonials/${id}/approve`, {
      method: 'PATCH',
    });
  },

  reject: async (id) => {
    return apiRequest(`/testimonials/${id}/reject`, {
      method: 'PATCH',
    });
  },

  getPending: async () => {
    return apiRequest('/testimonials/admin/pending');
  },

};



// Submissions API

export const submissions = {

  create: async (submission) => {

    return apiRequest('/submissions', {

      method: 'POST',

      body: JSON.stringify(submission),

    });

  },



  getAll: async (options = {}) => {
    return apiRequest('/submissions', options);
  },



  updateStatus: async (id, status) => {

    return apiRequest(`/submissions/${id}`, {

      method: 'PUT',

      body: JSON.stringify({ status }),

    });

  },



  delete: async (id) => {

    return apiRequest(`/submissions/${id}`, {

      method: 'DELETE',

    });

  },

  sendCampaign: async (campaignData) => {
    return apiRequest('/submissions/send-campaign', {
      method: 'POST',
      body: JSON.stringify(campaignData),
    });
  },

};



// Upload API

export const upload = {

  image: async (file) => {

    return new Promise((resolve, reject) => {

      const reader = new FileReader();

      reader.onloadend = async () => {

        try {

          const result = await apiRequest('/upload/image', {

            method: 'POST',

            body: JSON.stringify({

              image: reader.result,

              filename: file.name,

            }),

          });

          resolve(result.url);

        } catch (error) {

          console.error('API request failed:', error);

          reject(error);

        }

      };

      reader.onerror = reject;

      reader.readAsDataURL(file);

    });

  },

};



// Settings API

export const settings = {

  get: async () => {

    return apiRequest('/settings');

  },



  update: async (data) => {

    return apiRequest('/settings', {

      method: 'PUT',

      body: JSON.stringify(data),

    });

  },

};



// RSS API

export const rss = {

  getSpainInArabic: async () => {
    try {
      return await getSpainInArabicJson();
    } catch (error) {
      console.warn('Failed to fetch Spain in Arabic from static JSON, falling back to live API:', error);
      return apiRequest('/rss/spain-in-arabic');
    }
  },

  getParaInmigrantes: async () => {
    try {
      return await getParaInmigrantesJson();
    } catch (error) {
      console.warn('Failed to fetch Para Inmigrantes from static JSON, falling back to live API:', error);
      return apiRequest('/rss/parainmigrantes');
    }
  },

};

// Invoices API (Synchronized serial numbers & JSON storage)
export const invoices = {
  getNextSerial: async (year) => {
    return apiRequest(`/invoices/next-serial${year ? `?year=${year}` : ''}`, { skipCache: true });
  },

  getAll: async (options = {}) => {
    return apiRequest('/invoices', options);
  },

  getById: async (id, options = {}) => {
    return apiRequest(`/invoices/${id}`, options);
  },

  save: async (data) => {
    return apiRequest('/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return apiRequest(`/invoices/${id}`, {
      method: 'DELETE',
    });
  },
};

export const api = {
  auth,
  articles,
  testimonials,
  submissions,
  upload,
  settings,
  rss,
  invoices,
  clearCache,
};


