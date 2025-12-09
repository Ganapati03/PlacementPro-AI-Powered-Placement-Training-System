import { ArrowLeft, Brain, CheckCircle, BookOpen, Video, FileText, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface AIStudyMentorProps {
  onBack: () => void;
}

export function AIStudyMentor({ onBack }: AIStudyMentorProps) {
  const dailyTasks = [
    { id: 1, task: 'Solve 3 Dynamic Programming problems', completed: true, time: '45 min' },
    { id: 2, task: 'Watch Binary Tree tutorial video', completed: true, time: '30 min' },
    { id: 3, task: 'Practice 10 Aptitude questions', completed: false, time: '20 min' },
    { id: 4, task: 'Review Graph algorithms notes', completed: false, time: '25 min' },
  ];

  const studyPlan = [
    {
      week: 'Week 1',
      topic: 'Arrays & Strings',
      progress: 100,
      status: 'completed',
    },
    {
      week: 'Week 2',
      topic: 'Linked Lists & Stacks',
      progress: 100,
      status: 'completed',
    },
    {
      week: 'Week 3',
      topic: 'Trees & Graphs',
      progress: 75,
      status: 'in-progress',
    },
    {
      week: 'Week 4',
      topic: 'Dynamic Programming',
      progress: 0,
      status: 'upcoming',
    },
  ];

  const suggestedResources = [
    {
      title: 'Dynamic Programming Patterns',
      type: 'Article',
      icon: FileText,
      duration: '15 min read',
      difficulty: 'Medium',
    },
    {
      title: 'Graph Algorithms Masterclass',
      type: 'Video',
      icon: Video,
      duration: '2 hours',
      difficulty: 'Advanced',
    },
    {
      title: 'Top 50 Interview Questions',
      type: 'Practice',
      icon: BookOpen,
      duration: '100 questions',
      difficulty: 'Mixed',
    },
  ];

  const completedTasks = dailyTasks.filter(t => t.completed).length;
  const totalTasks = dailyTasks.length;
  const progressPercentage = (completedTasks / totalTasks) * 100;

  return (
    <div className="min-h-screen bg-[#0d1117]">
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

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Daily Progress */}
        <Card className="bg-[#161b22] border-[#30363d] p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white">Today{"'"}s Progress</h2>
            <Badge className="bg-[#2EC866] text-black">
              {completedTasks}/{totalTasks} Tasks
            </Badge>
          </div>
          <Progress value={progressPercentage} className="h-2 mb-2" />
          <p className="text-gray-400 text-sm">{Math.round(progressPercentage)}% completed</p>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Tasks */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Today{"'"}s Tasks</h2>
              <div className="space-y-3">
                {dailyTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-start gap-3 bg-[#0d1117] border rounded-lg p-4 ${
                      task.completed ? 'border-[#2EC866]/30' : 'border-[#30363d]'
                    }`}
                  >
                    <div className={`size-6 rounded flex items-center justify-center flex-shrink-0 ${
                      task.completed ? 'bg-[#2EC866]' : 'border-2 border-[#30363d]'
                    }`}>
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
            </Card>

            {/* Study Plan */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Personalized Study Plan</h2>
              <div className="space-y-4">
                {studyPlan.map((week) => (
                  <div key={week.week}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-white">{week.week}</span>
                        <span className="text-gray-400">-</span>
                        <span className="text-gray-300">{week.topic}</span>
                      </div>
                      {week.status === 'completed' && (
                        <CheckCircle className="size-5 text-[#2EC866]" />
                      )}
                      {week.status === 'in-progress' && (
                        <Badge className="bg-blue-500 text-white">In Progress</Badge>
                      )}
                      {week.status === 'upcoming' && (
                        <Badge variant="outline" className="border-[#30363d] text-gray-400">
                          Upcoming
                        </Badge>
                      )}
                    </div>
                    <Progress value={week.progress} className="h-2" />
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Insights */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="size-5 text-[#2EC866]" />
                <h3 className="text-white">AI Insights</h3>
              </div>
              <div className="space-y-3">
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-3">
                  <p className="text-gray-300 text-sm">
                    You{"'"}re spending 30% less time on DP problems. Consider allocating more time.
                  </p>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-3">
                  <p className="text-gray-300 text-sm">
                    Your accuracy improved by 15% in graph problems this week!
                  </p>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-3">
                  <p className="text-gray-300 text-sm">
                    Best study time: 9-11 AM based on your performance data.
                  </p>
                </div>
              </div>
            </Card>

            {/* Study Streak */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-white mb-4">Study Streak</h3>
              <div className="text-center mb-4">
                <div className="text-[#2EC866] mb-2">15 Days</div>
                <p className="text-gray-400 text-sm">Keep it up! 5 more days for a milestone.</p>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 21 }).map((_, index) => (
                  <div
                    key={index}
                    className={`aspect-square rounded ${
                      index < 15 ? 'bg-[#2EC866]' : 'bg-[#30363d]'
                    }`}
                  />
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Suggested Resources */}
        <Card className="bg-[#161b22] border-[#30363d] p-6 mt-6">
          <h2 className="text-white mb-4">Suggested Learning Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {suggestedResources.map((resource, index) => (
              <div key={index} className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="p-2 rounded bg-[#2EC866]/10">
                    <resource.icon className="size-5 text-[#2EC866]" />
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
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
