import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false, // Don't return password by default
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'teacher', 'college_admin', 'company_admin'],
    default: 'student',
  },
  college: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'College'
  },
  department: String,
  year: String, // e.g. 1, 2, 3, 4
  section: String,
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  batch: {
    type: String,
    default: 'Batch 2024',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // Profile Fields
  profilePicture: {
    type: String, // URL or Base64
    default: '',
  },
  resume: {
    type: String, // URL to Cloudinary
    default: ''
  },
  bio: {
    type: String,
    default: '',
  },
  phone: {
      type: String,
      default: ''
  },
  skills: [{
      type: String
  }],
  githubLink: {
      type: String,
      default: ''
  },
  linkedinLink: {
      type: String,
      default: ''
  },
  placementStatus: {
      type: String,
      enum: ['not_applied', 'applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected', 'placed'],
      default: 'not_applied'
  },
  isVerified: {
      type: Boolean,
      default: false
  },
  // Analytics Cache
  prsScore: {
      type: Number,
      default: 0
  }
});

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
