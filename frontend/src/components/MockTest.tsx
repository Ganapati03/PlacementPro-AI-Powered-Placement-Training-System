import { ArrowLeft, Clock, AlertTriangle, Lock } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { useState, useEffect } from 'react';

interface MockTestProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

import { dataManager } from '../lib/dataManager';

export function MockTest({ onNavigate, onBack }: MockTestProps) {
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes in seconds
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: number }>({});
  const [showWarning, setShowWarning] = useState(false);
  
  const [sections, setSections] = useState<any[]>([
    { title: 'Aptitude', questions: 20, duration: 20 },
    { title: 'Technical MCQ', questions: 15, duration: 15 },
    { title: 'Coding', questions: 2, duration: 25 },
  ]);
  const [sampleQuestions, setSampleQuestions] = useState<any[]>([
    { id: 1, question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], section: 0 },
    { id: 2, question: 'Which data structure uses LIFO principle?', options: ['Queue', 'Stack', 'Tree', 'Graph'], section: 1 },
  ]);

  useEffect(() => {
    const loadData = async () => {
        const data = await dataManager.getMockTests();
        if (data) {
            setSections(data.sections || []);
            setSampleQuestions(data.questions || []);
        }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (started && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      handleSubmit();
    }
  }, [started, timeLeft]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (started && document.hidden) {
        setShowWarning(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [started]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    onNavigate('results');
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
              <h1 className="text-white">Mock Placement Test</h1>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card className="bg-[#161b22] border-[#30363d] p-8">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="size-8 text-[#2EC866]" />
              <div>
                <h2 className="text-white">Full Stack Mock Placement Test</h2>
                <p className="text-gray-400">December 10, 2025 - 60 minutes</p>
              </div>
            </div>

            <Alert className="bg-yellow-500/10 border-yellow-500/50 mb-6">
              <AlertTriangle className="size-4 text-yellow-500" />
              <AlertDescription className="text-yellow-500">
                This is a proctored exam. Tab switching and copy-paste are disabled. Any violations will be reported.
              </AlertDescription>
            </Alert>

            <div className="space-y-4 mb-8">
              <h3 className="text-white">Test Structure:</h3>
              {sections.map((section, index) => (
                <div key={index} className="flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-4">
                  <div>
                    <p className="text-white">{section.title}</p>
                    <p className="text-gray-400 text-sm">{section.questions} questions</p>
                  </div>
                  <Badge className="bg-[#2EC866] text-black">{section.duration} min</Badge>
                </div>
              ))}
            </div>

            <div className="space-y-3 mb-8">
              <h3 className="text-white">Instructions:</h3>
              <ul className="list-disc list-inside text-gray-300 space-y-2">
                <li>Total duration: 60 minutes</li>
                <li>The test will auto-submit when time expires</li>
                <li>You can navigate between questions within a section</li>
                <li>Do not switch tabs or the test will be flagged</li>
                <li>Copy-paste is disabled in the coding section</li>
                <li>Ensure stable internet connection</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={onBack}
                className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setStarted(true)}
                className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                Start Test
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Header with Timer */}
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-white">Mock Placement Test</h1>
              <p className="text-gray-400 text-sm">Section: {sections[currentSection].title}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-[#0d1117] px-4 py-2 rounded-lg">
                <Clock className={`size-5 ${timeLeft < 300 ? 'text-red-500' : 'text-[#2EC866]'}`} />
                <span className={`${timeLeft < 300 ? 'text-red-500' : 'text-white'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Warning Alert */}
      {showWarning && (
        <Alert className="bg-red-500/10 border-red-500 mx-4 mt-4">
          <AlertTriangle className="size-4 text-red-500" />
          <AlertDescription className="text-red-500">
            Tab switch detected! This violation has been logged. Please stay on this page.
          </AlertDescription>
        </Alert>
      )}

      {/* Progress Bar */}
      <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Question {currentQuestion + 1} of {sections[currentSection].questions}</span>
            <span className="text-gray-400 text-sm">{Math.round((currentQuestion / sections[currentSection].questions) * 100)}% Complete</span>
          </div>
          <Progress value={(currentQuestion / sections[currentSection].questions) * 100} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <Card className="bg-[#161b22] border-[#30363d] p-6">
          <div className="mb-6">
            <Badge variant="outline" className="border-[#2EC866] text-[#2EC866] mb-4">
              Question {currentQuestion + 1}
            </Badge>
            <h2 className="text-white mb-6">{sampleQuestions[currentQuestion]?.question}</h2>
          </div>

          <RadioGroup
            value={answers[`${currentSection}-${currentQuestion}`]?.toString()}
            onValueChange={(value: string) => {
              setAnswers({
                ...answers,
                [`${currentSection}-${currentQuestion}`]: parseInt(value),
              });
            }}
          >
            <div className="space-y-3">
              {sampleQuestions[currentQuestion]?.options?.map((option: string, index: number) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 border rounded-lg p-4 transition-colors ${
                    answers[`${currentSection}-${currentQuestion}`] === index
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

          <div className="flex items-center justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
            >
              Previous
            </Button>
            <div className="flex gap-2">
              {currentQuestion < sections[currentSection].questions - 1 ? (
                <Button
                  onClick={() => setCurrentQuestion(currentQuestion + 1)}
                  className="bg-[#2EC866] hover:bg-[#26a356] text-black"
                >
                  Next Question
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="bg-[#2EC866] hover:bg-[#26a356] text-black"
                >
                  Submit Test
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Question Navigator */}
        <Card className="bg-[#161b22] border-[#30363d] p-4 mt-4">
          <h3 className="text-white mb-3 text-sm">Question Navigator</h3>
          <div className="grid grid-cols-10 gap-2">
            {Array.from({ length: sections[currentSection].questions }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`size-10 rounded flex items-center justify-center text-sm ${
                  index === currentQuestion
                    ? 'bg-[#2EC866] text-black'
                    : answers[`${currentSection}-${index}`] !== undefined
                    ? 'bg-blue-500 text-white'
                    : 'bg-[#0d1117] text-gray-400 border border-[#30363d]'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
