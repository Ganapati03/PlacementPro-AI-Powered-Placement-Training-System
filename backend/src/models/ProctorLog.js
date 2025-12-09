import mongoose from 'mongoose';

const proctorLogSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  examId: {  // Could vary, e.g. mockTestId
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MockTest',
    required: true, 
  },
  examType: String, // 'MockTest', 'CodingParams'
  logs: [
    {
      action: String, // 'TabSwitch', 'FullscreenExit', 'FaceMissing', 'MultipleFaces', 'AudioDetected'
      timestamp: { type: Date, default: Date.now },
      details: String,
      imageUrl: String, // For face detection evidence
    }
  ],
  overallCheatScore: {
      type: Number,
      default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('ProctorLog', proctorLogSchema);
