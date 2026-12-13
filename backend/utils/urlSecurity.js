import dns from 'node:dns/promises';
import net from 'node:net';

function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function isBlockedIpv4(ip) {
  const num = ipv4ToInt(ip);
  if (num === null) return true;
  const o1 = (num >>> 24) & 0xff;
  const o2 = (num >>> 16) & 0xff;
  const o3 = (num >>> 8) & 0xff;
  if (o1 === 0) return true; // 0.0.0.0/8 ("this network")
  if (o1 === 10) return true; // 10.0.0.0/8 private
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return true; // 100.64.0.0/10 CGNAT
  if (o1 === 127) return true; // 127.0.0.0/8 loopback
  if (o1 === 169 && o2 === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return true; // 172.16.0.0/12 private
  if (o1 === 192 && o2 === 0 && o3 === 0) return true; // 192.0.0.0/24
  if (o1 === 192 && o2 === 0 && o3 === 2) return true; // TEST-NET-1
  if (o1 === 192 && o2 === 168) return true; // 192.168.0.0/16 private
  if (o1 === 198 && (o2 === 18 || o2 === 19)) return true; // benchmarking
  if (o1 >= 224) return true; // multicast & reserved
  return false;
}

export function isBlockedIp(rawIp) {
  const ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (!ip) return true;
  const version = net.isIP(ip);
  if (version === 4) return isBlockedIpv4(ip);
  if (version === 6) {
    if (ip === '::' || ip === '::1') return true;
    // IPv4-mapped IPv6 ::ffff:a.b.c.d or ::ffff:xxxx:yyyy
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice(7);
      if (net.isIP(mapped) === 4) return isBlockedIpv4(mapped);
      const hexParts = mapped.split(':');
      if (hexParts.length === 2) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          return isBlockedIpv4(ipv4);
        }
      }
      return true;
    }
    const firstHextet = parseInt(ip.split(':')[0] || '0', 16);
    if (Number.isNaN(firstHextet)) return true;
    if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 Unique Local
    if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 Link-Local
    if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 Multicast
    if (firstHextet === 0x0100) return true; // discard prefix
    return false;
  }
  return true;
}

/**
 * Validates that a URL uses http/https (or strictly https when requireHttps=true),
 * has no embedded credentials, and resolves solely to non-private/non-metadata public IPs.
 */
export async function isSafePublicHttpUrl(rawUrl, { requireHttps = false } = {}) {
  try {
    const parsed = new URL(rawUrl);
    if (requireHttps) {
      if (parsed.protocol !== 'https:') return false;
    } else if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost')
    ) {
      return false;
    }

    if (net.isIP(host) !== 0) {
      return !isBlockedIp(host);
    }

    const resolved = await dns.lookup(host, { all: true, verbatim: true });
    if (!Array.isArray(resolved) || resolved.length === 0) return false;
    return resolved.every((entry) => entry?.address && !isBlockedIp(entry.address));
  } catch {
    return false;
  }
}

const PUSH_HOST_SUFFIXES = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  '.push.apple.com',
  'updates.push.services.mozilla.com',
  '.push.services.mozilla.com',
  '.mozaws.net',
  '.notify.windows.com',
  '.wns.windows.com',
  '.push.samsungosp.com',
];

/**
 * Validates that a Web Push subscription endpoint uses HTTPS, resolves to a safe public IP,
 * and targets a recognized browser push service provider.
 */
export async function isAllowedPushEndpoint(rawEndpoint) {
  if (typeof rawEndpoint !== 'string' || rawEndpoint.length > 2048) return false;
  let parsed;
  try {
    parsed = new URL(rawEndpoint);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return false;
  const host = parsed.hostname.toLowerCase();
  const matchesProvider = PUSH_HOST_SUFFIXES.some((suffix) =>
    suffix.startsWith('.') ? host.endsWith(suffix) : host === suffix
  );
  if (!matchesProvider) return false;
  return isSafePublicHttpUrl(rawEndpoint, { requireHttps: true });
}
