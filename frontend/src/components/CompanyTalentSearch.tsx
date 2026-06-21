import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Mail, Filter } from 'lucide-react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import api from '../lib/api';

interface Student {
    _id: string;
    name: string;
    email: string;
    department: string;
    year: string;
    college: string;
    skills?: string[]; // Assuming backend populates or we mock for now
}

export function CompanyTalentSearch() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
        setLoading(true);
        // Using the search endpoint
        const res = await api.get('/company/students');
        setStudents(res.data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'all' || student.department === departmentFilter;
    
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#161b22] p-4 rounded-lg border border-[#30363d]">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input 
            placeholder="Search candidates by name, skill..." 
            className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-[180px] bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="CSE">Computer Science</SelectItem>
                    <SelectItem value="ECE">Electronics & Communication</SelectItem>
                    <SelectItem value="EEE">Electrical & Electronics</SelectItem>
                    <SelectItem value="MECH">Mechanical</SelectItem>
                    <SelectItem value="CIVIL">Civil</SelectItem>
                    <SelectItem value="IT">Information Technology</SelectItem>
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
                        <th className="p-4">Dept / Year</th>
                        <th className="p-4">Skills</th>
                        <th className="p-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#30363d]">
                    {loading ? (
                        <tr><td colSpan={4} className="p-4 text-center">Loading candidates...</td></tr>
                    ) : (
                        filteredStudents.map((student) => (
                        <tr key={student._id} className="hover:bg-[#0d1117]/50 transition-colors">
                            <td className="p-4">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${student.name}`} />
                                        <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <span className="text-white font-medium block">{student.name}</span>
                                        <span className="text-xs">{student.email}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4 uppercase">{student.department || 'N/A'} - {student.year || 'N/A'}</td>
                            <td className="p-4">
                                <div className="flex flex-wrap gap-1">
                                    <Badge variant="secondary" className="bg-[#0d1117] border border-[#30363d] text-gray-400 text-xs">Java</Badge>
                                    <Badge variant="secondary" className="bg-[#0d1117] border border-[#30363d] text-gray-400 text-xs">React</Badge>
                                    {/* Mock skills for now as backend just returns user object */}
                                </div>
                            </td>
                            <td className="p-4 text-right">
                                <Button size="sm" variant="ghost" className="text-[#2EC866] hover:bg-[#2EC866]/10 mr-2">
                                    View Profile
                                </Button>
                                <Button size="sm" variant="outline" className="border-[#30363d] text-gray-300 hover:text-white">
                                    <Mail className="size-4 mr-2" /> Contact
                                </Button>
                            </td>
                        </tr>
                    )))}
                    {!loading && filteredStudents.length === 0 && (
                        <tr><td colSpan={4} className="p-4 text-center">No students found</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </Card>
    </div>
  );
}
