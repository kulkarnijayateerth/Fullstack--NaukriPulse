import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'naukripulse_dev_jwt_secret_change_in_production_2026';
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  if (!token || token === 'null' || token === 'undefined') {
    return null;
  }
  return token;
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
}

/**
 * Requires a valid Bearer JWT and attaches the MongoDB user document to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists. Please sign in again.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === 'TokenExpiredError'
          ? 'Session expired. Please sign in again.'
          : 'Invalid authentication token.',
    });
  }
}

/**
 * Attaches req.user if a valid Bearer JWT is sent; continues cleanly for guests.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub);
    if (user) {
      req.user = user;
    }
  } catch {
    // Guest access remains uninterrupted even if a stale token is present.
  }
  return next();
}

/**
 * Restricts route access to specific user roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires role: ${allowedRoles.join(' or ')}.`,
      });
    }
    return next();
  };
}
