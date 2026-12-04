import express from 'express';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/v1/jobs?q=&location=
 * Lists and filters job openings stored in MongoDB.
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { q = '', location = '', limit } = req.query;
    const filter = {};

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { description: regex },
        { skills: regex },
      ];
    }

    const trimmedLocation = String(location).trim();
    if (trimmedLocation && trimmedLocation.toLowerCase() !== 'all') {
      filter.location = new RegExp(escapeRegex(trimmedLocation), 'i');
    }

    let query = Job.find(filter)
      .populate('postedBy', 'name email avatar role')
      .sort({ createdAt: -1 });

    const parsedLimit = Number.parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      query = query.limit(Math.min(parsedLimit, 100));
    }

    const jobs = await query.lean();

    let appliedJobIds = [];
    if (req.user) {
      const userApps = await Application.find({ applicant: req.user._id })
        .select('job')
        .lean();
      appliedJobIds = userApps.map((app) => app.job.toString());
    }

    const appliedSet = new Set(appliedJobIds);
    const enrichedJobs = jobs.map((job) => ({
      ...job,
      hasApplied: appliedSet.has(job._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      count: enrichedJobs.length,
      appliedJobIds,
      jobs: enrichedJobs,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/v1/jobs
 * Creates a new job listing (Employer only).
 */
router.post('/', requireAuth, requireRole('employer'), async (req, res, next) => {
  try {
    const {
      title,
      company,
      location,
      salaryRange,
      description,
      skills,
      experience,
      employmentType,
    } = req.body || {};

    if (!title || !company || !location || !salaryRange || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, salaryRange (₹ LPA), and description are required.',
      });
    }

    const parsedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
        ? skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    const job = await Job.create({
      title: String(title).trim(),
      company: String(company).trim(),
      location: String(location).trim(),
      salaryRange: String(salaryRange).trim(),
      description: String(description).trim(),
      skills: parsedSkills,
      experience: experience ? String(experience).trim() : '1-4 Yrs',
      employmentType: employmentType || 'Full-time',
      postedBy: req.user._id,
    });

    const populatedJob = await Job.findById(job._id)
      .populate('postedBy', 'name email avatar role')
      .lean();

    return res.status(201).json({
      success: true,
      job: populatedJob,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/v1/jobs/:id/apply
 * Applies to a job listing (Job Seeker only). Prevents duplicate applications (409 Conflict).
 */
router.post('/:id/apply', requireAuth, requireRole('job_seeker'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    const existingApplication = await Application.findOne({
      job: job._id,
      applicant: req.user._id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }

    const coverNote = req.body?.coverNote ? String(req.body.coverNote).trim() : '';

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      coverNote,
      status: 'submitted',
    });

    const populatedApp = await Application.findById(application._id)
      .populate('job', 'title company location salaryRange employmentType')
      .lean();

    return res.status(201).json({
      success: true,
      application: populatedApp,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied to this job.',
      });
    }
    return next(error);
  }
});

/**
 * DELETE /api/v1/jobs/:id
 * Deletes a job listing posted by the authenticated employer (and its applications).
 */
router.delete('/:id', requireAuth, requireRole('employer'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete jobs that you posted.',
      });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job posting deleted.',
      deletedJobId: job._id,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
