import { ArrowLeft, Brain, CheckCircle, BookOpen, Video, FileText, Clock, Send, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useState, useEffect, useRef } from 'react';
import { dataManager } from '../lib/dataManager';
import { Input } from './ui/input';

interface AIStudyMentorProps {
  onBack: () => void;
}

interface ChatMessage {
    role: 'user' | 'ai';
    content: string;
}

export function AIStudyMentor({ onBack }: AIStudyMentorProps) {
  const [dailyTasks, setDailyTasks] = useState<any[]>([]);
  const [studyPlan, setStudyPlan] = useState<any[]>([]);
  const [suggestedResources, setSuggestedResources] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  
  // Separate loading states
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [loadingResources, setLoadingResources] = useState(true);
  const [loadingInsights, setLoadingInsights] = useState(true);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
      { role: 'ai', content: "Hi! I'm your AI Study Mentor. Ask me anything about your improved study plan or coding problems!" }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load each section independently
    loadTasks();
    loadPlan();
    loadResources();
    loadInsights();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const loadTasks = async () => {
      setLoadingTasks(true);
      try {
        const tasks = await dataManager.getAIDailyTasks();
        if (tasks.length) setDailyTasks(tasks);
        else setDailyTasks([
            { id: 1, task: 'Solve 2 Array Problems', completed: false, time: '30 min' },
            { id: 2, task: 'Read about HashMaps', completed: false, time: '15 min' }
        ]);
      } catch(e) { console.error(e); }
      setLoadingTasks(false);
  };

  const loadPlan = async () => {
      setLoadingPlan(true);
      try {
        const plan = await dataManager.getAIStudyPlan();
        if (plan.length) setStudyPlan(plan);
        else setStudyPlan([
            { week: 'Week 1', topic: 'Arrays & Strings', progress: 0, status: 'upcoming' }
        ]);
      } catch(e) { console.error(e); }
      setLoadingPlan(false);
  };

  const loadResources = async () => {
      setLoadingResources(true);
      try {
        const resources = await dataManager.getAIResources();
        if (resources.length) setSuggestedResources(resources);
        else setSuggestedResources([
            { title: 'Data Structures Guide', type: 'Article', duration: '10 min', difficulty: 'Beginner' }
        ]);
      } catch(e) { console.error(e); }
      setLoadingResources(false);
  };

  const loadInsights = async () => {
      setLoadingInsights(true);
      try {
        const aiInsights = await dataManager.getAIInsights();
        if (aiInsights.length) setInsights(aiInsights);
      } catch(e) { console.error(e); }
      setLoadingInsights(false);
  };

  const handleSendMessage = async () => {
      if (!inputMessage.trim()) return;
      
      const userMsg = inputMessage;
      setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
      setInputMessage('');
      setChatLoading(true);

      const response = await dataManager.chatWithMentor(userMsg);
      
      setChatLoading(false);
      setChatMessages(prev => [...prev, { role: 'ai', content: typeof response === 'string' ? response : JSON.stringify(response) }]);
  };

  const completedTasks = dailyTasks.filter(t => t.completed).length;
  const totalTasks = dailyTasks.length;
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const getIcon = (type: string) => {
      if (type.toLowerCase().includes('video')) return Video;
      if (type.toLowerCase().includes('practice')) return BookOpen;
      return FileText;
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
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
            <div className="flex items-center gap-2">
              <Brain className="size-6 text-[#2EC866]" />
              <h1 className="text-white">AI Study Mentor</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Tasks & Plan */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* Daily Progress */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-white">Today's Progress</h2>
                    <Badge className="bg-[#2EC866] text-black">
                    {completedTasks}/{totalTasks} Tasks
                    </Badge>
                </div>
                <Progress value={progressPercentage} className="h-2 mb-2" />
                <p className="text-gray-400 text-sm">{Math.round(progressPercentage)}% completed</p>
            </Card>

            {/* Daily Tasks */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4 flex items-center gap-2">
                  <span className="bg-[#2EC866]/10 p-1 rounded"><CheckCircle className="size-4 text-[#2EC866]"/></span>
                  Today's AI Tasks
              </h2>
              {loadingTasks ? <div className="text-gray-400 animate-pulse">Loading tasks...</div> : (
              <div className="space-y-3">
                {dailyTasks.map((task, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 bg-[#0d1117] border rounded-lg p-4 ${
                      task.completed ? 'border-[#2EC866]/30' : 'border-[#30363d]'
                    }`}
                  >
                    <div className={`size-6 rounded flex items-center justify-center flex-shrink-0 cursor-pointer ${
                      task.completed ? 'bg-[#2EC866]' : 'border-2 border-[#30363d]'
                    }`} onClick={() => {
                        const newTasks = [...dailyTasks];
                        newTasks[idx].completed = !newTasks[idx].completed;
                        setDailyTasks(newTasks);
                    }}>
                      {task.completed && <CheckCircle className="size-4 text-black" />}
                    </div>
                    <div className="flex-1">
                      <p className={`${task.completed ? 'text-gray-400 line-through' : 'text-white'}`}>
                        {task.task}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="size-3 text-gray-500" />
                        <span className="text-gray-500 text-xs">{task.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </Card>

            {/* Study Plan */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Personalized Study Plan</h2>
              {loadingPlan ? <div className="text-gray-400 animate-pulse">Generating your plan...</div> : (
              <div className="space-y-4">
                {studyPlan.map((week, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-white">{week.week}</span>
                        <span className="text-gray-400">-</span>
                        <span className="text-gray-300">{week.topic}</span>
                      </div>
                      {week.status === 'completed' && <CheckCircle className="size-5 text-[#2EC866]" />}
                      {week.status === 'in-progress' && <Badge className="bg-blue-500 text-white">In Progress</Badge>}
                      {week.status === 'upcoming' && <Badge variant="outline" className="border-[#30363d] text-gray-400">Upcoming</Badge>}
                    </div>
                    <Progress value={week.progress || 0} className="h-2" />
                  </div>
                ))}
              </div>
              )}
            </Card>

            {/* Suggested Resources */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
                <h2 className="text-white mb-4">Recommended Resources</h2>
                {loadingResources ? <div className="text-gray-400 animate-pulse">Searching resources...</div> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {suggestedResources.map((resource, index) => {
                    const Icon = getIcon(resource.type || 'Article');
                    return (
                    <div key={index} className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                        <div className="flex items-start gap-3 mb-3">
                        <div className="p-2 rounded bg-[#2EC866]/10">
                            <Icon className="size-5 text-[#2EC866]" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-white text-sm mb-1">{resource.title}</h3>
                            <div className="flex items-center gap-2">
                            <Badge variant="outline" className="border-[#30363d] text-gray-400 text-xs">
                                {resource.type}
                            </Badge>
                            <Badge variant="outline" className="border-[#30363d] text-gray-400 text-xs">
                                {resource.difficulty}
                            </Badge>
                            </div>
                        </div>
                        </div>
                        <p className="text-gray-400 text-sm mb-3">{resource.duration}</p>
                        <Button variant="outline" size="sm" className="w-full border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                        Start Learning
                        </Button>
                    </div>
                    )})}
                </div>
                )}
            </Card>

        </div>

        {/* Right Column: Chat & Insights */}
        <div className="space-y-6 flex flex-col h-[calc(100vh-140px)] sticky top-[90px]">
            {/* AI Insights */}
            <Card className="bg-[#161b22] border-[#30363d] p-6 shrink-0">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="size-5 text-[#2EC866]" />
                <h3 className="text-white">AI Analysis</h3>
              </div>
              <div className="space-y-3">
                {loadingInsights ? <div className="text-gray-400 text-sm animate-pulse">Analyzing stats...</div> : (
                    insights.length > 0 ? insights.map((insight, idx) => (
                        <div key={idx} className="bg-[#0d1117] border border-[#30363d] rounded p-3">
                            <p className="text-gray-300 text-sm">{insight}</p>
                        </div>
                    )) : (
                        <div className="text-gray-500 text-sm">Analyze more performance to see insights.</div>
                    )
                )}
              </div>
            </Card>

            {/* Chat Interface */}
            <Card className="bg-[#161b22] border-[#30363d] flex flex-col flex-1 overflow-hidden">
                <div className="p-4 border-b border-[#30363d] flex items-center gap-2">
                    <MessageSquare className="size-5 text-[#2EC866]" />
                    <h3 className="text-white font-medium">Chat with Mentor</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
                                msg.role === 'user' 
                                    ? 'bg-[#2EC866] text-black rounded-tr-none' 
                                    : 'bg-[#30363d] text-gray-100 rounded-tl-none'
                            }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {chatLoading && (
                        <div className="flex justify-start">
                            <div className="bg-[#30363d] text-gray-400 rounded-lg p-3 text-sm rounded-tl-none animate-pulse">
                                Thinking...
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                <div className="p-4 border-t border-[#30363d]">
                    <div className="flex gap-2">
                        <Input 
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="Ask for advice..."
                            className="bg-[#0d1117] border-[#30363d] text-white"
                        />
                        <Button size="icon" className="bg-[#2EC866] text-black hover:bg-[#26a356]" onClick={handleSendMessage} disabled={chatLoading}>
                            <Send className="size-4" />
                        </Button>
                    </div>
                </div>
            </Card>
        </div>

      </main>
    </div>
  );
}
