import mongoose from 'mongoose';

const interviewNoteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true
    },
    roundName: {
      type: String,
      enum: [
        'HR Round',
        'Technical Round',
        'Machine Coding',
        'Managerial Round',
        'Final Round'
      ],
      default: 'HR Round'
    },
    interviewDate: {
      type: Date
    },
    mode: {
      type: String,
      enum: ['Online', 'Phone', 'In-person'],
      default: 'Online'
    },
    questionsAsked: {
      type: String,
      default: ''
    },
    feedback: {
      type: String,
      default: ''
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    nextRoundDate: {
      type: Date
    }
  },
  { timestamps: true }
);

export default mongoose.model('InterviewNote', interviewNoteSchema);