import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    location: { type: String, default: '' },
    jobType: {
      type: String,
      enum: ['Remote', 'Onsite', 'Hybrid', 'Internship', 'Full-time', 'Part-time'],
      default: 'Full-time'
    },
    salaryRange: { type: String, default: '' },
    jobLink: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied'
    },
    appliedDate: { type: Date, default: Date.now },
    interviewDate: { type: Date },
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
