import DailyQuiz from '../models/DailyQuiz.js';

export const getDailyQuizzes = async (req, res) => {
  try {
    const quizzes = await DailyQuiz.find().sort({ date: -1 });
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createDailyQuiz = async (req, res) => {
  try {
    const quiz = new DailyQuiz(req.body);
    const createdQuiz = await quiz.save();
    res.status(201).json(createdQuiz);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteDailyQuiz = async (req, res) => {
    try {
        const quiz = await DailyQuiz.findById(req.params.id);
        if (quiz) {
            await quiz.deleteOne();
            res.json({ message: 'Quiz removed' });
        } else {
            res.status(404).json({ message: 'Quiz not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
