import { Shield, AlertTriangle, Eye, Activity, UserX, Copy, Monitor, Search, Filter, Ban, CheckCircle } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useState, useEffect } from 'react';
import api from '../lib/api';

export function AdminCheatDetection() {
  const [filter, setFilter] = useState('all');
  const [cheatLogs, setCheatLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
        try {
            const { data } = await api.get('/admin/cheat-reports');
            // Transform data: flatten logs array. Each log entry in DB has an array of logs.
            // We want to display each incident or the aggregate. The UI seems to show individual incidents or summary.
            // Let's map each "ProctorLog" document to a row, showing the most recent or highest severity.
            // OR we can expand them. For now, let's show one row per Student-Exam session.
            
            const formatted = data.map((entry: any) => ({
                id: entry._id,
                student: entry.student?.name || 'Unknown Student',
                exam: entry.examId?.title || 'Unknown Exam',
                type: entry.logs.length > 0 ? entry.logs[entry.logs.length - 1].action : 'Multiple',
                severity: entry.overallCheatScore > 50 ? 'Critical' : entry.overallCheatScore > 20 ? 'High' : 'Medium',
                time: new Date(entry.updatedAt || entry.createdAt).toLocaleTimeString(),
                count: entry.logs.length,
                status: 'Pending'
            }));
            setCheatLogs(formatted);
        } catch (error) {
            console.error("Failed to fetch cheat reports", error);
        } finally {
            setLoading(false);
        }
    };
    fetchLogs();
  }, []);

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  if (loading) return <div className="text-white p-6">Loading reports...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-white text-xl font-bold flex items-center gap-2">
             <Shield className="size-6 text-red-500" />
             Cheat Detection & Proctoring
           </h2>
           <p className="text-gray-400 text-sm">Monitor live exams and review violation logs</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="border-red-500/20 text-red-400 hover:bg-red-500/10">
                <Activity className="size-4 mr-2" /> Live Proctoring Dashboard
            </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#161b22] border-[#30363d] p-4 flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-lg">
                <AlertTriangle className="size-6 text-red-500" />
            </div>
            <div>
                <div className="text-2xl font-bold text-white">
                    {cheatLogs.filter(l => l.severity === 'Critical').length}
                </div>
                <div className="text-xs text-gray-400">Critical Violations</div>
            </div>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d] p-4 flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 rounded-lg">
                <Eye className="size-6 text-orange-500" />
            </div>
            <div>
                <div className="text-2xl font-bold text-white">
                     {cheatLogs.filter(l => l.severity === 'High' || l.severity === 'Medium').length}
                </div>
                <div className="text-xs text-gray-400">Suspicious Activities</div>
            </div>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d] p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-lg">
                <Monitor className="size-6 text-blue-500" />
            </div>
            <div>
                <div className="text-2xl font-bold text-white">8</div>
                <div className="text-xs text-gray-400">Active Exams</div>
            </div>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d] p-4 flex items-center gap-4">
            <div className="p-3 bg-green-500/10 rounded-lg">
                <CheckCircle className="size-6 text-green-500" />
            </div>
            <div>
                <div className="text-2xl font-bold text-white">98%</div>
                <div className="text-xs text-gray-400">Clean Exam Rate</div>
            </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="bg-[#161b22] border-[#30363d] p-4">
        <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input 
                  placeholder="Search student or exam..." 
                  className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
                />
            </div>
            <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-[180px] bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Filter Violation" />
                </SelectTrigger>
                <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                    <SelectItem value="all">All Violations</SelectItem>
                    <SelectItem value="tab-switch">Tab Switch</SelectItem>
                    <SelectItem value="face-detection">Face Detection</SelectItem>
                    <SelectItem value="copy-paste">Copy/Paste</SelectItem>
                    <SelectItem value="audio">Audio Detected</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </Card>

      {/* Logs Table */}
      <Card className="bg-[#161b22] border-[#30363d] overflow-hidden">
        <div className="p-4 border-b border-[#30363d]">
            <h3 className="text-white font-semibold">Violation Logs</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="bg-[#0d1117] text-gray-400">
                        <th className="p-4 font-medium">Student Name</th>
                        <th className="p-4 font-medium">Exam</th>
                        <th className="p-4 font-medium">Violation Type</th>
                        <th className="p-4 font-medium">Severity</th>
                        <th className="p-4 font-medium">Time</th>
                        <th className="p-4 font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {cheatLogs.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="p-4 text-center text-gray-400">No violations recorded.</td>
                        </tr>
                    ) : (
                    cheatLogs.map((log) => (
                        <tr key={log.id} className="border-b border-[#30363d] hover:bg-[#1f2937]">
                            <td className="p-4 text-white font-medium">{log.student}</td>
                            <td className="p-4 text-gray-300">{log.exam}</td>
                            <td className="p-4">
                                <div className="flex items-center gap-2 text-white">
                                    {log.type === 'Tab Switch' && <Monitor className="size-4 text-blue-500" />}
                                    {log.type === 'Face Not Detected' && <UserX className="size-4 text-orange-500" />}
                                    {log.type === 'Copy/Paste' && <Copy className="size-4 text-yellow-500" />}
                                    {log.type === 'Multiple Faces' && <Eye className="size-4 text-red-500" />}
                                    {log.type} ({log.count})
                                </div>
                            </td>
                            <td className="p-4">
                                <Badge variant="outline" className={getSeverityStyle(log.severity)}>
                                    {log.severity}
                                </Badge>
                            </td>
                            <td className="p-4 text-gray-400">{log.time}</td>
                            <td className="p-4">
                                <div className="flex gap-2">
                                    {log.severity === 'Critical' ? (
                                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                                            <Ban className="size-3 mr-1" /> Terminate
                                        </Button>
                                    ) : (
                                        <Button size="sm" variant="outline" className="border-[#30363d] text-gray-300 hover:text-white">
                                            Review
                                        </Button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    )))}
                </tbody>
            </table>
        </div>
      </Card>
      
      {/* Settings Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-[#161b22] border-[#30363d] p-6">
            <h3 className="text-white font-bold mb-4">Sensitivity Settings</h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-gray-300">Tab Switch Tolerance</span>
                    <Badge variant="outline" className="text-[#2EC866] border-[#2EC866]">3 Attempts</Badge>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-300">Face Detection Strictness</span>
                    <Badge variant="outline" className="text-orange-500 border-orange-500">Medium</Badge>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-300">Background Noise</span>
                    <Badge variant="outline" className="text-blue-500 border-blue-500">Low Sensitivity</Badge>
                </div>
            </div>
        </Card>
        <Card className="bg-[#161b22] border-[#30363d] p-6">
            <h3 className="text-white font-bold mb-4">Auto-Actions</h3>
             <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="size-4 rounded-full bg-[#2EC866]" />
                    <span className="text-gray-300">Auto-flag after 3 tab switches</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="size-4 rounded-full bg-[#2EC866]" />
                    <span className="text-gray-300">Terminate if face not invisible for &gt; 1 min</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="size-4 rounded-full bg-gray-600" />
                    <span className="text-gray-400 line-through">Auto-fail on copy/paste</span>
                </div>
            </div>
        </Card>
      </div>
    </div>
  );
}
