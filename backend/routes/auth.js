import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { body, validationResult } from 'express-validator';
import { database } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';
import PendingTwoFactorModel from '../models/PendingTwoFactor.js';
import { sendLoginVerificationEmail } from '../utils/emailNotifier.js';
import {
  DUMMY_BCRYPT_HASH,
  TRUSTED_DEVICE_MAX_AGE_MS,
  getClientIp,
  checkLockout,
  recordFailure,
  clearFailures,
  isStrongPassword,
  formatRemainingTime,
} from '../utils/loginSecurity.js';

const router = express.Router();
const isProd = () => process.env.NODE_ENV === 'production';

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

// Persistent (MongoDB TTL) + local-dev fallback store for active 2FA challenges & resend quotas
const memory2FAChallenges = new Map();
const MAX_CODE_SEND_COUNT = 5;
const CODE_SEND_SCOPE = 'admin_2fa_send';
const useMongo2FA = () => mongoose.connection?.readyState === 1;

const normalizeChallenge = (doc) => {
  if (!doc) return null;
  return {
    ...doc,
    expiresAt: new Date(doc.expiresAt).getTime(),
    resendAvailableAt: new Date(doc.resendAvailableAt).getTime(),
  };
};

const savePendingChallenge = async (tempToken, challenge) => {
  const normalized = { ...challenge, tempToken };
  if (useMongo2FA()) {
    await PendingTwoFactorModel.findOneAndUpdate(
      { tempToken },
      {
        $set: {
          ...normalized,
          expiresAt: new Date(normalized.expiresAt),
          resendAvailableAt: new Date(normalized.resendAvailableAt),
        },
      },
      { upsert: true, new: true }
    );
    return;
  }
  memory2FAChallenges.set(tempToken, normalized);
};

const getPendingChallenge = async (tempToken) => {
  if (!tempToken) return null;
  if (useMongo2FA()) {
    const doc = await PendingTwoFactorModel.findOne({ tempToken }).lean();
    return normalizeChallenge(doc);
  }
  return memory2FAChallenges.get(tempToken) || null;
};

const deletePendingChallenge = async (tempToken) => {
  if (!tempToken) return;
  memory2FAChallenges.delete(tempToken);
  if (useMongo2FA()) {
    await PendingTwoFactorModel.deleteOne({ tempToken }).catch(() => {});
  }
};

const checkCodeSendLockout = (ip, email) => checkLockout(CODE_SEND_SCOPE, ip, email);

const recordCodeSent = async (ip, email) => {
  const res = await recordFailure(CODE_SEND_SCOPE, ip, email, MAX_CODE_SEND_COUNT);
  return {
    isLocked: res.isLocked,
    codesSent: res.count,
    codesRemaining: res.remaining,
  };
};

const clearCodeSendCounter = (ip, email) => clearFailures(CODE_SEND_SCOPE, ip, email);

setInterval(() => {
  const now = Date.now();
  for (const [token, challenge] of memory2FAChallenges.entries()) {
    if (challenge.expiresAt < now) {
      memory2FAChallenges.delete(token);
    }
  }
}, 5 * 60 * 1000).unref?.();

// Trusted device check enforcing 30-day maximum lifetime
const isDeviceTrusted = (user, deviceId) => {
  if (!deviceId || !user?.trusted_devices || !Array.isArray(user.trusted_devices)) {
    return false;
  }
  const now = Date.now();
  return user.trusted_devices.some((d) => {
    if (d.device_id !== deviceId) return false;
    const refTime = new Date(d.last_used || d.trusted_at || 0).getTime();
    return refTime > 0 && now - refTime <= TRUSTED_DEVICE_MAX_AGE_MS;
  });
};

// Register (disabled for security: accounts must be created by existing admins)
router.post('/register', (req, res) => {
  return res.status(403).json({ message: 'Public registration is disabled. Only authorized administrators can create accounts.' });
});

// Login (Password + Timing Guard + Trusted Device Check -> 2FA if untrusted)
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

    const passwordLock = await checkLockout('admin_pwd', ip, normalizedEmail);
    if (passwordLock.isLocked) {
      return res.status(429).json({
        message: `Too many incorrect password attempts. Sign-in is locked for 4 hours. Please try again in ${passwordLock.remainingTime}.`,
      });
    }

    const user = await database.users.findByEmail(email);
    const hashToCompare = user?.password || DUMMY_BCRYPT_HASH;
    const isValidPassword = await bcrypt.compare(password, hashToCompare);

    if (!user || !isValidPassword) {
      const result = await recordFailure('admin_pwd', ip, normalizedEmail);
      if (result.isLocked) {
        return res.status(429).json({
          message: 'Too many incorrect password attempts. Sign-in is locked for 4 hours.',
        });
      }
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    await clearFailures('admin_pwd', ip, normalizedEmail);

    const userAgent = req.headers['user-agent'] || 'Unknown Browser';
    const tokenVersion = Number(user.token_version || 0);

    // Staff accounts sign in with hashed password + JWT (no Email 2FA)
    if (user.role === 'staff') {
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, tokenVersion },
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

    // Admins & Editors: Check if device is trusted & not expired
    if (isDeviceTrusted(user, deviceId)) {
      try {
        const updatedDevices = user.trusted_devices.map((d) =>
          d.device_id === deviceId ? { ...d, last_used: new Date(), ip } : d
        );
        await database.users.update(user.id, { trusted_devices: updatedDevices });
      } catch (err) {
        console.warn('⚠️ Could not update device last_used timestamp:', err.message);
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, tokenVersion },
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
    const codeLock = await checkCodeSendLockout(ip, normalizedEmail);
    if (codeLock.isLocked) {
      return res.status(429).json({
        message: `Maximum verification codes (5) reached. Code sending is locked for 4 hours. Please try again in ${codeLock.remainingTime}.`,
      });
    }

    // Record code sent
    const codeSendResult = await recordCodeSent(ip, normalizedEmail);

    const code = crypto.randomInt(100000, 1000000).toString();
    const tempToken = uuidv4();
    const now = Date.now();

    await savePendingChallenge(tempToken, {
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
    res.status(500).json({ message: isProd() ? 'Login failed' : error.message });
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
    const challenge = await getPendingChallenge(tempToken);

    if (!challenge) {
      return res.status(400).json({
        message: 'Verification session expired or invalid. Please enter your credentials again.',
      });
    }

    const ip = getClientIp(req);
    const normalizedEmail = (challenge.userEmail || '').trim().toLowerCase();

    const verifyLock = await checkLockout('admin_otp', ip, normalizedEmail);
    if (verifyLock.isLocked) {
      return res.status(429).json({
        message: `Too many failed verification attempts. 2-Step Verification is locked for 4 hours. Please try again in ${verifyLock.remainingTime}.`,
      });
    }

    if (Date.now() > challenge.expiresAt) {
      await deletePendingChallenge(tempToken);
      return res.status(400).json({
        message: 'Verification code has expired (10 min limit). Please sign in again.',
      });
    }

    if (challenge.attemptsLeft <= 0) {
      await deletePendingChallenge(tempToken);
      await recordFailure('admin_otp', ip, normalizedEmail, 1);
      return res.status(429).json({
        message: 'Too many incorrect attempts. 2-Step Verification is locked for 4 hours.',
      });
    }

    if (challenge.code !== code.toString().trim()) {
      challenge.attemptsLeft -= 1;
      await savePendingChallenge(tempToken, challenge);
      await recordFailure('admin_otp', ip, normalizedEmail);
      if (challenge.attemptsLeft <= 0) {
        await deletePendingChallenge(tempToken);
        return res.status(429).json({
          message: 'Too many incorrect attempts. 2-Step Verification is locked for 4 hours.',
        });
      }
      return res.status(400).json({
        message: 'Invalid verification code.',
      });
    }

    await deletePendingChallenge(tempToken);
    await clearCodeSendCounter(ip, normalizedEmail);
    await clearFailures('admin_otp', ip, normalizedEmail);

    const user = await database.users.findById(challenge.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const targetDeviceId = deviceId || challenge.deviceId;
    if (trustDevice && targetDeviceId) {
      try {
        const nowTs = Date.now();
        const existingDevices = (user.trusted_devices || []).filter((d) => {
          if (d.device_id === targetDeviceId) return false;
          const refTime = new Date(d.last_used || d.trusted_at || 0).getTime();
          return refTime > 0 && nowTs - refTime <= TRUSTED_DEVICE_MAX_AGE_MS;
        });
        existingDevices.push({
          device_id: targetDeviceId,
          device_name: deviceName || challenge.deviceName || 'Web Browser',
          ip: challenge.ip,
          user_agent: challenge.userAgent,
          trusted_at: new Date(),
          last_used: new Date(),
        });
        await database.users.update(user.id, { trusted_devices: existingDevices });
      } catch (err) {
        console.warn('⚠️ Could not persist trusted device:', err.message);
      }
    }

    const tokenVersion = Number(user.token_version || 0);
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, tokenVersion },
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
    console.error('[Auth] /verify-2fa error:', error?.message);
    res.status(500).json({ message: isProd() ? 'Verification failed' : error.message });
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
    const challenge = await getPendingChallenge(tempToken);

    if (!challenge) {
      return res.status(400).json({
        message: 'Verification session expired. Please enter your credentials again.',
      });
    }

    const ip = getClientIp(req);
    const normalizedEmail = (challenge.userEmail || '').trim().toLowerCase();

    // Check 4-hour lockout for verification codes sent:
    const codeLock = await checkCodeSendLockout(ip, normalizedEmail);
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
    const codeSendResult = await recordCodeSent(ip, normalizedEmail);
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
    await savePendingChallenge(tempToken, challenge);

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
    res.status(500).json({ message: isProd() ? 'Failed to resend code' : error.message });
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
    res.status(500).json({ message: isProd() ? 'Failed to load user' : error.message });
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
    res.status(500).json({ message: isProd() ? 'Failed to load users' : error.message });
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
    res.status(500).json({ message: isProd() ? 'Failed to create user' : error.message });
  }
});

// Trusted device inspection & revocation endpoints
router.get('/trusted-devices', authenticateToken, async (req, res) => {
  try {
    const user = await database.users.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const now = Date.now();
    const active = (user.trusted_devices || []).filter((d) => {
      const refTime = new Date(d.last_used || d.trusted_at || 0).getTime();
      return refTime > 0 && now - refTime <= TRUSTED_DEVICE_MAX_AGE_MS;
    });
    res.json(active);
  } catch {
    res.status(500).json({ message: 'Failed to load trusted devices' });
  }
});

router.delete('/trusted-devices/:deviceId', authenticateToken, async (req, res) => {
  try {
    const user = await database.users.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const next = (user.trusted_devices || []).filter((d) => d.device_id !== req.params.deviceId);
    await database.users.update(req.user.id, { trusted_devices: next });
    res.json({ success: true, trusted_devices: next });
  } catch {
    res.status(500).json({ message: 'Failed to revoke trusted device' });
  }
});

// Change password for logged in user (enforces complexity & revokes all old JWT sessions)
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters and include uppercase, lowercase, number, and special character.',
      });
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
    const updatedUser = await database.users.update(req.user.id, {
      password: hashedPassword,
      token_version: Number(user.token_version || 0) + 1,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: 'Failed to update password' });
    }

    res.json({ success: true, message: 'Password changed successfully. Please sign in again on other devices.' });
  } catch (error) {
    console.error('[Auth] /change-password error:', error?.message);
    res.status(500).json({ message: 'Failed to update password' });
  }
});

// Update user (admin only; validates password strength if provided & bumps token_version)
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
    const existingUser = await database.users.findById(id);
    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updateData = {};
    if (email !== undefined) updateData.email = email;
    if (full_name !== undefined) updateData.full_name = full_name;
    let shouldBumpVersion = false;
    if (role !== undefined && role !== existingUser.role) {
      updateData.role = role;
      shouldBumpVersion = true;
    }
    if (password) {
      if (!isStrongPassword(password)) {
        return res.status(400).json({
          message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.',
        });
      }
      updateData.password = await bcrypt.hash(password, 10);
      shouldBumpVersion = true;
    }
    if (shouldBumpVersion) {
      updateData.token_version = Number(existingUser.token_version || 0) + 1;
    }

    const user = await database.users.update(id, updateData);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('[Auth] PUT /users/:id error:', error?.message);
    res.status(500).json({ message: 'Failed to update user' });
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
    res.status(500).json({ message: isProd() ? 'Failed to delete user' : error.message });
  }
});

export default router;
