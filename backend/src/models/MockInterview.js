
import mongoose from 'mongoose';

const mockInterviewSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  domains: [{
    type: String,
    required: true 
  }], // e.g., ["React", "Node.js", "HR"]
  difficultyLevel: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
  },
  questionsCount: {
    type: Number,
    default: 10
  },
  duration: {
    type: Number, // in minutes
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College',
    required: true
  },
  targetAudience: {
    department: [{ type: String }], // empty means all
    year: [{ type: String }],
    batch: [{ type: String }]
  },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Archived'],
    default: 'Draft',
  },
  proctoringConfig: {
      enableCamera: { type: Boolean, default: true },
      enableMic: { type: Boolean, default: true },
      enableFullScreen: { type: Boolean, default: true },
      trackTabChanges: { type: Boolean, default: true },
      trackFace: { type: Boolean, default: true }, // Detect multiple faces/no face
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('MockInterview', mockInterviewSchema);
