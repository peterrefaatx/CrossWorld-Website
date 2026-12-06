import jwt from 'jsonwebtoken';
import { database } from '../db/database.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, async (err, decoded) => {
    if (err || !decoded?.id) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }

    try {
      const dbUser = await database.users.findById(decoded.id);
      if (!dbUser) {
        return res.status(401).json({ message: 'Account not found or access revoked' });
      }
      const tokenVer = typeof decoded.tokenVersion === 'number' ? decoded.tokenVersion : 0;
      const dbVer = typeof dbUser.token_version === 'number' ? dbUser.token_version : 0;
      if (tokenVer !== dbVer) {
        return res.status(401).json({ message: 'Session revoked or expired. Please sign in again.' });
      }

      req.user = {
        ...decoded,
        id: String(dbUser.id),
        email: dbUser.email,
        role: dbUser.role,
        full_name: dbUser.full_name,
        tokenVersion: dbVer,
      };
      next();
    } catch {
      return res.status(500).json({ message: 'Authentication verification failed' });
    }
  });
};

export const optionalAuthenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return next();

  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, async (err, decoded) => {
    if (!err && decoded?.id) {
      try {
        const dbUser = await database.users.findById(decoded.id);
        const tokenVer = typeof decoded.tokenVersion === 'number' ? decoded.tokenVersion : 0;
        const dbVer = dbUser && typeof dbUser.token_version === 'number' ? dbUser.token_version : 0;
        if (dbUser && tokenVer === dbVer) {
          req.user = {
            ...decoded,
            id: String(dbUser.id),
            email: dbUser.email,
            role: dbUser.role,
            full_name: dbUser.full_name,
            tokenVersion: dbVer,
          };
        }
      } catch {}
    }
    next();
  });
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role) {
    return res.status(403).json({ message: `Access denied: ${role} privileges required` });
  }
  next();
};

export const requireAnyRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied: insufficient privileges' });
  }
  next();
};

export const requireAdmin = requireRole('admin');
export const requireAdminOrEditor = requireAnyRole('admin', 'editor');
