import mongoose from 'mongoose';

const codingQuestionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  inputFormat: String,
  outputFormat: String,
  constraints: String,
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  topic: String, // e.g., Arrays, DP, Graphs
  sampleInput: String,
  sampleOutput: String,
  testCases: [
    {
      input: String,
      output: String,
    }
  ],
  hiddenTestCases: [
    {
      input: String,
      output: String,
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('CodingQuestion', codingQuestionSchema);
