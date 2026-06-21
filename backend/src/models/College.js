import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a college name'],
    unique: true
  },
  location: String,
  website: String,
  domain: String, // e.g., "university.edu" for auto-mapping if needed
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('College', collegeSchema);
