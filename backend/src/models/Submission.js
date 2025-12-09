import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  codingQuestion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CodingQuestion',
  },
  code: {
    type: String,
    required: true,
  },
  language: {
    type: String, // e.g., 'cpp', 'python', 'java'
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Compilation Error', 'Runtime Error'],
    default: 'Pending',
  },
  output: String,
  casesPassed: {
    type: Number,
    default: 0
  },
  totalCases: {
    type: Number,
    default: 0
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('Submission', submissionSchema);
