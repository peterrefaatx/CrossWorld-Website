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



// Simple cache for GET requests
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Invalidate or clear in-memory cache
export const clearCache = (prefixOrPattern) => {
  if (!prefixOrPattern) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(prefixOrPattern) || key.includes(prefixOrPattern)) {
      cache.delete(key);
    }
  }
};



// Get token from localStorage and check expiry

const getToken = () => {

  const token = localStorage.getItem('auth_token');

  const expiry = localStorage.getItem('token_expiry');

  

  if (!token || !expiry) {

    return null;

  }

  

  // Check if token is expired

  if (Date.now() > parseInt(expiry)) {

    removeToken();

    return null;

  }

  

  return token;

};



// Set token in localStorage with expiry

const setToken = (token) => {

  const expiry = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days

  localStorage.setItem('auth_token', token);

  localStorage.setItem('token_expiry', expiry.toString());

};



// Remove token from localStorage

const removeToken = () => {

  localStorage.removeItem('auth_token');

  localStorage.removeItem('token_expiry');

};



// API request helper with caching
const apiRequest = async (endpoint, options = {}) => {
  const { skipCache = false, ...fetchOptions } = options;
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...fetchOptions.headers,
  };

  const method = (fetchOptions.method || 'GET').toUpperCase();
  const isGet = method === 'GET';

  // Check cache for GET requests
  if (isGet && !skipCache) {
    const cached = cache.get(endpoint);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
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

  // Cache GET responses unless skipCache is set
  if (isGet && !skipCache) {
    cache.set(endpoint, { data, timestamp: Date.now() });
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

  login: async (email, password) => {

    const data = await apiRequest('/auth/login', {

      method: 'POST',

      body: JSON.stringify({ email, password }),

    });

    setToken(data.token);

    return data;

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



// Helper to fetch the static articles JSON file
const getArticlesJson = async () => {
  const localUrl = API_URL ? `${API_URL.replace('/api', '')}/uploads/articles.json` : '/uploads/articles.json';
  
  // Prefer fresh local bundled JSON first
  try {
    const urlWithCacheBuster = `${localUrl}?t=${Date.now()}`;
    const response = await fetch(urlWithCacheBuster);
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Local articles fetch failed, trying CDN:', err);
  }

  const jsonUrl = import.meta.env.VITE_ARTICLES_JSON_URL || localUrl;
  const urlWithCacheBuster = `${jsonUrl}?t=${Date.now()}`;
  const response = await fetch(urlWithCacheBuster);
  if (!response.ok) {
    throw new Error(`Failed to fetch articles JSON: ${response.statusText}`);
  }
  return response.json();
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

    return apiRequest('/articles/admin');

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
        console.log('Fetching testimonials from local API...');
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
      console.log('CDN testimonials JSON is empty, falling back to live API...');
      return await apiRequest('/testimonials');
    } catch (error) {
      console.warn('Failed to fetch testimonials from static JSON, falling back to live API:', error);
      return apiRequest('/testimonials');
    }
  },

  getAllAdmin: async () => {

    return apiRequest('/testimonials/admin');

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

          console.log('API response:', result);

          console.log('URL from response:', result.url);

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

  getAll: async () => {
    return apiRequest('/invoices', { skipCache: true });
  },

  getById: async (id) => {
    return apiRequest(`/invoices/${id}`, { skipCache: true });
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


