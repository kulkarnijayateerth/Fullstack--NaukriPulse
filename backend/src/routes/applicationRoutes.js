import express from 'express';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();
const VALID_STATUSES = ['submitted', 'shortlisted', 'accepted', 'rejected'];

/**
 * GET /api/v1/applications/me
 * Lists all job applications submitted by the authenticated job seeker.
 */
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location salaryRange employmentType experience createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/v1/applications/employer
 * Lists all incoming applications for jobs posted by the authenticated employer,
 * along with pending/accepted/rejected summary counts.
 */
router.get('/employer', requireAuth, requireRole('employer'), async (req, res, next) => {
  try {
    const employerJobs = await Job.find({ postedBy: req.user._id }).select('_id').lean();
    const jobIds = employerJobs.map((j) => j._id);

    if (jobIds.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        summary: { total: 0, pending: 0, accepted: 0, rejected: 0 },
        applications: [],
      });
    }

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title company location salaryRange employmentType createdAt')
      .populate('applicant', 'name email avatar headline')
      .sort({ createdAt: -1 })
      .lean();

    const summary = applications.reduce(
      (acc, app) => {
        acc.total += 1;
        if (app.status === 'submitted') acc.pending += 1;
        else if (app.status === 'accepted' || app.status === 'shortlisted') acc.accepted += 1;
        else if (app.status === 'rejected') acc.rejected += 1;
        return acc;
      },
      { total: 0, pending: 0, accepted: 0, rejected: 0 }
    );

    return res.status(200).json({
      success: true,
      count: applications.length,
      summary,
      applications,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/v1/applications/:id/status
 * Allows the employer who posted the job to accept, shortlist, or reject an application.
 */
router.patch('/:id/status', requireAuth, requireRole('employer'), async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
      });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (!application.job || application.job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only review applications for jobs you posted.',
      });
    }

    application.status = status;
    await application.save();

    const updated = await Application.findById(application._id)
      .populate('job', 'title company location salaryRange employmentType')
      .populate('applicant', 'name email avatar headline')
      .lean();

    return res.status(200).json({
      success: true,
      application: updated,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
