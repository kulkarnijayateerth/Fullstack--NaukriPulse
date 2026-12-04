import express from 'express';
import mongoose from 'mongoose';
import { Issue } from '../models/Issue.js';
import { optionalAuth } from '../middleware/auth.js';
import { generateIssueSolution } from '../services/issueEngine.js';

const router = express.Router();
const VALID_CATEGORIES = ['auth', 'job-post', 'application', 'profile', 'general'];

/**
 * POST /api/v1/issues
 * Guest-accessible endpoint: analyzes issue, computes step-by-step solution, and stores both.
 */
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { title, category = 'general', description } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Issue title is required.',
      });
    }

    if (!description || !String(description).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Issue description is required.',
      });
    }

    const safeCategory = VALID_CATEGORIES.includes(category) ? category : 'general';
    const solution = generateIssueSolution({
      category: safeCategory,
      title: String(title).trim(),
      description: String(description).trim(),
    });

    const issue = await Issue.create({
      user: req.user ? req.user._id : null,
      category: safeCategory,
      title: String(title).trim(),
      description: String(description).trim(),
      solution,
      status: 'resolved',
    });

    const populated = await Issue.findById(issue._id)
      .populate('user', 'name email avatar role')
      .lean();

    return res.status(201).json({
      success: true,
      ticketId: populated.ticketId,
      matchedCategory: populated.solution.matchedCategory,
      issue: populated,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/v1/issues
 * Retrieves stored issues & solutions. Supports ?mine=true and ?category=.
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { mine, category, limit } = req.query;
    const filter = {};

    if (mine === 'true') {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Sign in to view your personal issue tickets.',
        });
      }
      filter.user = req.user._id;
    }

    if (category && VALID_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    let query = Issue.find(filter)
      .populate('user', 'name email avatar role')
      .sort({ createdAt: -1 });

    const parsedLimit = Number.parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      query = query.limit(Math.min(parsedLimit, 100));
    } else {
      query = query.limit(50);
    }

    const issues = await query.lean();

    return res.status(200).json({
      success: true,
      count: issues.length,
      issues,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/v1/issues/:id
 * Fetch a single issue ticket by MongoDB ObjectId or ticketId (e.g., NP-XXXXXX).
 */
router.get('/:id', async (req, res, next) => {
  try {
    const identifier = req.params.id;
    const query = mongoose.Types.ObjectId.isValid(identifier)
      ? { _id: identifier }
      : { ticketId: identifier.toUpperCase() };

    const issue = await Issue.findOne(query)
      .populate('user', 'name email avatar role')
      .lean();

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue ticket not found.',
      });
    }

    return res.status(200).json({
      success: true,
      issue,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
