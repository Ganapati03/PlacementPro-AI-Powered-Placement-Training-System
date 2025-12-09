import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  role: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  type: String, // Full Time, Internship
  skills: [String],
  salary: String,
  posted: { type: Date, default: Date.now },
  description: String,
  requirements: String,
  matchScore: Number, // Pre-calculated or dynamic
  logo: String, // Initials or URL
  color: String // UI color
});

export default mongoose.model('Job', jobSchema);
