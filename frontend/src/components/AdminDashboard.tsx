import { 
    LayoutDashboard, Users, FileText, BarChart2, Settings, 
    LogOut, Plus, Search, Bell, GraduationCap, Briefcase, Layers, Trophy, Shield, Video, Clock 
  } from 'lucide-react';
  import { Button } from './ui/button';
  import { Card } from './ui/card';
  import { Input } from './ui/input';
  import { Badge } from './ui/badge';
  import { useState, useEffect } from 'react';
  import { AdminContentManager } from './AdminContentManager';
  import { AdminLeaderboard } from './AdminLeaderboard';
  import { AdminCheatDetection } from './AdminCheatDetection';
  import { AdminStudentsList } from './AdminStudentsList';
  import api from '../lib/api';
  
  interface AdminDashboardProps {
    onNavigate: (screen: string) => void;
    onLogout: () => void;
  }
  
  export function AdminDashboard({ onNavigate, onLogout }: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState([
        { label: 'Total Students', value: '...', change: '+0%', icon: Users, color: 'text-blue-500' },
        { label: 'Active Tests', value: '...', change: 'Live Now', icon: FileText, color: 'text-[#2EC866]' },
        { label: 'Placement Rate', value: '76%', change: '+5%', icon: Briefcase, color: 'text-purple-500' },
        { label: 'Avg. Attendance', value: '92%', change: '-1%', icon: GraduationCap, color: 'text-orange-500' },
    ]);
    const [activeExams, setActiveExams] = useState<any[]>([]);
  
    useEffect(() => {
        // Fetch Admin Stats
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/admin/dashboard');
                setStats(prev => [
                    { ...prev[0], value: data.studentCount || '0' },
                    { ...prev[1], value: data.testsTaken || '0' }, // This logic might need adjustment if "Active Tests" means currently running
                    prev[2],
                    prev[3]
                ]);
            } catch (err) {
                console.error("Failed to fetch admin stats", err);
            }
        };
        fetchStats();
    }, []);

    useEffect(() => {
        if (activeTab === 'exams') {
            const fetchExams = async () => {
                try {
                    const { data } = await api.get('/mock-tests');
                    setActiveExams(data);
                } catch (error) {
                    console.error("Failed to fetch exams", error);
                }
            };
            fetchExams();
        }
    }, [activeTab]);
  
    const recentActivities = [
      { user: 'John Doe', action: 'completed Mock Test 3', time: '2 mins ago', score: '85%' },
      { user: 'Sarah Smith', action: 'uploaded resume', time: '15 mins ago', score: 'ATS: 92' },
      { user: 'Admin', action: 'created new coding challenge', time: '1 hour ago', score: '-' },
      { user: 'Batch A', action: 'started Aptitude Assessment', time: '2 hours ago', score: 'Live' },
    ];
  
    return (
      <div className="min-h-screen bg-[#0d1117] flex">
        {/* Sidebar */}
        <aside className="w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col">
          <div className="p-6 border-b border-[#30363d]">
            <div className="flex items-center gap-3">
              <div className="size-8 rounded bg-[#2EC866] flex items-center justify-center font-bold text-black">
                AV
              </div>
              <span className="text-white font-bold text-lg">Admin Portal</span>
            </div>
          </div>
  
          <nav className="flex-1 p-4 space-y-2">
            <Button
              variant={activeTab === 'overview' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'overview' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard className="size-5 mr-3" />
              Overview
            </Button>
            <Button
              variant={activeTab === 'students' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'students' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('students')}
            >
              <Users className="size-5 mr-3" />
              Students & Batches
            </Button>
            <Button
              variant={activeTab === 'exams' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'exams' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('exams')}
            >
              <FileText className="size-5 mr-3" />
              Exams & Tests
            </Button>
            <Button
              variant={activeTab === 'cheat-detection' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'cheat-detection' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('cheat-detection')}
            >
              <Shield className="size-5 mr-3" />
              Cheat Detection
            </Button>
            <Button
              variant={activeTab === 'interviews' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'interviews' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('interviews')}
            >
              <Video className="size-5 mr-3" />
              Interviews
            </Button>
            <Button
              variant={activeTab === 'content' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'content' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('content')}
            >
              <Layers className="size-5 mr-3" />
              Content Management
            </Button>
            <Button
                variant={activeTab === 'leaderboard' ? 'secondary' : 'ghost'}
                className={`w-full justify-start ${activeTab === 'leaderboard' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setActiveTab('leaderboard')}
              >
                <Trophy className="size-5 mr-3" />
                Leaderboard
              </Button>
            <Button
              variant={activeTab === 'settings' ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === 'settings' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings className="size-5 mr-3" />
              Settings
            </Button>
          </nav>
  
          <div className="p-4 border-t border-[#30363d]">
            <Button variant="ghost" className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={onLogout}>
              <LogOut className="size-5 mr-3" />
              Logout
            </Button>
          </div>
        </aside>
  
        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-[#161b22] border-b border-[#30363d] p-4 flex items-center justify-between">
            <h1 className="text-white text-xl font-semibold capitalize">{activeTab}</h1>
            <div className="flex items-center gap-4">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder="Search..."
                  className="pl-10 bg-[#0d1117] border-[#30363d] text-white h-9"
                />
              </div>
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <Bell className="size-5" />
              </Button>
              <div className="size-8 rounded-full bg-gray-700 border border-gray-600" />
            </div>
          </header>
  
          {/* Content Area */}
          <div className="flex-1 p-6 overflow-auto">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map((stat, index) => (
                    <Card key={index} className="bg-[#161b22] border-[#30363d] p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-gray-400 text-sm">{stat.label}</p>
                          <h3 className="text-white text-2xl font-bold mt-1">{stat.value}</h3>
                          <span className={`text-xs ${stat.change.includes('+') ? 'text-[#2EC866]' : stat.change.includes('-') ? 'text-red-500' : 'text-blue-500'}`}>
                            {stat.change}
                          </span>
                        </div>
                        <div className={`p-2 rounded bg-[#0d1117] ${stat.color}`}>
                          <stat.icon className="size-5" />
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
  
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recent Activity */}
                  <Card className="lg:col-span-2 bg-[#161b22] border-[#30363d] p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-white font-semibold">Recent Activity</h2>
                      <Button variant="ghost" size="sm" className="text-[#2EC866]">View All</Button>
                    </div>
                    <div className="space-y-4">
                      {recentActivities.map((activity, index) => (
                        <div key={index} className="flex items-center justify-between border-b border-[#30363d] pb-4 last:border-0 last:pb-0">
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-white">
                              {activity.user.charAt(0)}
                            </div>
                            <div>
                              <p className="text-white text-sm">
                                <span className="font-semibold">{activity.user}</span> {activity.action}
                              </p>
                              <p className="text-gray-500 text-xs">{activity.time}</p>
                            </div>
                          </div>
                          {activity.score !== '-' && (
                            <Badge variant="outline" className="border-[#30363d] text-[#2EC866]">
                              {activity.score}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
  
                  {/* Quick Actions */}
                  <Card className="bg-[#161b22] border-[#30363d] p-6">
                    <h2 className="text-white font-semibold mb-6">Quick Actions</h2>
                    <div className="space-y-3">
                      <Button 
                        className="w-full justify-start bg-[#2EC866] text-black hover:bg-[#26a356]"
                        onClick={() => onNavigate('admin-exam-creation')}
                      >
                        <Plus className="size-4 mr-2" />
                        Create New Test
                      </Button>
                      <Button className="w-full justify-start bg-[#0d1117] text-white hover:bg-[#1f2937] border border-[#30363d]">
                        <Users className="size-4 mr-2" />
                        Add Student Batch
                      </Button>
                      <Button className="w-full justify-start bg-[#0d1117] text-white hover:bg-[#1f2937] border border-[#30363d]">
                        <FileText className="size-4 mr-2" />
                        Upload Question Bank
                      </Button>
                      <Button className="w-full justify-start bg-[#0d1117] text-white hover:bg-[#1f2937] border border-[#30363d]">
                        <BarChart2 className="size-4 mr-2" />
                        Download Reports
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>
            )}
            {activeTab === 'students' && (
               <div className="space-y-4">
                   <h2 className="text-white text-xl font-semibold mb-4">Registered Students</h2>
                   <AdminStudentsList />
               </div>
            )}

            {activeTab === 'exams' && (
               <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-white text-xl font-semibold">Active Examinations & Tests</h2>
                    <Button 
                        className="bg-[#2EC866] text-black hover:bg-[#26a356]"
                        onClick={() => onNavigate('admin-exam-creation')}
                    >
                        <Plus className="size-4 mr-2" />
                        Create New Exam
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeExams.length === 0 ? (
                        <div className="col-span-3 text-center text-gray-400 py-12 bg-[#161b22] rounded-lg border border-[#30363d]">
                            No active exams found. create one to get started.
                        </div>
                    ) : (
                        activeExams.map((exam) => (
                             <Card key={exam._id} className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-3 bg-[#2EC866]/10 rounded-lg group-hover:bg-[#2EC866]/20 transition-colors">
                                        <FileText className="size-6 text-[#2EC866]" />
                                    </div>
                                    <Badge variant="outline" className="border-[#30363d] text-gray-300">
                                        {exam.type}
                                    </Badge>
                                </div>
                                <h3 className="text-white font-semibold text-lg mb-2">{exam.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                                    <div className="flex items-center gap-1">
                                        <Clock className="size-4" />
                                        {exam.duration} mins
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Users className="size-4" />
                                        All Depts
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button className="flex-1 bg-[#0d1117] border border-[#30363d] text-white hover:bg-[#1f2937]">
                                        Edit
                                    </Button>
                                    <Button className="flex-1 bg-[#2EC866]/10 text-[#2EC866] hover:bg-[#2EC866]/20">
                                        Monitor
                                    </Button>
                                </div>
                             </Card>
                        ))
                    )}
                  </div>
               </div>
            )}
  
            {activeTab === 'leaderboard' && (
              <AdminLeaderboard />
            )}
  
            {activeTab === 'cheat-detection' && (
              <AdminCheatDetection />
            )}
  
            {activeTab === 'interviews' && (
               <div className="text-center py-12">
                <Video className="size-16 text-gray-600 mx-auto mb-4" />
                <h2 className="text-white text-xl">AI Mock Interview Management</h2>
                <p className="text-gray-400">Review student interview attempts and AI feedback.</p>
              </div>
            )}
  
            {activeTab === 'content' && (
              <AdminContentManager />
            )}
  
            {activeTab === 'settings' && (
               <div className="text-center py-12">
                <Settings className="size-16 text-gray-600 mx-auto mb-4" />
                <h2 className="text-white text-xl">Settings</h2>
                <p className="text-gray-400">System configurations and preferences.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }
