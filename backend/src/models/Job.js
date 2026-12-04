import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 140,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 100,
    },
    salaryRange: {
      type: String,
      required: [true, 'Salary range in ₹ LPA is required'],
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: 5000,
    },
    skills: {
      type: [String],
      default: [],
    },
    experience: {
      type: String,
      default: '1-4 Yrs',
      trim: true,
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Hybrid', 'Remote', 'Contract'],
      default: 'Full-time',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text', location: 'text' });

export const Job = mongoose.model('Job', jobSchema);
