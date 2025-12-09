import mongoose from 'mongoose';

const testAttemptSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mockTest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MockTest',
    required: true,
  },
  startTime: Date,
  endTime: Date,
  score: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['In Progress', 'Completed', 'Terminated'],
    default: 'In Progress',
  },
  answers: [
     {
         questionId: mongoose.Schema.Types.ObjectId,
         onModel: { type: String, enum: ['CodingQuestion', 'AptitudeQuestion'] },
         answer: mongoose.Schema.Types.Mixed, // String for code, Number/String for MCQ option
         isCorrect: Boolean,
         marksObtained: Number
     }
  ],
  cheatScore: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('TestAttempt', testAttemptSchema);
