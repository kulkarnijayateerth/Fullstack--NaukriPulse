import express from 'express';
import { User } from '../models/User.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

const router = express.Router();
const VALID_ROLES = ['job_seeker', 'employer'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/v1/auth/register
 * Registers a new user with email and password and returns { token, user }.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, headline } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.',
      });
    }

    const normalizedEmail = String(email || '').toLowerCase().trim();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required.',
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (role && !VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected. Must be job_seeker or employer.',
      });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in.',
      });
    }

    const trimmedName = String(name).trim();
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
      role: role || 'job_seeker',
      headline: headline ? String(headline).trim() : undefined,
      avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(trimmedName)}`,
    });

    const token = signAuthToken(user);

    return res.status(201).json({
      success: true,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/v1/auth/login
 * Authenticates an existing user via email and password and returns { token, user }.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password, role } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (role && !VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected. Must be job_seeker or employer.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (role && VALID_ROLES.includes(role) && user.role !== role) {
      user.role = role;
      await user.save();
    }

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/v1/auth/me
 * Fetch currently authenticated user's profile.
 */
router.get('/me', requireAuth, async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

/**
 * PATCH /api/v1/auth/me
 * Update name, headline, and role for the authenticated user.
 */
router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, headline, role } = req.body || {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: 'Name cannot be empty.',
        });
      }
      req.user.name = trimmedName;
    }

    if (headline !== undefined) {
      req.user.headline = String(headline).trim();
    }

    if (role !== undefined) {
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Role must be either job_seeker or employer.',
        });
      }
      req.user.role = role;
    }

    await req.user.save();
    const token = signAuthToken(req.user);

    return res.status(200).json({
      success: true,
      token,
      user: req.user,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
