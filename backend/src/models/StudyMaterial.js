import mongoose from 'mongoose';

const studyMaterialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  type: {
    type: String,
    enum: ['PDF', 'Video', 'Note'],
    required: true,
  },
  url: {
    type: String, // URL to cloud storage or local path
    required: true,
  },
  tags: [String], // e.g., 'DSA', 'Aptitude'
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.model('StudyMaterial', studyMaterialSchema);
