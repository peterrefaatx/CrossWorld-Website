/**
 * Traffic & Lead Attribution Tracker
 * Captures First-Touch and Last-Touch marketing attribution:
 * - UTM Parameters (utm_source, utm_medium, utm_campaign, utm_term, utm_content)
 * - Click IDs (gclid, fbclid, ttclid)
 * - Organic Search (Google, Bing, Yahoo, DuckDuckGo, Yandex)
 * - Social Referrals (Facebook, Instagram, LinkedIn, X/Twitter, TikTok, YouTube, WhatsApp)
 * - Direct visits & Referrals
 * - Landing Page & Timestamp
 */

const STORAGE_SESSION_KEY = 'cw_lead_attribution_session';
const STORAGE_LOCAL_KEY = 'cw_lead_attribution_first';

/**
 * Categorize document.referrer into Source and Medium
 */
function parseReferrer(referrerUrl) {
  if (!referrerUrl || typeof referrerUrl !== 'string') {
    return { source: 'Direct', medium: 'none' };
  }

  try {
    const url = new URL(referrerUrl);
    const host = url.hostname.toLowerCase();

    // Internal navigation from own site
    if (typeof window !== 'undefined' && host === window.location.hostname.toLowerCase()) {
      return { source: 'Direct', medium: 'none' };
    }

    // Search Engines (Organic)
    if (host.includes('google.')) return { source: 'Google', medium: 'organic' };
    if (host.includes('bing.')) return { source: 'Bing', medium: 'organic' };
    if (host.includes('yahoo.')) return { source: 'Yahoo', medium: 'organic' };
    if (host.includes('duckduckgo.')) return { source: 'DuckDuckGo', medium: 'organic' };
    if (host.includes('yandex.')) return { source: 'Yandex', medium: 'organic' };
    if (host.includes('ecosia.')) return { source: 'Ecosia', medium: 'organic' };
    if (host.includes('baidu.')) return { source: 'Baidu', medium: 'organic' };

    // Social Platforms
    if (host.includes('facebook.') || host.includes('fb.me') || host.includes('fb.com')) {
      return { source: 'Facebook', medium: 'social' };
    }
    if (host.includes('instagram.')) return { source: 'Instagram', medium: 'social' };
    if (host.includes('t.co') || host.includes('twitter.') || host.includes('x.com')) {
      return { source: 'Twitter / X', medium: 'social' };
    }
    if (host.includes('linkedin.')) return { source: 'LinkedIn', medium: 'social' };
    if (host.includes('tiktok.')) return { source: 'TikTok', medium: 'social' };
    if (host.includes('youtube.') || host.includes('youtu.be')) return { source: 'YouTube', medium: 'social' };
    if (host.includes('whatsapp.')) return { source: 'WhatsApp', medium: 'social' };
    if (host.includes('t.me') || host.includes('telegram.')) return { source: 'Telegram', medium: 'social' };
    if (host.includes('reddit.')) return { source: 'Reddit', medium: 'social' };
    if (host.includes('pinterest.')) return { source: 'Pinterest', medium: 'social' };

    // General external referral
    return { source: host.replace(/^www\./, ''), medium: 'referral' };
  } catch {
    return { source: 'Unknown', medium: 'referral' };
  }
}

/**
 * Detect client device type
 */
function getDeviceType() {
  if (typeof window === 'undefined') return 'unknown';
  const ua = navigator.userAgent;
  if (/mobile/i.test(ua)) return 'Mobile';
  if (/tablet|ipad/i.test(ua)) return 'Tablet';
  return 'Desktop';
}

/**
 * Initialize traffic attribution tracking on page load.
 * Should be called once upon application mount.
 */
export function initTrafficTracker() {
  if (typeof window === 'undefined') return;

  const currentPath = (window.location.pathname || '').toLowerCase();
  if (currentPath.startsWith('/team') || currentPath.startsWith('/islamworld')) {
    return;
  }

  try {
    // If session attribution is already recorded for this browser session, keep it
    const existingSession = sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (existingSession) return;

    const searchParams = new URLSearchParams(window.location.search);
    const utmSource = searchParams.get('utm_source');
    const utmMedium = searchParams.get('utm_medium');
    const utmCampaign = searchParams.get('utm_campaign');
    const utmTerm = searchParams.get('utm_term');
    const utmContent = searchParams.get('utm_content');

    const gclid = searchParams.get('gclid');
    const fbclid = searchParams.get('fbclid');
    const ttclid = searchParams.get('ttclid');

    const referrer = document.referrer || '';
    const referrerData = parseReferrer(referrer);

    // Determine primary source
    let source = utmSource || '';
    let medium = utmMedium || '';

    if (!source) {
      if (gclid) {
        source = 'Google Ads';
        medium = medium || 'cpc';
      } else if (fbclid) {
        source = 'Facebook Ads';
        medium = medium || 'paid_social';
      } else if (ttclid) {
        source = 'TikTok Ads';
        medium = medium || 'paid_social';
      } else {
        source = referrerData.source;
        medium = referrerData.medium;
      }
    }

    const attributionPayload = {
      source,
      medium: medium || 'none',
      campaign: utmCampaign || '',
      term: utmTerm || '',
      content: utmContent || '',
      gclid: gclid || '',
      fbclid: fbclid || '',
      landingPage: window.location.pathname + window.location.search,
      referrerUrl: referrer,
      device: getDeviceType(),
      language: navigator.language || '',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      screenResolution: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
      capturedAt: new Date().toISOString(),
    };

    sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(attributionPayload));

    // Also persist as first-ever touch in localStorage if not already saved
    if (!localStorage.getItem(STORAGE_LOCAL_KEY)) {
      localStorage.setItem(STORAGE_LOCAL_KEY, JSON.stringify(attributionPayload));
    }
  } catch (err) {
    console.warn('[TrafficTracker] Failed to record attribution:', err);
  }
}

/**
 * Retrieve current attribution details for form submissions.
 * Returns an object with source, medium, campaign, landing page, etc.
 */
export function getTrafficAttribution() {
  if (typeof window === 'undefined') return null;

  try {
    const sessionData = sessionStorage.getItem(STORAGE_SESSION_KEY);
    if (sessionData) {
      const parsed = JSON.parse(sessionData);
      return {
        ...parsed,
        submissionPage: window.location.pathname,
      };
    }

    const firstTouch = localStorage.getItem(STORAGE_LOCAL_KEY);
    if (firstTouch) {
      const parsed = JSON.parse(firstTouch);
      return {
        ...parsed,
        submissionPage: window.location.pathname,
      };
    }
  } catch (err) {
    console.warn('[TrafficTracker] Error reading attribution:', err);
  }

  // Fallback if neither was stored yet
  const referrerData = parseReferrer(document.referrer || '');
  return {
    source: referrerData.source,
    medium: referrerData.medium,
    campaign: '',
    landingPage: window.location.pathname + window.location.search,
    submissionPage: window.location.pathname,
    referrerUrl: document.referrer || '',
    device: getDeviceType(),
    capturedAt: new Date().toISOString(),
  };
}
