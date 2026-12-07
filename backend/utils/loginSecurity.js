import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import LoginLockoutModel from '../models/LoginLockout.js';

export const LOCKOUT_DURATION_MS = 4 * 60 * 60 * 1000;
export const MAX_PASSWORD_ATTEMPTS = 5;
export const TRUSTED_DEVICE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Valid pre-computed bcrypt hash used when account email doesn't exist (prevents timing enumeration)
export const DUMMY_BCRYPT_HASH = bcrypt.hashSync('CrossWorld#TimingGuard!2026', 10);

const memoryLockouts = new Map();

const useMongoLockout = () => mongoose.connection?.readyState === 1;

export const getClientIp = (req) => {
  let ip = req.ip || req.socket?.remoteAddress || '';
  if (ip.startsWith('::ffff:')) {
    ip = ip.replace('::ffff:', '');
  }
  return ip || 'unknown';
};

export const formatRemainingTime = (ms) => {
  if (ms <= 0) return 'a few moments';
  const totalMinutes = Math.ceil(ms / (60 * 1000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} and ${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
  return `${minutes} minute${minutes > 1 ? 's' : ''}`;
};

// Key lockouts by IP + email (and scope) so attackers cannot DoS-lock legitimate users from other IPs
function buildKey(scope, ip, email) {
  return `${scope}:${String(ip || 'unknown')}:${String(email || '').trim().toLowerCase()}`;
}

export async function checkLockout(scope, ip, email) {
  const key = buildKey(scope, ip, email);
  const now = Date.now();
  const mem = memoryLockouts.get(key);
  if (mem && mem.lockedUntil && mem.lockedUntil > now) {
    return { isLocked: true, remainingTime: formatRemainingTime(mem.lockedUntil - now) };
  }
  if (useMongoLockout()) {
    try {
      const doc = await LoginLockoutModel.findOne({ key }).lean();
      if (doc && doc.lockedUntil && new Date(doc.lockedUntil).getTime() > now) {
        const until = new Date(doc.lockedUntil).getTime();
        memoryLockouts.set(key, { count: doc.count, lockedUntil: until });
        return { isLocked: true, remainingTime: formatRemainingTime(until - now) };
      }
    } catch {}
  }
  return { isLocked: false };
}

export async function recordFailure(scope, ip, email, maxAttempts = MAX_PASSWORD_ATTEMPTS) {
  const key = buildKey(scope, ip, email);
  const now = Date.now();
  const prev = memoryLockouts.get(key) || { count: 0, lockedUntil: null };
  if (prev.lockedUntil && prev.lockedUntil <= now) {
    prev.count = 0;
    prev.lockedUntil = null;
  }
  const nextCount = prev.count + 1;
  const lockedUntilMs = nextCount >= maxAttempts ? now + LOCKOUT_DURATION_MS : null;
  memoryLockouts.set(key, { count: nextCount, lockedUntil: lockedUntilMs });

  if (useMongoLockout()) {
    try {
      await LoginLockoutModel.findOneAndUpdate(
        { key },
        {
          $set: {
            count: nextCount,
            lockedUntil: lockedUntilMs ? new Date(lockedUntilMs) : null,
            expiresAt: new Date(now + LOCKOUT_DURATION_MS),
          },
        },
        { upsert: true }
      );
    } catch {}
  }

  return {
    isLocked: Boolean(lockedUntilMs),
    count: nextCount,
    remaining: Math.max(0, maxAttempts - nextCount),
  };
}

export async function clearFailures(scope, ip, email) {
  const key = buildKey(scope, ip, email);
  memoryLockouts.delete(key);
  if (useMongoLockout()) {
    try {
      await LoginLockoutModel.deleteOne({ key });
    } catch {}
  }
}

export const isStrongPassword = (pwd) =>
  typeof pwd === 'string' &&
  pwd.length >= 8 &&
  /[a-z]/.test(pwd) &&
  /[A-Z]/.test(pwd) &&
  /\d/.test(pwd) &&
  /[@$!%*?&#._\-+]/.test(pwd);
