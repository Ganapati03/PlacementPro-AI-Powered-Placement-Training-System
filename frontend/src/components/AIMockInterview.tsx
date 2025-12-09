import { ArrowLeft, Mic, Video, VideoOff, MicOff, Play, Square, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useState, useEffect } from 'react';

interface AIMockInterviewProps {
  onBack: () => void;
}

export function AIMockInterview({ onBack }: AIMockInterviewProps) {
  const [isStarted, setIsStarted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timer, setTimer] = useState(0);

  const questions = [
    "Tell me about yourself and your background.",
    "What are your greatest strengths and weaknesses?",
    "Describe a challenging project you worked on.",
    "Where do you see yourself in 5 years?",
    "Why do you want to join our company?"
  ];

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    } else {
      setTimer(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsStarted(true);
    setIsRecording(true);
  };

  const handleNext = () => {
    setIsRecording(false);
    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(prev => prev + 1);
        setIsRecording(true);
      }, 1000);
    } else {
      setShowFeedback(true);
    }
  };

  const handleStop = () => {
    setIsRecording(false);
    setShowFeedback(true);
  };

  if (showFeedback) {
    return (
      <div className="min-h-screen bg-[#0d1117]">
        <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack} className="text-gray-300 hover:text-white">
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Interview Feedback</h1>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-6">
          <Card className="bg-[#161b22] border-[#30363d] p-8 mb-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center size-24 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] mb-4">
                <span className="text-3xl font-bold text-[#2EC866]">85%</span>
              </div>
              <h2 className="text-white text-2xl font-bold">Great Performance!</h2>
              <p className="text-gray-400 mt-2">You showed confidence and good communication skills.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-white font-semibold">Detailed Analysis</h3>
                <div className="space-y-3">
                  <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d]">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Fluency</span>
                      <span className="text-[#2EC866]">90%</span>
                    </div>
                    <Progress value={90} className="h-2 bg-[#161b22]" />
                  </div>
                  <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d]">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Confidence</span>
                      <span className="text-[#2EC866]">85%</span>
                    </div>
                    <Progress value={85} className="h-2 bg-[#161b22]" />
                  </div>
                  <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d]">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-300">Body Language</span>
                      <span className="text-yellow-500">75%</span>
                    </div>
                    <Progress value={75} className="h-2 bg-[#161b22]" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-white font-semibold">AI Suggestions</h3>
                <div className="space-y-3">
                  <div className="flex gap-3 bg-[#2EC866]/10 p-3 rounded border border-[#2EC866]/20">
                    <CheckCircle className="size-5 text-[#2EC866] flex-shrink-0" />
                    <p className="text-sm text-gray-300">Good eye contact maintained throughout the session.</p>
                  </div>
                  <div className="flex gap-3 bg-yellow-500/10 p-3 rounded border border-yellow-500/20">
                    <AlertCircle className="size-5 text-yellow-500 flex-shrink-0" />
                    <p className="text-sm text-gray-300">Try to reduce filler words like "um" and "uh".</p>
                  </div>
                  <div className="flex gap-3 bg-blue-500/10 p-3 rounded border border-blue-500/20">
                    <AlertCircle className="size-5 text-blue-500 flex-shrink-0" />
                    <p className="text-sm text-gray-300">Expand more on your project challenges using the STAR method.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-4">
              <Button onClick={() => setShowFeedback(false)} variant="outline" className="border-[#30363d] text-gray-300">
                Retry Interview
              </Button>
              <Button onClick={onBack} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                Back to Dashboard
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      <header className="bg-[#161b22] border-b border-[#30363d] p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="text-gray-300 hover:text-white">
              <ArrowLeft className="size-5" />
            </Button>
            <h1 className="text-white font-semibold">AI Mock Interview</h1>
          </div>
          {isStarted && (
            <div className="flex items-center gap-2">
              <div className="size-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-500 font-mono">{formatTime(timer)}</span>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 flex flex-col lg:flex-row gap-6">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-[#30363d] shadow-2xl">
            {cameraOn ? (
              <div className="absolute inset-0 bg-[#1a1f2e] flex items-center justify-center">
                <div className="text-center">
                  <div className="size-20 bg-[#2EC866]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="size-10 text-[#2EC866]" />
                  </div>
                  <p className="text-gray-500">Camera Feed Simulation</p>
                </div>
                {/* Overlay for AI Avatar */}
                <div className="absolute top-4 right-4 w-32 h-24 bg-[#0d1117] border border-[#30363d] rounded-lg flex items-center justify-center">
                  <p className="text-xs text-gray-500">AI Interviewer</p>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0d1117]">
                <VideoOff className="size-12 text-gray-600" />
              </div>
            )}
            
            {/* Controls Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-center gap-4">
              <Button
                variant="secondary"
                size="icon"
                className={`rounded-full ${!micOn ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
                onClick={() => setMicOn(!micOn)}
              >
                {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className={`rounded-full ${!cameraOn ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
                onClick={() => setCameraOn(!cameraOn)}
              >
                {cameraOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
              </Button>
            </div>
          </div>

          {/* Question Area */}
          <Card className="bg-[#161b22] border-[#30363d] p-6 flex-1">
            {!isStarted ? (
              <div className="text-center py-8">
                <h2 className="text-white text-xl mb-4">Ready for your interview?</h2>
                <p className="text-gray-400 mb-6">
                  The AI will ask you a series of questions. Make sure your camera and microphone are working.
                </p>
                <Button onClick={handleStart} className="bg-[#2EC866] text-black hover:bg-[#26a356] px-8">
                  Start Interview
                </Button>
              </div>
            ) : (
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Badge variant="outline" className="border-[#30363d] text-[#2EC866]">
                      Question {currentQuestion + 1} of {questions.length}
                    </Badge>
                    <Badge variant="outline" className="border-[#30363d] text-gray-400">
                      Behavioral
                    </Badge>
                  </div>
                  <h2 className="text-white text-2xl font-medium mb-6">
                    {questions[currentQuestion]}
                  </h2>
                </div>
                
                <div className="flex justify-between items-center mt-auto">
                  <div className="flex items-center gap-2">
                    <div className={`size-3 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
                    <span className="text-gray-400 text-sm">
                      {isRecording ? 'Listening...' : 'Paused'}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={handleStop} className="border-red-500/50 text-red-500 hover:bg-red-500/10">
                      <Square className="size-4 mr-2" />
                      End Interview
                    </Button>
                    <Button onClick={handleNext} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                      Next Question
                      <Play className="size-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 space-y-4">
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <h3 className="text-white font-semibold mb-3">Live Analysis</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Speaking Pace</span>
                  <span className="text-[#2EC866]">Normal</span>
                </div>
                <Progress value={60} className="h-1.5 bg-[#0d1117]" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Voice Clarity</span>
                  <span className="text-[#2EC866]">High</span>
                </div>
                <Progress value={85} className="h-1.5 bg-[#0d1117]" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Eye Contact</span>
                  <span className="text-yellow-500">Moderate</span>
                </div>
                <Progress value={45} className="h-1.5 bg-[#0d1117]" />
              </div>
            </div>
          </Card>

          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <h3 className="text-white font-semibold mb-3">Tips</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Speak clearly and slowly
              </li>
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Look at the camera
              </li>
              <li className="flex gap-2">
                <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0" />
                Use specific examples
              </li>
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
