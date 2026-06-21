import { Bell, Code2, BookOpen, Target, Trophy, Brain, FileText, Users, TrendingUp, Calendar, AlertCircle, LogOut, Menu, X, Briefcase, Video, MonitorPlay, User } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { useState, useEffect } from 'react';
import api from '../lib/api';

interface StudentDashboardProps {
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  userRole: 'student' | 'admin' | 'college_admin' | 'company_admin';
}

export function StudentDashboard({ onNavigate, onLogout, userRole }: StudentDashboardProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [dashboardData, setDashboardData] = useState({
      stats: [
        { label: 'Tests Taken', value: '0', icon: FileText, color: 'text-[#2EC866]' },
        { label: 'Weak Topics', value: '0', icon: AlertCircle, color: 'text-orange-500' },
        { label: 'Performance', value: '0%', icon: TrendingUp, color: 'text-[#2EC866]' },
        { label: 'Rank', value: 'NA', icon: Trophy, color: 'text-yellow-500' },
      ],
      weeklyPerformance: [] as any[],
      upcomingExams: [] as any[],
      notifications: [] as any[],
      aiSuggestions: [] as string[]
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await api.get('/dashboard/student');
        
        // Map backend icon strings to Lucide components
        const mappedStats = data.studentStats.map((stat: any) => {
            let IconComponent = FileText;
            if (stat.icon === 'AlertCircle') IconComponent = AlertCircle;
            if (stat.icon === 'TrendingUp') IconComponent = TrendingUp;
            if (stat.icon === 'Trophy') IconComponent = Trophy;
            
            return { ...stat, icon: IconComponent };
        });

        setDashboardData({
            stats: mappedStats,
            weeklyPerformance: data.weeklyPerformance,
            upcomingExams: data.upcomingExams,
            notifications: data.notifications,
            aiSuggestions: data.aiSuggestions
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (userRole === 'student') {
        fetchDashboardData();
    }
  }, [userRole]);

  const navigationItems = userRole === 'admin' ? [
    { label: 'Dashboard', icon: Target, screen: 'dashboard' },
    { label: 'Create Exam', icon: FileText, screen: 'admin-exam-creation' },
    { label: 'Question Generator', icon: Brain, screen: 'question-generator' },
    { label: 'Manual Entry', icon: BookOpen, screen: 'manual-entry' },
    { label: 'Leaderboard', icon: Trophy, screen: 'leaderboard' },
    { label: 'Analytics', icon: TrendingUp, screen: 'analytics' },
  ] : [
    { label: 'Dashboard', icon: Target, screen: 'dashboard' },
    { label: 'My Profile', icon: User, screen: 'profile' },
    { label: 'Coding Practice', icon: Code2, screen: 'coding-practice' },
    { label: 'Aptitude', icon: BookOpen, screen: 'aptitude-practice' },

    { label: 'Mock Tests', icon: FileText, screen: 'mock-test' },
    { label: 'Study Mentor', icon: Brain, screen: 'study-mentor' },
    { label: 'AI Chatbot', icon: Brain, screen: 'chatbot' },
    { label: 'Study Materials', icon: BookOpen, screen: 'study-materials' },
    { label: 'Resume Scanner', icon: FileText, screen: 'resume-scanner' },
    { label: 'Interview Prep', icon: Users, screen: 'interview-prep' },
    { label: 'Job Recommendations', icon: Briefcase, screen: 'job-recommendations' },
    { label: 'AI Mock Interview', icon: Video, screen: 'student-interview-list' },
    { label: 'Exam Portal', icon: MonitorPlay, screen: 'exam-portal' },
    { label: 'Leaderboard', icon: Trophy, screen: 'leaderboard' },
    { label: 'Analytics', icon: TrendingUp, screen: 'analytics' },
  ];

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Code2 className="size-8 text-[#2EC866]" />
            <div>
              <h1 className="text-white">PlacementPro AI</h1>
              <p className="text-gray-400 text-sm">Welcome, Student</p>
            </div>
          </div>
          <div className="flex items-center gap-4">

            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-300 hover:text-white"
              onClick={() => onNavigate('daily-quiz')}
            >
              <Calendar className="size-5" />
              <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 bg-[#2EC866] text-black text-xs">
                1
              </Badge>
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-gray-300 hover:text-white"
                >
                  <Bell className="size-5" />
                  {dashboardData.notifications.filter(n => n.unread).length > 0 && (
                    <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
                      {dashboardData.notifications.filter(n => n.unread).length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 bg-[#161b22] border-[#30363d] p-0" align="end">
                <div className="p-4 border-b border-[#30363d] flex justify-between items-center">
                   <h4 className="font-medium text-white">Notifications</h4>
                   {/* Optional Mark All Read logic here */}
                </div>
                <div className="max-h-80 overflow-y-auto">
                    {dashboardData.notifications.length === 0 ? (
                        <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                    ) : (
                        dashboardData.notifications.map((n, i) => (
                            <div key={i} className={`p-4 border-b border-[#30363d] hover:bg-[#0d1117] ${n.unread ? 'bg-[#0d1117]/50' : ''}`}>
                                <div className="flex gap-3">
                                    <div className={`mt-1.5 size-2 rounded-full flex-shrink-0 ${n.unread ? 'bg-[#2EC866]' : 'bg-transparent'}`} />
                                    <div>
                                        <p className="text-sm text-gray-200">{n.text}</p>
                                        <p className="text-xs text-gray-500 mt-1">{n.time}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              className="text-gray-300 hover:text-white"
            >
              <LogOut className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-gray-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block w-64 bg-[#161b22] border-r border-[#30363d] min-h-[calc(100vh-73px)] p-4 fixed md:relative z-40`}>
          <nav className="space-y-2">
            {navigationItems.map((item) => (
              <Button
                key={item.screen}
                variant="ghost"
                className={`w-full justify-start text-gray-300 hover:text-white hover:bg-[#0d1117] ${
                  item.screen === 'dashboard' ? 'bg-[#0d1117] text-[#2EC866]' : ''
                }`}
                onClick={() => {
                  onNavigate(item.screen);
                  setMobileMenuOpen(false);
                }}
              >
                <item.icon className="size-4 mr-2" />
                {item.label}
              </Button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {dashboardData.stats.map((stat: any) => (
              <Card key={stat.label} className="bg-[#161b22] border-[#30363d] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">{stat.label}</p>
                    <p className={`${stat.color} mt-1`}>{stat.value}</p>
                  </div>
                  <stat.icon className={`size-8 ${stat.color}`} />
                </div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Weekly Performance */}
            <Card className="lg:col-span-2 bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Weekly Performance</h2>
              {loading ? (
                  <div className="h-48 flex items-center justify-center text-gray-400">Loading performance data...</div>
              ) : (
                  <div className="h-64 w-full">
                    {dashboardData.weeklyPerformance.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={dashboardData.weeklyPerformance.map(d => ({
                                    ...d,
                                    coding: Math.round(d.score * 0.6),
                                    aptitude: Math.round(d.score * 0.4)
                                }))}
                                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
                                <XAxis dataKey="day" stroke="#8b949e" />
                                <YAxis stroke="#8b949e" domain={[0, 100]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', color: '#fff' }}
                                    cursor={{fill: 'transparent'}}
                                />
                                <Bar dataKey="coding" stackId="a" fill="#2EC866" name="Coding" />
                                <Bar dataKey="aptitude" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Aptitude" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                            No performance data available yet.
                        </div>
                    )}
                  </div>
              )}
            </Card>

            {/* AI Mentor Suggestions */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="size-5 text-[#2EC866]" />
                <h2 className="text-white">AI Suggestions</h2>
              </div>
              <div className="space-y-3">
                {dashboardData.aiSuggestions.map((suggestion, index) => (
                  <div key={index} className="bg-[#0d1117] border border-[#30363d] rounded p-3">
                    <p className="text-gray-300 text-sm">{suggestion}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Upcoming Exams */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Upcoming Exams</h2>
              <div className="space-y-3">
                {dashboardData.upcomingExams.map((exam, index) => (
                  <div key={index} className="flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-3">
                    <div>
                      <p className="text-white">{exam.title}</p>
                      <p className="text-gray-400 text-sm">{exam.date}</p>
                    </div>
                    <Badge className="bg-[#2EC866] text-black">{exam.type}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Notifications */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Notifications</h2>
              <div className="space-y-3">
                {dashboardData.notifications.map((notification, index) => (
                  <div key={index} className="flex items-start gap-3 bg-[#0d1117] border border-[#30363d] rounded p-3">
                    <div className={`size-2 rounded-full mt-1.5 ${notification.unread ? 'bg-[#2EC866]' : 'bg-gray-600'}`} />
                    <div className="flex-1">
                      <p className="text-gray-300 text-sm">{notification.text}</p>
                      <p className="text-gray-500 text-xs mt-1">{notification.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="bg-[#161b22] border-[#30363d] p-6 mt-6
          ">
            <h2 className="text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button
                onClick={() => onNavigate('daily-quiz')}
                className="bg-[#2EC866] hover:bg-[#26a356] text-black h-24 flex flex-col gap-2"
              >
                <Calendar className="size-6" />
                <span>Daily Quiz</span>
              </Button>
              <Button
                onClick={() => onNavigate('coding-practice')}
                variant="outline"
                className="bg-[#2EC866] border-[#30363d] text-white hover:bg-[#0d1117] h-24 flex flex-col gap-2"
              >
                <Code2 className="size-6" />
                <span>Practice DSA</span>
              </Button>
              <Button
                onClick={() => onNavigate('mock-test')}
                variant="outline"
                className="bg-[#2EC866] border-[#30363d] text-white hover:bg-[#0d1117] h-24 flex flex-col gap-2"
              >
                <FileText className="size-6" />
                <span>Mock Test</span>
              </Button>
              <Button
                onClick={() => onNavigate('analytics')}
                variant="outline"
                className="bg-[#2EC866] border-[#30363d] text-white hover:bg-[#0d1117] h-24 flex flex-col gap-2"
              >
                <TrendingUp className="size-6" />
                <span>View Analytics</span>
              </Button>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
