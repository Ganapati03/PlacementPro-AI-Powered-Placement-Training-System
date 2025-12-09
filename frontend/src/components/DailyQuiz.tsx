import { ArrowLeft, Clock, Flame, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Progress } from './ui/progress';
import { useState, useEffect } from 'react';

interface DailyQuizProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

import { dataManager } from '../lib/dataManager';

export function DailyQuiz({ onNavigate, onBack }: DailyQuizProps) {
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [completed, setCompleted] = useState(false);
  const [streak, setStreak] = useState(15);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);

  useEffect(() => {
    const fetchQuestions = async () => {
      const questions = await dataManager.getDailyQuizzes();
      setQuizQuestions(questions);
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (started && !completed && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      handleComplete();
    }
  }, [started, completed, timeLeft]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleNext = () => {
    if (selectedAnswer !== null) {
      setAnswers([...answers, selectedAnswer]);
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        handleComplete();
      }
    }
  };

  const handleComplete = () => {
    setCompleted(true);
  };

  const calculateScore = () => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizQuestions[index].correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  if (!started) {
    return (
      <div className="min-h-screen bg-[#0d1117]">
        <header className="bg-[#161b22] border-b border-[#30363d]">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Daily Quiz</h1>
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <Card className="bg-[#161b22] border-[#30363d] p-8 text-center">
            <div className="size-20 rounded-full bg-[#2EC866]/10 flex items-center justify-center mx-auto mb-4">
              <Flame className="size-10 text-[#2EC866]" />
            </div>
            <h2 className="text-white mb-2">Daily Quiz Challenge</h2>
            <p className="text-gray-400 mb-6">Test your knowledge with 5 quick questions</p>

            <div className="flex items-center justify-center gap-8 mb-8">
              <div className="text-center">
                <div className="text-[#2EC866] mb-1">5</div>
                <div className="text-gray-400 text-sm">Questions</div>
              </div>
              <div className="text-center">
                <div className="text-[#2EC866] mb-1">5:00</div>
                <div className="text-gray-400 text-sm">Time Limit</div>
              </div>
              <div className="text-center">
                <div className="text-[#2EC866] mb-1">{streak}</div>
                <div className="text-gray-400 text-sm">Day Streak</div>
              </div>
            </div>

            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <Flame className="size-5 text-orange-500" />
                <p className="text-white">Keep Your Streak Going!</p>
              </div>
              <p className="text-gray-400 text-sm">
                You{"'"}ve completed the daily quiz for 15 consecutive days. Complete today{"'"}s quiz to maintain your streak!
              </p>
            </div>

            <Button onClick={() => setStarted(true)} className="bg-[#2EC866] hover:bg-[#26a356] text-black px-8">
              Start Quiz
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  if (completed) {
    const score = calculateScore();
    const percentage = (score / quizQuestions.length) * 100;

    return (
      <div className="min-h-screen bg-[#0d1117]">
        <header className="bg-[#161b22] border-b border-[#30363d]">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Quiz Completed!</h1>
            </div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <Card className="bg-[#161b22] border-[#30363d] p-8 text-center mb-6">
            <div className="size-32 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] flex items-center justify-center mx-auto mb-4">
              <div className="text-center">
                <div className="text-[#2EC866]">{score}</div>
                <div className="text-gray-400 text-sm">/ {quizQuestions.length}</div>
              </div>
            </div>
            <h2 className="text-white mb-2">Great Job!</h2>
            <p className="text-gray-400 mb-6">You scored {percentage}% on today{"'"}s quiz</p>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                <CheckCircle className="size-6 text-[#2EC866] mx-auto mb-2" />
                <div className="text-white mb-1">{score}</div>
                <div className="text-gray-400 text-sm">Correct</div>
              </div>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                <Flame className="size-6 text-orange-500 mx-auto mb-2" />
                <div className="text-white mb-1">{streak + 1}</div>
                <div className="text-gray-400 text-sm">Day Streak</div>
              </div>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                <Clock className="size-6 text-blue-500 mx-auto mb-2" />
                <div className="text-white mb-1">{formatTime(300 - timeLeft)}</div>
                <div className="text-gray-400 text-sm">Time Taken</div>
              </div>
            </div>
          </Card>

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
              Back to Dashboard
            </Button>
            <Button onClick={() => onNavigate('analytics')} className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black">
              View Analytics
            </Button>
          </div>
        </main>
      </div>
    );
  }


  if (quizQuestions.length === 0) return null;

  const question = quizQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Daily Quiz</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Flame className="size-5 text-orange-500" />
                <span className="text-white">{streak} days</span>
              </div>
              <div className="flex items-center gap-2 bg-[#0d1117] px-3 py-1.5 rounded">
                <Clock className="size-4 text-[#2EC866]" />
                <span className="text-white">{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <Card className="bg-[#161b22] border-[#30363d] p-6">
          <div className="flex items-center justify-between mb-4">
            <Badge className="bg-[#2EC866] text-black">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </Badge>
          </div>

          <h2 className="text-white mb-6">{question.question}</h2>

          <RadioGroup value={selectedAnswer?.toString()} onValueChange={(value: string) => setSelectedAnswer(parseInt(value))}>
            <div className="space-y-3">
              {question.options.map((option: string, index: number) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 border rounded-lg p-4 transition-colors ${
                    selectedAnswer === index
                      ? 'border-[#2EC866] bg-[#2EC866]/5'
                      : 'border-[#30363d] hover:border-[#30363d]/50'
                  }`}
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-gray-300">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>

          <div className="flex justify-end mt-6">
            <Button
              onClick={handleNext}
              disabled={selectedAnswer === null}
              className="bg-[#2EC866] hover:bg-[#26a356] text-black"
            >
              {currentQuestion < quizQuestions.length - 1 ? 'Next Question' : 'Complete Quiz'}
            </Button>
          </div>
        </Card>

        {/* Question Navigator */}
        <div className="flex justify-center gap-2 mt-6">
          {quizQuestions.map((_, index) => (
            <div
              key={index}
              className={`size-10 rounded flex items-center justify-center ${
                index === currentQuestion
                  ? 'bg-[#2EC866] text-black'
                  : answers[index] !== undefined
                  ? 'bg-blue-500 text-white'
                  : 'bg-[#30363d] text-gray-400'
              }`}
            >
              {index + 1}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
