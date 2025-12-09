import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Clock, Video, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { CodeEditor } from './CodeEditor'; // Integrated Code Editor
import api from '../lib/api';

interface ExamPortalProps {
  onBack: () => void;
}

export function ExamPortal({ onBack }: ExamPortalProps) {
  const [viewMode, setViewMode] = useState<'list' | 'systemCheck' | 'exam'>('list');
  const [availableExams, setAvailableExams] = useState<any[]>([]);
  const [examStarted, setExamStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes
  const [warnings, setWarnings] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showViolation, setShowViolation] = useState(false);
  const [activeExam, setActiveExam] = useState<any>(null);
  const [activeSections, setActiveSections] = useState<any[]>([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  // Reusing currentQuestion as the index WITHIN the section


  const videoRef = useRef<HTMLVideoElement>(null);

  // Default fallback questions if no exam/questions returned
  const defaultQuestions = [
    {
      id: 1,
      text: "What is the time complexity of QuickSort in the worst case?",
      options: ["O(n log n)", "O(n^2)", "O(n)", "O(log n)"],
    },
    {
      id: 2,
      text: "Which data structure is used for BFS?",
      options: ["Stack", "Queue", "Heap", "Tree"],
    },
    {
      id: 3,
      text: "What does ACID stand for in databases?",
      options: [
        "Atomicity, Consistency, Isolation, Durability",
        "Atomicity, Consistency, Integrity, Durability",
        "Availability, Consistency, Isolation, Durability",
        "Atomicity, Concurrency, Isolation, Durability"
      ],
    }
  ];

  useEffect(() => {
    // Fetch active exams
    const fetchExams = async () => {
        try {
            const { data } = await api.get('/mock-tests');
            if (data && data.length > 0) {
                setAvailableExams(data);
            }
        } catch (error) {
            console.error("Failed to fetch exams", error);
        }
    };
    fetchExams();
  }, []);

  const handleSelectExam = (exam: any) => {
      setActiveExam(exam);
      setTimeLeft(exam.duration * 60);
      
      if (exam.sections && exam.sections.length > 0) {
           const parsedSections = exam.sections.map((sec: any) => {
               let secQuestions: any[] = [];
               
               if (sec.codingQuestions && sec.codingQuestions.length > 0) {
                   secQuestions = sec.codingQuestions.map((q: any) => ({
                       id: q._id,
                       text: q.title, 
                       description: q.description,
                       problemStatement: q.description,
                       difficulty: q.difficulty || "Medium",
                       constraints: q.constraints,
                       sampleInput: q.sampleInput,
                       sampleOutput: q.sampleOutput,
                       isCoding: true,
                       options: [] 
                   }));
               }
               // Add logic for Aptitude questions here if they exist
               // else if (sec.aptitudeQuestions ...)
               
               return {
                   title: sec.title || sec.type,
                   type: sec.type,
                   questions: secQuestions
               };
           }).filter((s:any) => s.questions.length > 0);

           if (parsedSections.length > 0) {
               setActiveSections(parsedSections);
               setCurrentSectionIndex(0);
               setCurrentQuestion(0);
           } else {
               // Fallback if sections exist but are empty
               setActiveSections([{ title: "General", questions: defaultQuestions }]);
           }
      } else {
          setActiveSections([{ title: "General", questions: defaultQuestions }]);
      }
      
      setViewMode('systemCheck');
  };

  useEffect(() => {
    // Simulate camera access
    if (examStarted && videoRef.current) {
      // In a real app, we would request user media here
      // navigator.mediaDevices.getUserMedia({ video: true }).then(...)
    }

    // Tab switch detection
    const handleVisibilityChange = async () => {
      if (document.hidden && examStarted) {
        setTabSwitchCount(prev => {
          const newCount = prev + 1;
          setWarnings(w => w + 1);
          setShowViolation(true);
          return newCount;
        });

        // Log to Backend
        if (activeExam) {
            try {
                await api.post('/proctor/log', {
                    examId: activeExam._id,
                    action: 'TabSwitch',
                    details: `User switched tab away from exam. Warning count: ${warnings + 1}`
                });
            } catch (err) {
                console.error("Failed to log proctor event", err);
            }
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [examStarted, activeExam, warnings]); // Added dependencies

  useEffect(() => {
    let timer: any;
    if (examStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examStarted, timeLeft]);

  // Auto-submit on too many warnings
  useEffect(() => {
    if (warnings >= 3) {
      submitExam();
    }
  }, [warnings]);

  // Disable copy/paste/right-click
  useEffect(() => {
    if (!examStarted) return;

    const preventAction = (e: Event) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', preventAction);
    document.addEventListener('copy', preventAction);
    document.addEventListener('paste', preventAction);
    document.addEventListener('cut', preventAction);

    return () => {
      document.removeEventListener('contextmenu', preventAction);
      document.removeEventListener('copy', preventAction);
      document.removeEventListener('paste', preventAction);
      document.removeEventListener('cut', preventAction);
    };
  }, [examStarted]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const enterFullScreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().then(() => setIsFullScreen(true)).catch(err => console.log(err));
    }
  };

  const startExam = () => {
    enterFullScreen();
    setExamStarted(true);
    setViewMode('exam');
  };

  const submitExam = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    onBack();
  };

  if (viewMode === 'list') {
      return (
        <div className="min-h-screen bg-[#0d1117] p-8">
            <header className="mb-8 flex items-center gap-4">
                 <Button variant="ghost" size="icon" onClick={onBack} className="text-gray-300">
                     <AlertCircle className="size-5" /> {/* Using generic icon as placeholder if ArrowLeft not imported, but ArrowLeft is imported */}
                 </Button>
                 <h1 className="text-2xl font-bold text-white">Available Exams</h1>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableExams.length > 0 ? availableExams.map((exam) => (
                    <Card key={exam._id} className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-white font-semibold text-lg">{exam.title}</h3>
                                <Badge className="mt-2 bg-[#2EC866]/20 text-[#2EC866] hover:bg-[#2EC866]/30 border-none">
                                    {exam.type}
                                </Badge>
                            </div>
                            <Clock className="text-gray-500 size-5" />
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-400 mb-6">
                            <p>Duration: {exam.duration} Minutes</p>
                            <p>Sections: {exam.sections?.length || 0}</p>
                        </div>
                        
                        <Button className="w-full bg-[#2EC866] text-black hover:bg-[#26a356]" onClick={() => handleSelectExam(exam)}>
                            Take Assessment
                        </Button>
                    </Card>
                )) : (
                     <div className="col-span-3 text-center py-12">
                         <p className="text-gray-500">No active exams found.</p>
                     </div>
                )}
            </div>
        </div>
      );
  }

  if (viewMode === 'systemCheck') {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full bg-[#161b22] border-[#30363d] p-8">
          <div className="text-center mb-8">
            <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20 mb-4 border-none">
              Proctored Environment
            </Badge>
            <h1 className="text-white text-3xl font-bold mb-2">System Check & Instructions</h1>
            <p className="text-gray-400">Please verify your environment before starting the exam.</p>
            {activeExam && <p className="text-[#2EC866] mt-2">Active Exam: {activeExam.title}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="size-5 text-[#2EC866]" />
                <span>Webcam connected</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="size-5 text-[#2EC866]" />
                <span>Microphone connected</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="size-5 text-[#2EC866]" />
                <span>Internet stable</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle className="size-5 text-[#2EC866]" />
                <span>Browser compatible</span>
              </div>
            </div>

            <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
              <h3 className="text-white font-semibold mb-2">Exam Rules</h3>
              <ul className="text-sm text-gray-400 space-y-2">
                <li className="flex gap-2">
                  <AlertTriangle className="size-4 text-yellow-500 flex-shrink-0" />
                  No tab switching allowed
                </li>
                <li className="flex gap-2">
                  <AlertTriangle className="size-4 text-yellow-500 flex-shrink-0" />
                  Full screen mode is mandatory
                </li>
                <li className="flex gap-2">
                  <AlertTriangle className="size-4 text-yellow-500 flex-shrink-0" />
                  Face must be visible at all times
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <Button 
              onClick={startExam} 
              disabled={!activeExam}
              className="w-full bg-[#2EC866] text-black hover:bg-[#26a356] text-lg py-6 disabled:opacity-50"
            >
              Start Secure Exam
            </Button>
            <Button variant="ghost" onClick={() => setViewMode('list')} className="text-gray-400 hover:text-white">
              Back to Exam List
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const currentSection = activeSections[currentSectionIndex];
  const currentQData = currentSection?.questions[currentQuestion];

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Violation Alert Overlay */}
      {showViolation && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="max-w-md w-full bg-[#161b22] border-red-500 p-6 text-center">
            <AlertTriangle className="size-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-white text-2xl font-bold mb-2">Warning: Tab Switch Detected</h2>
            <p className="text-gray-400 mb-6">
              You have switched tabs {tabSwitchCount} times. 
              Further violations will result in auto-submission.
            </p>
            <Button 
              onClick={() => setShowViolation(false)} 
              className="bg-red-500 hover:bg-red-600 text-white w-full"
            >
              I Understand, Resume Exam
            </Button>
          </Card>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] p-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-red-500 text-red-500 animate-pulse">
            <div className="size-2 bg-red-500 rounded-full mr-2" />
            REC
          </Badge>
          <div className="flex flex-col">
              <h1 className="text-white font-semibold">{activeExam?.title || "Assessment"}</h1>
              <span className="text-xs text-gray-400">Section: {currentSection?.title}</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xl font-mono text-white bg-[#0d1117] px-4 py-2 rounded border border-[#30363d]">
            <Clock className="size-5 text-[#2EC866]" />
            {formatTime(timeLeft)}
          </div>
          <Button variant="destructive" onClick={submitExam}>
            Finish Exam
          </Button>
        </div>
      </header>
      
      {/* Section Tabs */}
      <div className="bg-[#161b22] border-b border-[#30363d] px-4 flex gap-2 overflow-x-auto">
          {activeSections.map((sec, idx) => (
              <button
                key={idx}
                onClick={() => {
                    setCurrentSectionIndex(idx);
                    setCurrentQuestion(0);
                }}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    currentSectionIndex === idx 
                    ? 'border-[#2EC866] text-[#2EC866]' 
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                  {sec.title} ({sec.questions.length})
              </button>
          ))}
      </div>

      <main className="flex-1 flex overflow-hidden">
        {/* Question Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto h-full flex flex-col">
            {/* Question Header */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-400">Question {currentQuestion + 1} of {currentSection?.questions.length}</span>
              <span className="text-gray-400">10 Marks</span>
            </div>

            <div className="flex-1">
            {currentQData?.isCoding ? (
                // Render Code Editor for Coding Questions
                <div className="h-[calc(100vh-280px)] -mx-4">
                    <CodeEditor 
                        problem={{
                            title: currentQData.text,
                            difficulty: currentQData.difficulty,
                            problemStatement: currentQData.problemStatement,
                            ...currentQData
                        }} 
                        onBack={() => {}} // No back button inside exam flow
                    />
                </div>
            ) : currentQData ? (
                // Render MCQ Card
                <Card className="bg-[#161b22] border-[#30363d] p-8 mb-8">
                    <h2 className="text-white text-xl font-medium mb-8 leading-relaxed">
                        {currentQData.text}
                    </h2>

                    <div className="space-y-4">
                        {currentQData.options && currentQData.options.map((option: any, index: any) => (
                        <div 
                            key={index}
                            onClick={() => setAnswers({...answers, [currentQData.id]: option})}
                            className={`p-4 rounded-lg border cursor-pointer transition-all ${
                            answers[currentQData.id] === option
                                ? 'bg-[#2EC866]/10 border-[#2EC866] text-white'
                                : 'bg-[#0d1117] border-[#30363d] text-gray-300 hover:border-gray-500'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                            <div className={`size-5 rounded-full border flex items-center justify-center ${
                                answers[currentQData.id] === option
                                ? 'border-[#2EC866] bg-[#2EC866]'
                                : 'border-gray-500'
                            }`}>
                                {answers[currentQData.id] === option && (
                                <div className="size-2 bg-black rounded-full" />
                                )}
                            </div>
                            {option}
                            </div>
                        </div>
                        ))}
                    </div>
                </Card>
            ) : <div className="text-white">No question data</div>}
            </div>

            <div className="flex justify-between mt-4 pb-8">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="border-[#30363d] text-gray-300"
              >
                Previous
              </Button>
              <Button
                onClick={() => setCurrentQuestion(prev => Math.min(currentSection?.questions.length - 1, prev + 1))}
                disabled={currentQuestion === currentSection?.questions.length - 1}
                className="bg-[#2EC866] text-black hover:bg-[#26a356]"
              >
                Next Question
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar (Proctoring View & Question Palette) */}
        <div className="w-80 bg-[#161b22] border-l border-[#30363d] flex flex-col">
          {/* Proctor Video */}
          <div className="p-4 border-b border-[#30363d]">  
            <div className="aspect-video bg-black rounded border border-[#30363d] relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                <Video className="size-8 text-gray-600" />
                </div>
                <div className="absolute bottom-2 left-2">
                <Badge className="bg-black/50 text-white border-none text-xs">You</Badge>
                </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-white font-semibold mb-4">Question Palette</h3>
            
            <div className="grid grid-cols-5 gap-2 mb-6">
                {currentSection?.questions.map((q: any, idx: number) => {
                    const isAnswered = answers[q.id] !== undefined;
                    const isCurrent = idx === currentQuestion;
                    return (
                        <button
                            key={idx}
                            onClick={() => setCurrentQuestion(idx)}
                            className={`aspect-square rounded flex items-center justify-center text-sm font-medium transition-all ${
                                isCurrent 
                                ? 'bg-[#2EC866] text-black ring-2 ring-[#2EC866] ring-offset-2 ring-offset-[#161b22]' 
                                : isAnswered
                                    ? 'bg-[#2EC866]/20 text-[#2EC866] border border-[#2EC866]/50'
                                    : 'bg-[#0d1117] text-gray-400 border border-[#30363d] hover:border-gray-500'
                            }`}
                        >
                            {idx + 1}
                        </button>
                    )
                })}
            </div>

            <Card className="bg-[#0d1117] border-[#30363d] p-4 mb-4">
                <h3 className="text-white font-semibold mb-3">Legend</h3>
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded bg-[#2EC866]" />
                        <span className="text-gray-400">Current</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded bg-[#2EC866]/20 border border-[#2EC866]/50" />
                        <span className="text-gray-400">Answered</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded bg-[#0d1117] border border-[#30363d]" />
                        <span className="text-gray-400">Not Visited</span>
                    </div>
                </div>
            </Card>

            <Card className="bg-[#0d1117] border-[#30363d] p-4">
                <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Warnings</span>
                <span className="text-red-500">{warnings}/3</span>
                </div>
                <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-500 p-2">
                    <AlertTitle className="text-xs font-bold flex items-center gap-1">
                        <AlertTriangle className="size-3" /> Warning
                    </AlertTitle>
                    <AlertDescription className="text-[10px] mt-1">
                        Do not switch tabs.
                    </AlertDescription>
                </Alert>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
