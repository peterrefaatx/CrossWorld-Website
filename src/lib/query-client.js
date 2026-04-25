import { QueryClient } from '@tanstack/react-query';

export const queryClientInstance = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: 2,
			staleTime: 5 * 60 * 1000, // 5 minutes - default
			gcTime: 30 * 60 * 1000, // 30 minutes garbage collection
			refetchOnMount: 'stale', // Only refetch if data is stale
			refetchOnReconnect: 'always', // Refetch on reconnect
			refetchInterval: false, // No automatic polling by default
		},
		mutations: {
			retry: 1,
			onError: (error) => {
				console.error('Mutation error:', error);
			},
		},
	},
});

// Query key factory for consistent cache keys
export const queryKeys = {
	// Articles
	articles: {
		all: ['articles'],
		lists: () => [...queryKeys.articles.all, 'list'],
		list: (filters) => [...queryKeys.articles.lists(), { filters }],
		details: () => [...queryKeys.articles.all, 'detail'],
		detail: (id) => [...queryKeys.articles.details(), id],
	},
	// Testimonials
	testimonials: {
		all: ['testimonials'],
		lists: () => [...queryKeys.testimonials.all, 'list'],
		list: (filters) => [...queryKeys.testimonials.lists(), { filters }],
	},
	// Submissions
	submissions: {
		all: ['submissions'],
		lists: () => [...queryKeys.submissions.all, 'list'],
		list: (filters) => [...queryKeys.submissions.lists(), { filters }],
	},
	// Settings
	settings: {
		all: ['settings'],
		detail: () => [...queryKeys.settings.all, 'detail'],
	},
	// Auth
	auth: {
		user: ['auth', 'user'],
		users: ['auth', 'users'],
	},
};

// Cache time configurations for different data types
export const cacheConfig = {
	// Static content - cache longer
	static: {
		staleTime: 60 * 60 * 1000, // 1 hour
		gcTime: 2 * 60 * 60 * 1000, // 2 hours
	},
	// Dynamic content - cache shorter
	dynamic: {
		staleTime: 2 * 60 * 1000, // 2 minutes
		gcTime: 5 * 60 * 1000, // 5 minutes
	},
	// Real-time content - minimal cache
	realtime: {
		staleTime: 0, // Always stale
		gcTime: 1 * 60 * 1000, // 1 minute
	},
	// User-specific data
	user: {
		staleTime: 5 * 60 * 1000, // 5 minutes
		gcTime: 10 * 60 * 1000, // 10 minutes
	},
};