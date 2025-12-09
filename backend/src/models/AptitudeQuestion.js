import mongoose from 'mongoose';

const aptitudeQuestionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },
  options: [{
    type: String,
    required: true
  }],
  correctOptionIndex: {
    type: Number,
    required: true,
  },
  explanation: String,
  category: {
    type: String, 
    enum: ['Logical', 'Verbal', 'Quantitative'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  topic: String,
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('AptitudeQuestion', aptitudeQuestionSchema);
