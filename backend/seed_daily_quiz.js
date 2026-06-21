
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import DailyQuiz from './src/models/DailyQuiz.js';

dotenv.config();

const QUIZ_DATA = [
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
    correctAnswer: 1,
    topic: "DSA",
    difficulty: "Easy",
    explanation: "Binary search divides the search interval in half essentially every step, leading to logarithmic time complexity."
  },
  {
    question: "Which data structure is LIFO?",
    options: ["Queue", "Array", "Stack", "LinkedList"],
    correctAnswer: 2,
    topic: "DSA",
    difficulty: "Easy",
    explanation: "A Stack follows the Last In, First Out (LIFO) principle."
  },
  {
    question: "Complete the series: 2, 6, 12, 20, 30, ?",
    options: ["40", "42", "44", "38"],
    correctAnswer: 1,
    topic: "Logical Reasoning",
    difficulty: "Medium",
    explanation: "The pattern is n(n+1). 1*2=2, 2*3=6, 3*4=12, 4*5=20, 5*6=30, so next is 6*7=42."
  },
  {
    question: "Which sorting algorithm has the best average case time complexity?",
    options: ["Bubble Sort", "Insertion Sort", "Merge Sort", "Selection Sort"],
    correctAnswer: 2,
    topic: "DSA",
    difficulty: "Medium",
    explanation: "Merge Sort has an average case complexity of O(n log n), while others listed are typically O(n^2)."
  },
  {
    question: "If A is brother of B, B is sister of C, and C is father of D, how is D related to A?",
    options: ["Nephew", "Niece", "Cannot be determined", "Brother"],
    correctAnswer: 2,
    topic: "Logical Reasoning",
    difficulty: "Hard",
    explanation: "D's gender is not known. D could be A's nephew or niece."
  },
  {
     question: "What does HTML stand for?",
     options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"],
     correctAnswer: 0,
     topic: "Web Development",
     difficulty: "Easy",
     explanation: "HTML stands for Hyper Text Markup Language."
  },
   {
      question: "Which of the following is NOT a JavaScript data type?",
      options: ["String", "Boolean", "Float", "Undefined"],
      correctAnswer: 2,
      topic: "Web Development",
      difficulty: "Easy",
     explanation: "Float is not a specific data type in JS; numbers are just 'Number'."
   }
];

const seedDailyQuiz = async () => {
  try {
    console.log('Connecting to MongoDB...', process.env.MONGO_URI ? 'URL Found' : 'URL Missing');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-placement-system');
    console.log('Connected to MongoDB');

    console.log('Clearing existing quizzes...');
    await DailyQuiz.deleteMany({});

    console.log(`Seeding ${QUIZ_DATA.length} quizzes...`);
    await DailyQuiz.insertMany(QUIZ_DATA);
    
    console.log('Daily Quiz seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('Error seeding quiz:', error);
    process.exit(1);
  }
};

seedDailyQuiz();
