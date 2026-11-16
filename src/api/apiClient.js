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



// Multi-Tier Cache with Stale-While-Revalidate & Persistent Storage
const memoryCache = new Map();
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes fresh
const STORAGE_PREFIX = 'cw_admin_cache:';

const readStorageCache = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeStorageCache = (key, data, timestamp) => {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      STORAGE_PREFIX + key,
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
        if (!prefixOrPattern || sub.startsWith(prefixOrPattern) || sub.includes(prefixOrPattern)) {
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
    if (key.startsWith(prefixOrPattern) || key.includes(prefixOrPattern)) {
      memoryCache.delete(key);
    }
  }
  removeStorageCache(prefixOrPattern);
};

// Background prefetch for instant admin panel navigation
export const prefetchAdminData = async () => {
  const token = getToken();
  if (!token) return;

  const endpoints = [
    '/submissions',
    '/testimonials/admin',
    '/articles/admin',
    '/invoices',
  ];

  for (const ep of endpoints) {
    const mem = memoryCache.get(ep);
    if (mem && Date.now() - mem.timestamp < DEFAULT_TTL) continue;
    const stor = readStorageCache(ep);
    if (stor && Date.now() - stor.timestamp < DEFAULT_TTL) {
      memoryCache.set(ep, stor);
      continue;
    }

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

  const expiry = localStorage.getItem('token_expiry');
  // If token exists but expiry was omitted or corrupt, replenish with a valid 90-day window
  if (!expiry || isNaN(parseInt(expiry))) {
    const freshExpiry = Date.now() + DEFAULT_TOKEN_LIFETIME;
    localStorage.setItem('token_expiry', freshExpiry.toString());
    return token;
  }

  // Check if token is expired
  if (Date.now() > parseInt(expiry)) {
    removeToken();
    return null;
  }

  return token;
};

// Set token in localStorage with 90-day expiry for persistent PWA login
const setToken = (token) => {
  if (typeof window === 'undefined' || !token) return;
  const expiry = Date.now() + DEFAULT_TOKEN_LIFETIME;
  localStorage.setItem('auth_token', token);
  localStorage.setItem('token_expiry', expiry.toString());
};

// Remove token from localStorage and clean user session
const removeToken = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('token_expiry');
  localStorage.removeItem('cw_admin_user_session');
};

// API request helper with Multi-Tier Cache (L1 Memory + L2 SessionStorage)
const apiRequest = async (endpoint, options = {}) => {
  const { skipCache = false, ttl = DEFAULT_TTL, ...fetchOptions } = options;
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...fetchOptions.headers,
  };

  const method = (fetchOptions.method || 'GET').toUpperCase();
  const isGet = method === 'GET';

  // 1. Check L1 Memory Cache
  if (isGet && !skipCache) {
    const cachedMemory = memoryCache.get(endpoint);
    if (cachedMemory && Date.now() - cachedMemory.timestamp < ttl) {
      return cachedMemory.data;
    }

    // 2. Check L2 SessionStorage Cache (persists across page reloads & navigation)
    const cachedStorage = readStorageCache(endpoint);
    if (cachedStorage && Date.now() - cachedStorage.timestamp < ttl) {
      memoryCache.set(endpoint, cachedStorage);
      return cachedStorage.data;
    }
  }

  const response = await fetch(`${API_URL}${API_VERSION}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw { status: response.status, message: error.message, data: error };
  }

  const data = await response.json();

  // Cache GET responses in both L1 and L2
  if (isGet && !skipCache) {
    const cacheEntry = { data, timestamp: Date.now() };
    memoryCache.set(endpoint, cacheEntry);
    writeStorageCache(endpoint, data, cacheEntry.timestamp);
  } else if (!isGet) {
    // Invalidate cache for the resource family on mutation (POST, PUT, DELETE, PATCH)
    const pathWithoutQuery = endpoint.split('?')[0];
    const segments = pathWithoutQuery.split('/').filter(Boolean);
    if (segments.length > 0) {
      clearCache(`/${segments[0]}`);
    }
  }

  return data;
};



// Auth API
export const auth = {
  login: async (email, password, deviceId, deviceName) => {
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
    window.location.href = '/islamworld/login';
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

// Helper to fetch the static Spain in Arabic JSON file
const getSpainInArabicJson = async () => {
  const localUrl = API_URL ? `${API_URL.replace('/api', '')}/uploads/spain-in-arabic.json` : '/uploads/spain-in-arabic.json';
  const jsonUrl = import.meta.env.DEV
    ? localUrl
    : (import.meta.env.VITE_SPAIN_IN_ARABIC_JSON_URL || localUrl);
  
  const urlWithCacheBuster = `${jsonUrl}?t=${Date.now()}`;
  const response = await fetch(urlWithCacheBuster);
  if (!response.ok) {
    throw new Error(`Failed to fetch Spain in Arabic JSON: ${response.statusText}`);
  }
  return response.json();
};

// Helper to fetch the static Para Inmigrantes JSON file
const getParaInmigrantesJson = async () => {
  const localUrl = API_URL ? `${API_URL.replace('/api', '')}/uploads/parainmigrantes.json` : '/uploads/parainmigrantes.json';
  const jsonUrl = import.meta.env.DEV
    ? localUrl
    : (import.meta.env.VITE_PARA_INMIGRANTES_JSON_URL || localUrl);
  
  const urlWithCacheBuster = `${jsonUrl}?t=${Date.now()}`;
  const response = await fetch(urlWithCacheBuster);
  if (!response.ok) {
    throw new Error(`Failed to fetch Para Inmigrantes JSON: ${response.statusText}`);
  }
  return response.json();
};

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


