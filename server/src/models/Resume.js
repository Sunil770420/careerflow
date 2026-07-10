import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application'
    },
    versionName: {
      type: String,
      required: true,
      trim: true
    },
    targetRole: {
      type: String,
      required: true,
      trim: true
    },
    resumeLink: {
      type: String,
      required: true,
      trim: true
    },
    coverLetterLink: {
      type: String,
      default: '',
      trim: true
    },
    notes: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);