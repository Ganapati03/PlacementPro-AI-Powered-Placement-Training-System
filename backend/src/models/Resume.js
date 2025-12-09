import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  fileName: String,
  uploadDate: {
    type: Date,
    default: Date.now,
  },
  atsScore: Number,
  analysis: {
     missingKeywords: [String],
     improvements: [String],
     summarySuggestion: String,
     projectSuggestions: String,
  },
  rawText: String // Parsed text from PDF
});

export default mongoose.model('Resume', resumeSchema);
