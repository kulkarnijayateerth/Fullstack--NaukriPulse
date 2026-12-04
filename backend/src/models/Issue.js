import mongoose from 'mongoose';
import crypto from 'crypto';

const issueSolutionSchema = new mongoose.Schema(
  {
    summary: { type: String, required: true },
    steps: { type: [String], required: true },
    matchedCategory: { type: String, required: true },
    preventionTip: { type: String, default: '' },
    estimatedTime: { type: String, default: '2-5 mins' },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      unique: true,
      default: () => `NP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    category: {
      type: String,
      enum: ['auth', 'job-post', 'application', 'profile', 'general'],
      default: 'general',
    },
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      maxlength: 3000,
    },
    solution: {
      type: issueSolutionSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ['resolved'],
      default: 'resolved',
    },
  },
  {
    timestamps: true,
  }
);

export const Issue = mongoose.model('Issue', issueSchema);
