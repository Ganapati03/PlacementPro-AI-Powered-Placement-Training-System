
import { useState, useEffect } from 'react';
import { Plus, Video, Calendar, Clock, Users, X, Check, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import api from '../lib/api';

export function AdminMockInterviewManager() {
  const [view, setView] = useState<'list' | 'create' | 'attempts'>('list');
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInterview, setSelectedInterview] = useState<any>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domains: '', // Comma separated for input
    duration: 30,
    targetDepartment: '',
    targetYear: ''
  });

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/mock-interviews/admin/list');
      setInterviews(data);
    } catch (error) {
      console.error("Failed to fetch interviews", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        domains: formData.domains.split(',').map(d => d.trim()),
        duration: Number(formData.duration),
        targetAudience: {
          department: formData.targetDepartment ? [formData.targetDepartment] : [],
          year: formData.targetYear ? [formData.targetYear] : []
        },
        proctoringConfig: {
          enableCamera: true,
          trackTabChanges: true
        }
      };

      await api.post('/mock-interviews/create', payload);
      setView('list');
      fetchInterviews();
    } catch (error) {
      console.error("Failed to create interview", error);
      alert("Failed to create interview");
    }
  };

  const handleViewAttempts = (interview: any) => {
    setSelectedInterview(interview);
    setView('attempts');
  };

  if (view === 'create') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-white text-xl font-bold">Create New Mock Interview</h2>
          <Button variant="ghost" onClick={() => setView('list')} className="text-gray-400">Cancel</Button>
        </div>
        <Card className="bg-[#161b22] border-[#30363d] p-6 max-w-2xl">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Title</label>
              <Input 
                value={formData.title} 
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="bg-[#0d1117] border-[#30363d] text-white"
                placeholder="e.g. Senior React Developer Interview"
              />
            </div>
            <div>
                <label className="text-sm text-gray-400 block mb-1">Description</label>
                <Input 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="bg-[#0d1117] border-[#30363d] text-white"
                    placeholder="Brief description of the interview context"
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-sm text-gray-400 block mb-1">Duration (minutes)</label>
                    <Input 
                        type="number"
                        value={formData.duration} 
                        onChange={e => setFormData({...formData, duration: Number(e.target.value)})}
                        className="bg-[#0d1117] border-[#30363d] text-white"
                    />
                </div>
                <div>
                    <label className="text-sm text-gray-400 block mb-1">Domains (comma separated)</label>
                    <Input 
                        value={formData.domains} 
                        onChange={e => setFormData({...formData, domains: e.target.value})}
                        className="bg-[#0d1117] border-[#30363d] text-white"
                        placeholder="React, Frontend, JavaScript"
                    />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="text-sm text-gray-400 block mb-1">Target Department (Optional)</label>
                   <Input 
                        value={formData.targetDepartment} 
                        onChange={e => setFormData({...formData, targetDepartment: e.target.value})}
                        className="bg-[#0d1117] border-[#30363d] text-white"
                        placeholder="CSE, ECE... (Leave empty for all)"
                    />
                </div>
                <div>
                    <label className="text-sm text-gray-400 block mb-1">Target Year (Optional)</label>
                    <Input 
                        value={formData.targetYear} 
                        onChange={e => setFormData({...formData, targetYear: e.target.value})}
                        className="bg-[#0d1117] border-[#30363d] text-white"
                        placeholder="1, 2, 3, 4 (Leave empty for all)"
                    />
                </div>
            </div>

            <Button onClick={handleCreate} className="w-full bg-[#2EC866] text-black hover:bg-[#26a356] mt-4">
              Publish Interview
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (view === 'attempts') {
      return (
          <InterviewAttempts interview={selectedInterview} onBack={() => setView('list')} />
      );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-white text-xl font-bold flex items-center gap-2">
            <Video className="size-6 text-[#2EC866]" />
            Mock Interviews
          </h2>
          <p className="text-gray-400 text-sm">Manage AI-driven mock interviews for your students</p>
        </div>
        <Button onClick={() => setView('create')} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
          <Plus className="size-4 mr-2" />
          Create Interview
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
            <div className="text-white">Loading...</div>
        ) : interviews.length === 0 ? (
            <div className="text-gray-400 col-span-3 text-center py-10">No interviews created yet.</div>
        ) : (
            interviews.map((interview) => (
                <Card key={interview._id} className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-all">
                   <div className="flex justify-between items-start mb-4">
                       <Badge variant="outline" className="border-[#30363d] text-[#2EC866]">
                           {interview.status}
                       </Badge>
                       <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white" onClick={() => handleViewAttempts(interview)}>
                              <Eye className="size-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-900/20" 
                            onClick={async () => {
                              if (window.confirm(`Are you sure you want to delete "${interview.title}"? This cannot be undone.`)) {
                                try {
                                  await api.delete(`/mock-interviews/${interview._id}`);
                                  fetchInterviews();
                                } catch (e) {
                                  console.error("Delete failed", e);
                                  alert("Failed to delete interview");
                                }
                              }
                            }}
                          >
                              <X className="size-4" />
                          </Button>
                       </div>
                   </div>
                   <h3 className="text-white font-semibold text-lg mb-2">{interview.title}</h3>
                   <div className="flex flex-wrap gap-2 mb-4">
                       {interview.domains.map((d: string) => (
                           <Badge key={d} variant="secondary" className="bg-[#0d1117] text-gray-300">
                               {d}
                           </Badge>
                       ))}
                   </div>
                   <div className="text-sm text-gray-400 space-y-2">
                       <div className="flex items-center gap-2">
                           <Clock className="size-4" />
                           {interview.duration} mins
                       </div>
                       <div className="flex items-center gap-2">
                           <Users className="size-4" />
                           {interview.targetAudience?.department?.length ? interview.targetAudience.department.join(', ') : 'All Depts'}
                       </div>
                   </div>
                </Card>
            ))
        )}
      </div>
    </div>
  );
}

function InterviewAttempts({ interview, onBack }: { interview: any, onBack: () => void }) {
    // Placeholder for attempts list
    // In real impl, fetch attempts by interview ID
    return (
        <div className="space-y-6">
             <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={onBack} className="text-gray-400">Back</Button>
                <h2 className="text-white text-xl font-bold">{interview.title} - Attempts</h2>
             </div>
             <Card className="bg-[#161b22] border-[#30363d] p-6">
                 <div className="text-center text-gray-400 py-10">
                     Feature to view student attempts and AI reports coming next.
                 </div>
             </Card>
        </div>
    )
}
