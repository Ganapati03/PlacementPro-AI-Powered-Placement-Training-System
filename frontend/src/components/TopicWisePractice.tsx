import { ArrowLeft, CheckCircle, Circle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { useState } from 'react';

interface TopicWisePracticeProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

const questions = [
  {
    id: 1,
    question: 'If 20% of a number is 50, what is 60% of that number?',
    options: ['120', '150', '180', '200'],
    correctAnswer: 1,
    topic: 'Percentages',
  },
  {
    id: 2,
    question: 'A can complete a work in 10 days and B can complete it in 15 days. Working together, in how many days will they complete the work?',
    options: ['5 days', '6 days', '7.5 days', '8 days'],
    correctAnswer: 1,
    topic: 'Time & Work',
  },
  {
    id: 3,
    question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '46'],
    correctAnswer: 1,
    topic: 'Number Series',
  },
];

export function TopicWisePractice({ onNavigate, onBack }: TopicWisePracticeProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleSubmit = () => {
    if (selectedAnswer === questions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      onNavigate('results');
    }
  };

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Topic Practice</h1>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-[#2EC866] text-black">
                Question {currentQuestion + 1} / {questions.length}
              </Badge>
              <Badge variant="outline" className="border-[#30363d] text-gray-300">
                Score: {score} / {questions.length}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <Card className="bg-[#161b22] border-[#30363d] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="border-[#2EC866] text-[#2EC866]">
              {question.topic}
            </Badge>
          </div>

          <h2 className="text-white mb-6">{question.question}</h2>

          <RadioGroup value={selectedAnswer?.toString()} onValueChange={(value) => setSelectedAnswer(parseInt(value))}>
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 border rounded-lg p-4 transition-colors ${
                    showResult
                      ? index === question.correctAnswer
                        ? 'border-[#2EC866] bg-[#2EC866]/10'
                        : index === selectedAnswer
                        ? 'border-red-500 bg-red-500/10'
                        : 'border-[#30363d]'
                      : selectedAnswer === index
                      ? 'border-[#2EC866] bg-[#2EC866]/5'
                      : 'border-[#30363d] hover:border-[#30363d]/50'
                  }`}
                >
                  <RadioGroupItem
                    value={index.toString()}
                    id={`option-${index}`}
                    disabled={showResult}
                    className="border-gray-400"
                  />
                  <Label
                    htmlFor={`option-${index}`}
                    className={`flex-1 cursor-pointer ${
                      showResult && index === question.correctAnswer
                        ? 'text-[#2EC866]'
                        : showResult && index === selectedAnswer
                        ? 'text-red-500'
                        : 'text-gray-300'
                    }`}
                  >
                    {option}
                  </Label>
                  {showResult && index === question.correctAnswer && (
                    <CheckCircle className="size-5 text-[#2EC866]" />
                  )}
                </div>
              ))}
            </div>
          </RadioGroup>

          {showResult && (
            <div className={`mt-6 p-4 rounded-lg ${
              selectedAnswer === question.correctAnswer
                ? 'bg-[#2EC866]/10 border border-[#2EC866]'
                : 'bg-red-500/10 border border-red-500'
            }`}>
              <p className={`${
                selectedAnswer === question.correctAnswer ? 'text-[#2EC866]' : 'text-red-500'
              }`}>
                {selectedAnswer === question.correctAnswer
                  ? '✓ Correct! Well done.'
                  : '✗ Incorrect. The correct answer is highlighted above.'}
              </p>
            </div>
          )}

          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={onBack}
              className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
            >
              Back to Topics
            </Button>
            {!showResult ? (
              <Button
                onClick={handleSubmit}
                disabled={selectedAnswer === null}
                className="bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                Submit Answer
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                {currentQuestion < questions.length - 1 ? 'Next Question' : 'View Results'}
              </Button>
            )}
          </div>
        </Card>

        {/* Progress Indicator */}
        <div className="mt-6 flex gap-2 justify-center">
          {questions.map((_, index) => (
            <div
              key={index}
              className={`size-3 rounded-full ${
                index === currentQuestion
                  ? 'bg-[#2EC866]'
                  : index < currentQuestion
                  ? 'bg-[#2EC866]/50'
                  : 'bg-[#30363d]'
              }`}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
