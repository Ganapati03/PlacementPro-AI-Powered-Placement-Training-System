import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  templateName: {
    type: String,
    default: 'Custom Email'
  },
  subject: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  recipientCount: {
    type: Number,
    required: true
  },
  recipients: [{
    email: String,
    status: {
      type: String,
      enum: ['sent', 'failed'],
      default: 'sent'
    },
    error: String
  }],
  status: {
    type: String,
    enum: ['sent', 'partial', 'failed'],
    default: 'sent'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('EmailLog', emailLogSchema);
