import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  role: { type: String, required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  company: { type: String, required: true }, // Keeping name for backward compatibility or easy display
  location: String,
  type: String, // Full Time, Internship
  skills: [String],
  salary: String,
  posted: { type: Date, default: Date.now },
  description: String,
  requirements: String,
  matchScore: Number, // Pre-calculated or dynamic
  logo: String, // Initials or URL
  color: String, // UI color
  eligibleColleges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'College' }]
});

export default mongoose.model('Job', jobSchema);
