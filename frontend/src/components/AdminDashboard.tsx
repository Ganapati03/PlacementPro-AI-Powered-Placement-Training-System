import { 
  LayoutDashboard, Users, FileText, BarChart2, Settings, 
  LogOut, Plus, Search, Bell, GraduationCap, Briefcase, Layers, Trophy, Video, Shield, Clock, Mail 
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { useState, useEffect } from 'react';
import { AdminContentManager } from './AdminContentManager';
import { AdminLeaderboard } from './AdminLeaderboard';
import { AdminCheatDetection } from './AdminCheatDetection';
import { EmailTemplateManager } from './EmailTemplateManager';
import { CollegeBatchManagement } from './CollegeBatchManagement';
import { CollegeStudentList } from './CollegeStudentList';
import { EmailComposer } from './EmailComposer';
import { AdminMockInterviewManager } from './AdminMockInterviewManager';
import { AdminAnalytics } from './AdminAnalytics';
import api from '../lib/api';

interface AdminDashboardProps {
  onNavigate: (screen: string) => void;
  onLogout: () => void;
}

export function AdminDashboard({ onNavigate, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [headerTitle, setHeaderTitle] = useState('Admin Portal');

  // Email Composer State
  const [emailComposerOpen, setEmailComposerOpen] = useState(false);
  const [emailRecipients, setEmailRecipients] = useState<any[]>([]);
  const [emailRecipientNames, setEmailRecipientNames] = useState<string[]>([]);
  const [initialTemplateName, setInitialTemplateName] = useState<string>('');

  const [stats, setStats] = useState([
      { label: 'Total Students', value: '...', change: '+0%', icon: Users, color: 'text-blue-500' },
      { label: 'Active Tests', value: '...', change: 'Live Now', icon: FileText, color: 'text-[#2EC866]' },
      { label: 'Placement Rate', value: '76%', change: '+5%', icon: Briefcase, color: 'text-purple-500' },
      { label: 'Avg. Attendance', value: '92%', change: '-1%', icon: GraduationCap, color: 'text-orange-500' },
  ]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [activeExams, setActiveExams] = useState<any[]>([]);

  useEffect(() => {
      try {
          const userStr = localStorage.getItem('user');
          if (userStr) {
              const user = JSON.parse(userStr);
              if (user.role === 'college_admin' && (user.collegeName || user.college?.name)) {
                  setHeaderTitle(user.collegeName || user.college.name);
              } else if (user.role === 'company_admin' && (user.companyName || user.company?.name)) {
                  setHeaderTitle(user.companyName || user.company.name);
              }
          }
      } catch (e) {
          console.error("Error reading user from storage", e);
      }
  }, []);

  useEffect(() => {
      const fetchStats = async () => {
          try {
              const { data } = await api.get('/admin/dashboard');
              setStats(prev => [
                  { ...prev[0], value: data.studentCount || '0' },
                  { ...prev[1], value: data.testsTaken || '0' },
                  { ...prev[2], value: `${data.placementRate || 0}%`, change: 'Based on Status' },
                  { ...prev[3], value: `${data.participationRate || 0}%`, change: 'Active Students' }
              ]);
          } catch (err) {
              console.error("Failed to fetch admin stats", err);
          }
      };
      
      const fetchExams = async () => {
        try {
            const { data } = await api.get('/mock-tests');
            setActiveExams(data);
        } catch (error) {
            console.error("Failed to fetch exams", error);
        }
      };

      fetchStats();
      fetchExams();
  }, []);

  const handleNotifyExam = async (exam: any) => {
    try {
         const target = exam.targetAudience || { department: 'all', year: 'all' };
         
         const params: any = {};
         if (target.department && target.department !== 'all') params.department = target.department;
         if (target.year && target.year !== 'all') params.year = target.year;
         
         const res = await api.get('/college/students', { params });
         
         if (!res.data || !Array.isArray(res.data)) {
             alert("Failed to retrieve student list");
             return;
         }
         
         
         const recipients = res.data
             .filter((s: any) => s.email && s.email.trim() !== '')
             .map((s: any) => ({
                 email: s.email,
                 name: s.name,
                 department: s.department,
                 batch: s.batch
             }));
         
         if (recipients.length === 0) {
             alert(`No students found for ${target.department === 'all' ? 'All Departments' : target.department} - Year ${target.year === 'all' ? 'All' : target.year}`);
             return;
         }

         setEmailRecipients(recipients);
         setEmailRecipientNames([`Candidates for ${exam.title}`]);
         setInitialTemplateName("Exam Schedule Notification");
         setEmailComposerOpen(true);
         
    } catch (error) {
        console.error("Error fetching students for exam notification:", error);
        alert("Failed to prepare notification");
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col">
        <div className="p-6 border-b border-[#30363d]">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded bg-[#2EC866] flex items-center justify-center font-bold text-black uppercase">
              {headerTitle ? headerTitle.charAt(0) : 'A'}
            </div>
            <span className="text-white font-bold text-lg line-clamp-1" title={headerTitle}>
              {headerTitle}
            </span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'students', icon: Users, label: 'Students & Batches' },
            { id: 'exams', icon: FileText, label: 'Exams & Tests' },
            { id: 'cheat-detection', icon: Shield, label: 'Cheat Detection' },
            { id: 'interviews', icon: Video, label: 'Interviews' },
            { id: 'content', icon: Layers, label: 'Content Management' },
            { id: 'analytics', icon: BarChart2, label: 'Analytics' },
            { id: 'leaderboard', icon: Trophy, label: 'Leaderboard' },
            { id: 'jobs', icon: Briefcase, label: 'Jobs' },
            { id: 'templates', icon: Mail, label: 'Email Templates' },
            { id: 'settings', icon: Settings, label: 'Settings' }
          ].map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${activeTab === item.id ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon className="size-5 mr-3" />
              {item.label}
            </Button>
          ))}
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
        <header className="bg-[#161b22] border-b border-[#30363d] p-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
               <h1 className="text-white text-xl font-semibold capitalize">{headerTitle}</h1>
               <span className="text-gray-500">/</span>
               <span className="text-gray-400 text-lg capitalize">{activeTab.replace('-', ' ')}</span>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
               <div className="bg-gradient-to-r from-[#161b22] to-[#2EC866]/5 border border-[#30363d] p-6 rounded-lg">
                  <h2 className="text-2xl font-bold text-white mb-1">Welcome to {headerTitle}</h2>
                  <p className="text-gray-400">Here's what's happening in your placement ecosystem today.</p>
               </div>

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
                <Card className="lg:col-span-2 bg-[#161b22] border-[#30363d] p-6">
                  <h2 className="text-white font-semibold mb-4">Recent Activity</h2>
                  <div className="text-gray-400 text-sm text-center py-8">No recent activity to show.</div>
                </Card>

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
                      <BarChart2 className="size-4 mr-2" />
                      Download Reports
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
             <StudentsManagement />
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
                          No active exams found. Create one to get started.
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
                                      {exam.targetAudience ? (
                                          <span>
                                              {exam.targetAudience.department === 'all' ? 'All Depts' : exam.targetAudience.department} 
                                              {' - '}
                                              {exam.targetAudience.year === 'all' ? 'All Years' : `Year ${exam.targetAudience.year}`}
                                          </span>
                                      ) : 'All Depts'}
                                  </div>
                              </div>
                              <div className="flex gap-2">
                                  <Button className="flex-1 bg-[#0d1117] border border-[#30363d] text-white hover:bg-[#1f2937]">
                                      Edit
                                  </Button>
                                  <Button 
                                      className="flex-1 bg-[#2EC866]/10 text-[#2EC866] hover:bg-[#2EC866]/20"
                                      onClick={() => handleNotifyExam(exam)}
                                  >
                                      Notify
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
             <AdminMockInterviewManager />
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

          {activeTab === 'templates' && (
              <div className="space-y-6">
                  <h2 className="text-white text-xl font-semibold mb-4">Email Template Management</h2>
                  <EmailTemplateManager />
              </div>
          )}

          {activeTab === 'jobs' && (
              <div className="space-y-6">
                  <h2 className="text-white text-xl font-semibold mb-4">Posted Jobs & Internships</h2>
                  <JobsList />
              </div>
          )}

          {activeTab === 'analytics' && (
              <AdminAnalytics />
          )}

          <EmailComposer
              open={emailComposerOpen}
              onClose={() => {
                  setEmailComposerOpen(false);
                  setEmailRecipients([]);
                  setInitialTemplateName('');
              }}
              recipients={emailRecipients}
              recipientNames={emailRecipientNames}
              initialTemplateName={initialTemplateName}
          />
        </div>
      </main>
    </div>
  );
}

function StudentsManagement() {
    const [subTab, setSubTab] = useState<'list' | 'batches'>('list');

    return (
        <div className="space-y-6">
            <div className="flex gap-2 border-b border-[#30363d]">
                <Button
                    variant={subTab === 'list' ? 'secondary' : 'ghost'}
                    className={`${subTab === 'list' ? 'bg-[#2EC866]/10 text-[#2EC866] border-b-2 border-[#2EC866] rounded-b-none' : 'text-gray-400 hover:text-white'}`}
                    onClick={() => setSubTab('list')}
                >
                    <Users className="size-4 mr-2" />
                    Students List
                </Button>
                <Button
                    variant={subTab === 'batches' ? 'secondary' : 'ghost'}
                    className={`${subTab === 'batches' ? 'bg-[#2EC866]/10 text-[#2EC866] border-b-2 border-[#2EC866] rounded-b-none' : 'text-gray-400 hover:text-white'}`}
                    onClick={() => setSubTab('batches')}
                >
                    <GraduationCap className="size-4 mr-2" />
                    Batch Management
                </Button>
            </div>

            {subTab === 'list' && (
                <div>
                    <h2 className="text-white text-xl font-semibold mb-4">Registered Students</h2>
                    <CollegeStudentList />
                </div>
            )}

            {subTab === 'batches' && (
                <div>
                    <CollegeBatchManagement />
                </div>
            )}
        </div>
    );
}

function JobsList() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const { data } = await api.get('/jobs');
                setJobs(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    if (loading) return <div className="text-white">Loading jobs...</div>;

    return (
        <div className="grid gap-4">
            {jobs.length === 0 ? (
                <div className="text-gray-400">No jobs posted yet.</div>
            ) : (
                jobs.map((job) => (
                    <Card key={job._id} className="bg-[#161b22] border-[#30363d] p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-xl text-white font-semibold">{job.role}</h3>
                                <p className="text-[#2EC866]">{job.company}</p>
                                <div className="flex gap-4 mt-2 text-sm text-gray-400">
                                    <span>📍 {job.location}</span>
                                    <span>💰 {job.salary}</span>
                                    <span>📅 Posted: {new Date(job.posted).toLocaleDateString()}</span>
                                </div>
                                <div className="flex gap-2 mt-3">
                                    {(job.skills || []).map((skill:string) => (
                                        <Badge key={skill} variant="outline" className="border-[#30363d] text-gray-400">{skill}</Badge>
                                    ))}
                                </div>
                            </div>
                            <Badge className={job.status === 'closed' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}>
                                {job.status || 'Active'}
                            </Badge>
                        </div>
                    </Card>
                ))
            )}
        </div>
    );
}
