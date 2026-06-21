import { ArrowLeft, Clock, AlertTriangle, Lock, Loader2, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { useState, useEffect } from 'react';
import api from '../lib/api';

interface MockTestProps {
  onNavigate: (screen: string) => void;
  onBack: () => void;
}

export function MockTest({ onNavigate, onBack }: MockTestProps) {
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes default
  
  // Global index for the current question being viewed
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [showWarning, setShowWarning] = useState(false);
  
  const [sections, setSections] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        const { data } = await api.post('/ai/generate', {
            mode: 'mocktest_questions',
            userPrompt: 'Full Stack Development'
        });
        
        if (data.result) {
            setSections(data.result.sections || []);
            setQuestions(data.result.questions || []);
            
            // Calculate total time
            const totalMinutes = data.result.sections.reduce((acc: number, curr: any) => acc + (curr.duration || 10), 0);
            setTimeLeft(totalMinutes * 60);
        }
      } catch (error) {
        console.error("Failed to generate mock test", error);
        // Fallback or error state could be added here
      } finally {
        setLoading(false);
      }
    };
    
    fetchTest();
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
    // Calculate score logic could go here
    console.log("Answers submitted:", answers);
    onNavigate('results');
  };

  // Derived state
  const currentQuestion = questions[currentQuestionIndex];
  const currentSectionIndex = currentQuestion ? (currentQuestion.sectionId || 0) : 0;
  const currentSection = sections[currentSectionIndex] || { title: 'General', questions: 0 };

  if (loading) {
      return (
          <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
              <div className="text-center">
                  <Loader2 className="size-10 text-[#2EC866] animate-spin mx-auto mb-4" />
                  <p className="text-gray-400">Generating personalized mock test...</p>
              </div>
          </div>
      );
  }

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
                <h2 className="text-white">AI-Generated Placement Test</h2>
                <p className="text-gray-400">{new Date().toLocaleDateString()} - {formatTime(timeLeft)}</p>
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
                <li>Total duration: {Math.floor(timeLeft / 60)} minutes</li>
                <li>The test will auto-submit when time expires</li>
                <li>You can navigate between questions</li>
                <li>Do not switch tabs or the test will be flagged</li>
                <li>Select the best answer for each question</li>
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
              <p className="text-gray-400 text-sm">Section: {currentSection.title}</p>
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
            <span className="text-gray-400 text-sm">Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className="text-gray-400 text-sm">{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}% Complete</span>
          </div>
          <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <Card className="bg-[#161b22] border-[#30363d] p-6">
          <div className="mb-6">
            <div className="flex justify-between items-start">
                 <Badge variant="outline" className="border-[#2EC866] text-[#2EC866] mb-4">
                Question {currentQuestionIndex + 1}
                </Badge>
                {/* Section Badge */}
                <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {currentSection.title}
                </Badge>
            </div>
           
            <h2 className="text-white mb-6 text-xl">{currentQuestion?.question}</h2>
          </div>

          <RadioGroup
            value={answers[currentQuestionIndex]?.toString()}
            onValueChange={(value: string) => {
              setAnswers({
                ...answers,
                [currentQuestionIndex]: parseInt(value),
              });
            }}
          >
            <div className="space-y-3">
              {currentQuestion?.options?.map((option: string, index: number) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 border rounded-lg p-4 transition-colors cursor-pointer ${
                    answers[currentQuestionIndex] === index
                      ? 'border-[#2EC866] bg-[#2EC866]/5'
                      : 'border-[#30363d] hover:border-[#30363d]/50'
                  }`}
                  onClick={() => {
                        setAnswers({
                            ...answers,
                            [currentQuestionIndex]: index,
                        });
                  }}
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
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
            >
              Previous
            </Button>
            <div className="flex gap-2">
              {currentQuestionIndex < questions.length - 1 ? (
                <Button
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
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
          <div className="flex flex-wrap gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`size-10 rounded flex items-center justify-center text-sm transition-colors ${
                  index === currentQuestionIndex
                    ? 'bg-[#2EC866] text-black font-bold'
                    : answers[index] !== undefined
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                    : 'bg-[#0d1117] text-gray-400 border border-[#30363d] hover:border-[#2EC866]/50'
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
