import mongoose from 'mongoose';

const mockTestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['Full', 'Coding', 'Aptitude', 'Custom'],
    default: 'Full',
  },
  duration: {
    type: Number, // In minutes
    required: true,
  },
  sections: [
    {
      sectionType: { type: String, enum: ['Coding', 'Aptitude', 'Logical', 'Verbal'] },
      codingQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CodingQuestion' }],
      aptitudeQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AptitudeQuestion' }]
    }
  ],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Admin or System (if null/system)
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  targetAudience: {
    department: { type: String, default: 'all' },
    year: { type: String, default: 'all' },
    sections: [{ type: String }]
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('MockTest', mockTestSchema);
