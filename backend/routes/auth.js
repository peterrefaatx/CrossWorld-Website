import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { body, validationResult } from 'express-validator';
import { database } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendLoginVerificationEmail } from '../utils/emailNotifier.js';

const router = express.Router();

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }
  next();
};

// In-memory active 2FA pending challenges
// Key: tempToken, Value: { userId, userEmail, code, attemptsLeft, expiresAt, resendAvailableAt, deviceId, deviceName, ip, userAgent, codesSent }
const pending2FAChallenges = new Map();

// ═══════════════════════════════════════════════════════════════════
// 4-HOUR SECURITY RATE LIMITERS (5 Wrong Passwords / 5 Codes Sent)
// ═══════════════════════════════════════════════════════════════════
const LOCKOUT_DURATION_MS = 4 * 60 * 60 * 1000; // 4 hours
const MAX_PASSWORD_ATTEMPTS = 5;
const MAX_CODE_SEND_COUNT = 5;

// Key: identifier (ip or email), Value: { count: number, lockedUntil: number | null, updatedAt: number }
const passwordFailures = new Map();
const codeSendCounter = new Map();
const verifyFailures = new Map();

// Helper to format human-readable remaining time
const formatRemainingTime = (ms) => {
  if (ms <= 0) return 'a few moments';
  const totalMinutes = Math.ceil(ms / (60 * 1000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} and ${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
  if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  return `${minutes} minute${minutes > 1 ? 's' : ''}`;
};

// Check if password login is currently locked out
const checkPasswordLockout = (ip, email) => {
  const now = Date.now();
  for (const key of [ip, email].filter(Boolean)) {
    const record = passwordFailures.get(key);
    if (record && record.lockedUntil && record.lockedUntil > now) {
      return { isLocked: true, remainingTime: formatRemainingTime(record.lockedUntil - now) };
    }
  }
  return { isLocked: false };
};

// Record a failed password attempt
const recordFailedPassword = (ip, email) => {
  const now = Date.now();
  let maxCount = 0;
  let isLocked = false;

  for (const key of [ip, email].filter(Boolean)) {
    const record = passwordFailures.get(key) || { count: 0, lockedUntil: null, updatedAt: now };
    if (record.lockedUntil && record.lockedUntil <= now) {
      record.count = 0;
      record.lockedUntil = null;
    }
    record.count += 1;
    record.updatedAt = now;
    if (record.count >= MAX_PASSWORD_ATTEMPTS) {
      record.lockedUntil = now + LOCKOUT_DURATION_MS;
      isLocked = true;
    }
    passwordFailures.set(key, record);
    if (record.count > maxCount) maxCount = record.count;
  }

  const attemptsLeft = Math.max(0, MAX_PASSWORD_ATTEMPTS - maxCount);
  return { isLocked, attemptsLeft };
};

// Clear failed password count on successful password entry
const clearPasswordFailures = (ip, email) => {
  if (ip) passwordFailures.delete(ip);
  if (email) passwordFailures.delete(email);
};

// Check if verification code sending is currently locked out (max 5 codes in 4h)
const checkCodeSendLockout = (ip, email) => {
  const now = Date.now();
  for (const key of [ip, email].filter(Boolean)) {
    const record = codeSendCounter.get(key);
    if (record && record.lockedUntil && record.lockedUntil > now) {
      return { isLocked: true, remainingTime: formatRemainingTime(record.lockedUntil - now) };
    }
  }
  return { isLocked: false };
};

// Record code sent
const recordCodeSent = (ip, email) => {
  const now = Date.now();
  let maxCount = 0;
  let isLocked = false;

  for (const key of [ip, email].filter(Boolean)) {
    const record = codeSendCounter.get(key) || { count: 0, lockedUntil: null, updatedAt: now };
    if (record.lockedUntil && record.lockedUntil <= now) {
      record.count = 0;
      record.lockedUntil = null;
    }
    record.count += 1;
    record.updatedAt = now;
    if (record.count >= MAX_CODE_SEND_COUNT) {
      record.lockedUntil = now + LOCKOUT_DURATION_MS;
      isLocked = true;
    }
    codeSendCounter.set(key, record);
    if (record.count > maxCount) maxCount = record.count;
  }

  const codesRemaining = Math.max(0, MAX_CODE_SEND_COUNT - maxCount);
  return { isLocked, codesSent: maxCount, codesRemaining };
};

// Clear code send counter on successful 2FA verification
const clearCodeSendCounter = (ip, email) => {
  if (ip) codeSendCounter.delete(ip);
  if (email) codeSendCounter.delete(email);
};

// Check if 2FA verification is locked out (max 5 incorrect code attempts)
const checkVerifyLockout = (ip, email) => {
  const now = Date.now();
  for (const key of [ip, email].filter(Boolean)) {
    const record = verifyFailures.get(key);
    if (record && record.lockedUntil && record.lockedUntil > now) {
      return { isLocked: true, remainingTime: formatRemainingTime(record.lockedUntil - now) };
    }
  }
  return { isLocked: false };
};

// Lock 2FA verification for 4 hours
const lockVerify = (ip, email) => {
  const now = Date.now();
  for (const key of [ip, email].filter(Boolean)) {
    verifyFailures.set(key, { count: 5, lockedUntil: now + LOCKOUT_DURATION_MS, updatedAt: now });
  }
};

const clearVerifyLockout = (ip, email) => {
  if (ip) verifyFailures.delete(ip);
  if (email) verifyFailures.delete(email);
};

// Cleanup stale challenges & rate limiters periodically
setInterval(() => {
  const now = Date.now();
  for (const [token, challenge] of pending2FAChallenges.entries()) {
    if (challenge.expiresAt < now) {
      pending2FAChallenges.delete(token);
    }
  }
  for (const [key, record] of passwordFailures.entries()) {
    if (record.lockedUntil && record.lockedUntil <= now && (now - record.updatedAt > LOCKOUT_DURATION_MS)) {
      passwordFailures.delete(key);
    }
  }
  for (const [key, record] of codeSendCounter.entries()) {
    if (record.lockedUntil && record.lockedUntil <= now && (now - record.updatedAt > LOCKOUT_DURATION_MS)) {
      codeSendCounter.delete(key);
    }
  }
  for (const [key, record] of verifyFailures.entries()) {
    if (record.lockedUntil && record.lockedUntil <= now && (now - record.updatedAt > LOCKOUT_DURATION_MS)) {
      verifyFailures.delete(key);
    }
  }
}, 5 * 60 * 1000);

// Helper to test if a device is in the user's trusted devices list
const isDeviceTrusted = (user, deviceId) => {
  if (!deviceId || !user?.trusted_devices || !Array.isArray(user.trusted_devices)) {
    return false;
  }
  return user.trusted_devices.some((d) => d.device_id === deviceId);
};

// Register (disabled for security: accounts must be created by existing admins)
router.post('/register', (req, res) => {
  return res.status(403).json({ message: 'Public registration is disabled. Only authorized administrators can create accounts.' });
});

// Helper to extract clean IP address safely using Express trust proxy sanitization
const getClientIp = (req) => {
  let ip = req.ip || req.socket?.remoteAddress || '';
  if (ip.startsWith('::ffff:')) {
    ip = ip.replace('::ffff:', '');
  }
  if (ip === '::1' || ip === '127.0.0.1') {
    return '127.0.0.1 (Localhost / Testing)';
  }
  return ip || 'Unknown IP';
};

// Login (Password + Trusted Device Check -> 2FA if untrusted)
router.post('/login',
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    validate
  ],
  async (req, res) => {
  try {
    const { email, password, deviceId, deviceName } = req.body;
    const ip = getClientIp(req);
    const normalizedEmail = (email || '').trim().toLowerCase();

    // 1. Check if IP or email is currently locked out for wrong passwords (4 hours)
    const passwordLock = checkPasswordLockout(ip, normalizedEmail);
    if (passwordLock.isLocked) {
      return res.status(429).json({
        message: `Too many incorrect password attempts. Sign-in is locked for 4 hours. Please try again in ${passwordLock.remainingTime}.`,
      });
    }

    const user = await database.users.findByEmail(email);
    if (!user) {
      const result = recordFailedPassword(ip, normalizedEmail);
      if (result.isLocked) {
        return res.status(429).json({
          message: 'Too many incorrect password attempts (5/5). Sign-in is locked for 4 hours. Please try again in 4 hours.',
        });
      }
      return res.status(401).json({
        message: `Invalid credentials. ${result.attemptsLeft} attempt${result.attemptsLeft === 1 ? '' : 's'} remaining before a 4-hour lockout.`,
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      const result = recordFailedPassword(ip, normalizedEmail);
      if (result.isLocked) {
        return res.status(429).json({
          message: 'Too many incorrect password attempts (5/5). Sign-in is locked for 4 hours. Please try again in 4 hours.',
        });
      }
      return res.status(401).json({
        message: `Invalid credentials. ${result.attemptsLeft} attempt${result.attemptsLeft === 1 ? '' : 's'} remaining before a 4-hour lockout.`,
      });
    }

    // Password verified! Clear failed password count
    clearPasswordFailures(ip, normalizedEmail);

    const userAgent = req.headers['user-agent'] || 'Unknown Browser';

    // ── Staff accounts sign in immediately with hashed password + JWT (no Email 2FA required) ──
    if (user.role === 'staff') {
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '90d' }
      );

      return res.json({
        status: 'success',
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
      });
    }

    // ── Admins & Editors: Check if this device is already trusted ──
    if (isDeviceTrusted(user, deviceId)) {
      // Update last_used timestamp for this device asynchronously
      try {
        const updatedDevices = user.trusted_devices.map((d) =>
          d.device_id === deviceId ? { ...d, last_used: new Date(), ip } : d
        );
        await database.users.update(user.id, { trusted_devices: updatedDevices });
      } catch (err) {
        console.warn('⚠️ Could not update device last_used timestamp:', err.message);
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '90d' }
      );

      return res.json({
        status: 'success',
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        },
      });
    }

    // ── Device is NOT trusted: Require 2-Step Email Verification ──
    // Check 4-hour lockout for verification codes sent (max 5 codes)
    const codeLock = checkCodeSendLockout(ip, normalizedEmail);
    if (codeLock.isLocked) {
      return res.status(429).json({
        message: `Maximum verification codes (5) reached. Code sending is locked for 4 hours. Please try again in ${codeLock.remainingTime}.`,
      });
    }

    // Record code sent
    const codeSendResult = recordCodeSent(ip, normalizedEmail);

    const code = crypto.randomInt(100000, 1000000).toString();
    const tempToken = uuidv4();
    const now = Date.now();

    pending2FAChallenges.set(tempToken, {
      userId: user.id,
      userEmail: user.email,
      userRole: user.role,
      userFullName: user.full_name,
      code,
      attemptsLeft: 5,
      expiresAt: now + 10 * 60 * 1000, // 10 minutes expiry
      resendAvailableAt: now + 60 * 1000, // 60s cooldown
      deviceId: deviceId || uuidv4(),
      deviceName: deviceName || 'Web Browser',
      ip,
      userAgent,
      codesSent: codeSendResult.codesSent,
    });

    // Send code to info@crossworldspain.com
    sendLoginVerificationEmail({
      code,
      recipientEmail: 'info@crossworldspain.com',
      ip,
      userAgent,
      deviceName: deviceName || 'Web Browser',
    }).catch((err) => {
      console.error('❌ Failed to dispatch 2FA email:', err.message);
    });

    return res.json({
      status: '2fa_required',
      tempToken,
      emailHint: 'in•••@crossworldspain.com',
      message: '2-Step Verification required for this device. A 6-digit code has been sent to your registered administrator email.',
      codesRemaining: codeSendResult.codesRemaining,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify 2-Step Verification OTP Code
router.post('/verify-2fa',
  [
    body('tempToken').notEmpty().withMessage('Session token is required'),
    body('code').isLength({ min: 6, max: 6 }).isNumeric().withMessage('Valid 6-digit code is required'),
    validate
  ],
  async (req, res) => {
  try {
    const { tempToken, code, deviceId, deviceName, trustDevice = true } = req.body;
    const challenge = pending2FAChallenges.get(tempToken);

    if (!challenge) {
      return res.status(400).json({
        message: 'Verification session expired or invalid. Please enter your credentials again.',
      });
    }

    const ip = getClientIp(req);
    const normalizedEmail = (challenge.userEmail || '').trim().toLowerCase();

    // Check if 2FA verification is locked out for 4 hours
    const verifyLock = checkVerifyLockout(ip, normalizedEmail);
    if (verifyLock.isLocked) {
      return res.status(429).json({
        message: `Too many failed verification attempts. 2-Step Verification is locked for 4 hours. Please try again in ${verifyLock.remainingTime}.`,
      });
    }

    // Check expiry
    if (Date.now() > challenge.expiresAt) {
      pending2FAChallenges.delete(tempToken);
      return res.status(400).json({
        message: 'Verification code has expired (10 min limit). Please sign in again.',
      });
    }

    // Check brute-force attempts
    if (challenge.attemptsLeft <= 0) {
      pending2FAChallenges.delete(tempToken);
      lockVerify(ip, normalizedEmail);
      return res.status(429).json({
        message: 'Too many incorrect attempts (5/5). 2-Step Verification is locked for 4 hours. Please try again in 4 hours.',
      });
    }

    // Verify code match
    if (challenge.code !== code.toString().trim()) {
      challenge.attemptsLeft -= 1;
      if (challenge.attemptsLeft <= 0) {
        pending2FAChallenges.delete(tempToken);
        lockVerify(ip, normalizedEmail);
        return res.status(429).json({
          message: 'Too many incorrect attempts (5/5). 2-Step Verification is locked for 4 hours. Please try again in 4 hours.',
        });
      }
      return res.status(400).json({
        message: `Invalid code. ${challenge.attemptsLeft} attempt${challenge.attemptsLeft === 1 ? '' : 's'} remaining.`,
      });
    }

    // Code matches! Clear challenges and limiters
    pending2FAChallenges.delete(tempToken);
    clearCodeSendCounter(ip, normalizedEmail);
    clearVerifyLockout(ip, normalizedEmail);

    const user = await database.users.findById(challenge.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Save device to trusted_devices if user requested
    const targetDeviceId = deviceId || challenge.deviceId;
    if (trustDevice && targetDeviceId) {
      try {
        const existingDevices = user.trusted_devices || [];
        const filtered = existingDevices.filter((d) => d.device_id !== targetDeviceId);
        filtered.push({
          device_id: targetDeviceId,
          device_name: deviceName || challenge.deviceName || 'Web Browser',
          ip: challenge.ip,
          user_agent: challenge.userAgent,
          trusted_at: new Date(),
          last_used: new Date(),
        });
        await database.users.update(user.id, { trusted_devices: filtered });
      } catch (err) {
        console.warn('⚠️ Could not persist trusted device:', err.message);
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '90d' }
    );

    res.json({
      status: 'success',
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Resend 2-Step Verification Code with Cooldown Rate Limiting (max 5 codes / 4h lockout)
router.post('/resend-2fa',
  [
    body('tempToken').notEmpty().withMessage('Session token is required'),
    validate
  ],
  async (req, res) => {
  try {
    const { tempToken } = req.body;
    const challenge = pending2FAChallenges.get(tempToken);

    if (!challenge) {
      return res.status(400).json({
        message: 'Verification session expired. Please enter your credentials again.',
      });
    }

    const ip = getClientIp(req);
    const normalizedEmail = (challenge.userEmail || '').trim().toLowerCase();

    // Check 4-hour lockout for verification codes sent:
    const codeLock = checkCodeSendLockout(ip, normalizedEmail);
    if (codeLock.isLocked) {
      return res.status(429).json({
        message: `Maximum verification codes (5) reached. Code requests are locked for 4 hours. Please try again in ${codeLock.remainingTime}.`,
      });
    }

    const now = Date.now();
    if (challenge.resendAvailableAt && now < challenge.resendAvailableAt) {
      const secondsLeft = Math.ceil((challenge.resendAvailableAt - now) / 1000);
      return res.status(429).json({
        message: `Please wait ${secondsLeft} seconds before requesting another code.`,
      });
    }

    // Record code sent:
    const codeSendResult = recordCodeSent(ip, normalizedEmail);
    if (codeSendResult.isLocked) {
      return res.status(429).json({
        message: 'Maximum verification codes (5/5) reached. Code requests are locked for 4 hours. Please try again in 4 hours.',
      });
    }

    // Generate fresh cryptographically secure 6-digit code
    const newCode = crypto.randomInt(100000, 1000000).toString();
    challenge.code = newCode;
    challenge.attemptsLeft = 5;
    challenge.expiresAt = now + 10 * 60 * 1000;
    challenge.resendAvailableAt = now + 60 * 1000;
    challenge.codesSent = codeSendResult.codesSent;

    await sendLoginVerificationEmail({
      code: newCode,
      recipientEmail: 'info@crossworldspain.com',
      ip: challenge.ip,
      userAgent: challenge.userAgent,
      deviceName: challenge.deviceName,
    });

    res.json({
      status: 'success',
      message: `A new 6-digit verification code has been sent to your registered administrator email (${codeSendResult.codesRemaining} resend${codeSendResult.codesRemaining === 1 ? '' : 's'} remaining).`,
      codesRemaining: codeSendResult.codesRemaining,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await database.users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all users (admin only)
router.get('/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const users = await database.users.findAll();
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create user (admin only)
router.post('/users', authenticateToken,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain: uppercase, lowercase, number, and special character'),
    body('full_name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be 2-100 characters'),
    body('role')
      .optional()
      .isIn(['admin', 'editor', 'staff'])
      .withMessage('Role must be admin, editor, or staff'),
    validate
  ],
  async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { email, password, full_name, role } = req.body;

    const existingUser = await database.users.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await database.users.create({
      email,
      password: hashedPassword,
      full_name,
      role: role || 'editor'
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Change password for logged in user (admins or editors)
router.put('/change-password', authenticateToken, async (req, res) => {
  try {

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long' });
    }

    const user = await database.users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = await database.users.update(req.user.id, { password: hashedPassword });

    if (!updatedUser) {
      return res.status(404).json({ message: 'Failed to update password' });
    }

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (admin only)
router.put('/users/:id',
  authenticateToken,
  [
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('full_name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'),
    body('role').optional().isIn(['admin', 'editor', 'staff']).withMessage('Role must be admin, editor, or staff'),
    validate,
  ],
  async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    const { email, password, full_name, role } = req.body;

    const updateData = { email, full_name, role };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await database.users.update(id, updateData);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user (admin only)
router.delete('/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { id } = req.params;
    
    // Prevent deleting yourself
    if (id.toString() === req.user.id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const success = await database.users.delete(id);
    if (!success) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
