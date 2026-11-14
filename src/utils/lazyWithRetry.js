import { lazy } from 'react';

/**
 * Enhanced lazy component loader with automated network resilience:
 * 1. Automatically retries failed dynamic chunk imports up to `maxRetries` (default: 3)
 *    with progressive backoff delay (800ms, 1600ms, 2400ms).
 * 2. Handles slow/unstable 3G/4G/5G connections and transient mobile network packet loss.
 * 3. Handles post-deployment chunk hash mismatches by cleanly reloading the latest asset manifest once.
 * 4. Clears the reload guard on any successful chunk import.
 *
 * @param {Function} importFn - Dynamic import function, e.g. () => import('./pages/NomadasDigitales')
 * @param {number} maxRetries - Maximum retry attempts before escalating (default: 3)
 * @returns {React.LazyExoticComponent}
 */
export function lazyWithRetry(importFn, maxRetries = 3) {
  return lazy(async () => {
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const module = await importFn();
        // Clear force-reload guard on any successful chunk load
        if (typeof window !== 'undefined') {
          try {
            sessionStorage.removeItem('cw_chunk_reload');
          } catch {
            /* ignore storage quota/sandbox restrictions */
          }
        }
        return module;
      } catch (err) {
        attempt++;

        const isNetworkOrChunkError =
          (typeof navigator !== 'undefined' && !navigator.onLine) ||
          (err && (
            err.message?.includes('Failed to fetch') ||
            err.message?.includes('dynamically imported module') ||
            err.message?.includes('NetworkError') ||
            err.message?.includes('Loading chunk') ||
            err.message?.includes('error loading') ||
            err.name === 'ChunkLoadError' ||
            err.name === 'TypeError'
          ));

        // If retries exhausted:
        if (!isNetworkOrChunkError || attempt >= maxRetries) {
          if (typeof window !== 'undefined') {
            try {
              const hasReloaded = sessionStorage.getItem('cw_chunk_reload');
              // If we haven't tried a single fresh reload yet and user is online, reload to fetch new HTML manifest
              if (!hasReloaded && navigator.onLine) {
                sessionStorage.setItem('cw_chunk_reload', 'true');
                window.location.reload();
                // Return an unresolving promise so ErrorBoundary does not flash while page reloads
                return new Promise(() => {});
              }
            } catch {
              /* ignore storage access error */
            }
          }
          throw err;
        }

        // Wait before next retry attempt (800ms, 1600ms, 2400ms...)
        const delay = attempt * 800;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  });
}

export default lazyWithRetry;

