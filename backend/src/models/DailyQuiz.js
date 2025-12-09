import mongoose from 'mongoose';

const dailyQuizSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: Number, // Index of correct option
    required: true,
  },
  topic: {
    type: String, 
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  explanation: String
});

export default mongoose.model('DailyQuiz', dailyQuizSchema);
