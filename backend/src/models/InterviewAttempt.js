
import mongoose from 'mongoose';

const interviewAttemptSchema = new mongoose.Schema({
  interview: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MockInterview',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Abandoned', 'Evaluated'],
    default: 'Pending'
  },
  startTime: Date,
  endTime: Date,
  
  // Interaction Log
  transcript: [{
      sender: { type: String, enum: ['AI', 'User'] },
      message: String,
      timestamp: { type: Date, default: Date.now }
  }],

  // AI Evaluation
  evaluation: {
    overallScore: Number, // 0-100
    technicalAccuracy: Number,
    communicationSkills: Number,
    confidence: Number,
    feedback: String,
    strengths: [String],
    weaknesses: [String]
  },

  // Proctoring Stuff
  violationCount: { type: Number, default: 0 },
  isFlagged: { type: Boolean, default: false }, // If too many violations
  proctorLogs: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'ProctorLog' 
  }],
  
  // Admin Control
  adminApprovalStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
  },
  adminComments: String,
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('InterviewAttempt', interviewAttemptSchema);
