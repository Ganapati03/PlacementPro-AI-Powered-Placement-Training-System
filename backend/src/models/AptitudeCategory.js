import mongoose from 'mongoose';

const aptitudeCategorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  iconName: {
    type: String,
    default: 'PieChart' // Default icon
  },
  topics: {
    type: Number,
    default: 0
  },
  questions: {
    type: Number,
    default: 0
  },
  color: {
    type: String,
    default: 'text-blue-500'
  },
  bgColor: {
    type: String,
    default: 'bg-blue-500/10'
  }
}, {
  timestamps: true
});

export default mongoose.model('AptitudeCategory', aptitudeCategorySchema);
