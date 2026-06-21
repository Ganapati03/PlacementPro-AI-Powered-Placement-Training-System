import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Download, Eye, Check, Square, CheckSquare, Search, Filter } from 'lucide-react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import api from '../lib/api';

interface Applicant {
    _id: string;
    student: {
        _id: string;
        name: string;
        email: string;
        resumeScore: number;
        codingScore?: number;
        aptitudeScore?: number;
        department: string;
        year: string;
        college: string; // ID
    };
    job: {
        role: string;
    };
    status: string;
    appliedAt: string;
}

export function CompanyApplicantList() {
    const [applicants, setApplicants] = useState<Applicant[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [roleFilter, setRoleFilter] = useState('all');

    useEffect(() => {
        fetchApplicants();
    }, []);

    const fetchApplicants = async () => {
        try {
            setLoading(true);
            const res = await api.get('/company/applicants');
            setApplicants(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, status: string) => {
        try {
            await api.put(`/company/applications/${id}`, { status });
            // Update local state
            setApplicants(applicants.map(app => app._id === id ? { ...app, status } : app));
        } catch (e: any) {
            console.error(e);
            alert("Failed to update status");
        }
    };

    // Extract unique roles for filter
    const uniqueRoles = Array.from(new Set(applicants.map(a => a.job.role)));

    const filteredApplicants = applicants.filter(app => {
        const matchesSearch = app.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              app.student.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || 
                              (statusFilter === 'pending' && app.status !== 'shortlisted' && app.status !== 'rejected') ||
                              app.status === statusFilter;
        const matchesRole = roleFilter === 'all' || app.job.role === roleFilter;

        return matchesSearch && matchesStatus && matchesRole;
    });

    return (
        <div className="space-y-6">
             <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#161b22] p-4 rounded-lg border border-[#30363d]">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                    <Input 
                        placeholder="Search applicants..." 
                        className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                
                <div className="flex gap-2 w-full md:w-auto">
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger className="w-full md:w-[180px] bg-[#0d1117] border-[#30363d] text-white">
                            <SelectValue placeholder="Job Role" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                            <SelectItem value="all">All Roles</SelectItem>
                            {uniqueRoles.map(role => (
                                <SelectItem key={role} value={role}>{role}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full md:w-[150px] bg-[#0d1117] border-[#30363d] text-white">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="shortlisted">Shortlisted</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card className="bg-[#161b22] border-[#30363d] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-[#0d1117] text-gray-200 uppercase font-medium">
                            <tr>
                                <th className="p-4">Candidate</th>
                                <th className="p-4">Job Role</th>
                                <th className="p-4">Scores</th>
                                <th className="p-4">Applied</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#30363d]">
                            {loading ? (
                                <tr><td colSpan={6} className="p-4 text-center">Loading applicants...</td></tr>
                            ) : filteredApplicants.length === 0 ? (
                                <tr><td colSpan={6} className="p-4 text-center">No applicants found</td></tr>
                            ) : (
                                filteredApplicants.map(app => (
                                    <tr key={app._id} className="hover:bg-[#0d1117]/50 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${app.student.name}`} />
                                                    <AvatarFallback>{app.student.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <span className="text-white font-medium block">{app.student.name}</span>
                                                    <span className="text-xs">{app.student.email}</span>
                                                    <div className="text-xs text-gray-500 mt-1 uppercase">{app.student.department} • {app.student.year} Year</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-[#2EC866]">{app.job.role}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span>Resume:</span>
                                                    <span className="text-white">{app.student.resumeScore || 'N/A'}%</span>
                                                </div>
                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                    <span>Coding:</span>
                                                    <span className="text-blue-400">{app.student.codingScore || '0'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <Badge variant="outline" className={`
                                                ${app.status === 'shortlisted' ? 'border-green-500 text-green-500' : 
                                                  app.status === 'rejected' ? 'border-red-500 text-red-500' : 'border-gray-500 text-gray-500'}
                                            `}>
                                                {app.status || 'Pending'}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" variant="ghost" className="text-blue-400 hover:text-blue-300">
                                                    <Eye className="size-4" />
                                                </Button>
                                                {app.status !== 'shortlisted' ? (
                                                    <Button size="sm" onClick={() => handleStatusUpdate(app._id, 'shortlisted')} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                                                        Shortlist
                                                    </Button>
                                                ) : (
                                                    <Button size="sm" onClick={() => handleStatusUpdate(app._id, 'rejected')} variant="secondary" className="bg-red-900/20 text-red-500 border border-red-900 hover:bg-red-900/40">
                                                        Reject
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
