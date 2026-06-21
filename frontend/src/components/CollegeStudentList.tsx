import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Mail, CheckSquare, Square } from 'lucide-react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';

import api from '../lib/api';
import { EmailComposer } from './EmailComposer';

interface Student {
    _id: string;
    name: string;
    email: string;
    department: string;
    year: string;
    section: string;
    isVerified: boolean;
    createdAt: string;
}

export function CollegeStudentList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string | undefined>(undefined);
  const [isCustomEmail, setIsCustomEmail] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/templates');
      if (res.data && Array.isArray(res.data)) {
        setTemplates(res.data);
      }
    } catch (e) {
      console.error("Failed to fetch templates:", e);
    }
  };

  const fetchStudents = async () => {
    try {
        setLoading(true);
        const res = await api.get('/college/students');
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
    const matchesYear = yearFilter === 'all' || student.year === yearFilter;
    
    return matchesSearch && matchesDept && matchesYear;
  });

  const toggleSelectStudent = (id: string) => {
    if (selectedStudents.includes(id)) {
        setSelectedStudents(selectedStudents.filter(s => s !== id));
    } else {
        setSelectedStudents([...selectedStudents, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
        setSelectedStudents([]);
    } else {
        setSelectedStudents(filteredStudents.map(s => s._id));
    }
  };

  const verifyStudent = async (id: string) => {
      try {
          await api.put(`/college/students/${id}/verify`);
          setStudents(students.map(s => s._id === id ? { ...s, isVerified: true } : s));
      } catch (e) {
          console.error(e);
      }
  };

  const handleSendEmail = (studentId?: string, templateName?: string, isCustom: boolean = false) => {
    if (studentId) {
        setSelectedStudents([studentId]);
    }
    
    setSelectedTemplateName(templateName);
    setIsCustomEmail(isCustom);
    setEmailDialogOpen(true);
  };

  const getSelectedRecipients = () => {
    return students
      .filter(s => selectedStudents.includes(s._id))
      .map(s => ({
          email: s.email,
          name: s.name,
          department: s.department,
          batch: `Year ${s.year}`,
      }))
      .filter(r => r.email && r.email.trim() !== ''); // Filter out invalid emails
  };

  const getSelectedStudentEmails = () => {
    return getSelectedRecipients().map(r => r.email);
  };

  const getSelectedStudentNames = () => {
    return getSelectedRecipients().map(r => r.name);
  };

  // Get current user to show college name context
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const collegeName = user.college?.name || user.collegeName || 'Your College';

  return (
    <div className="space-y-6">
      {/* Email Template Selection Header */}
      <div className="bg-gradient-to-r from-[#161b22] to-[#2EC866]/5 border border-[#30363d] p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <Mail className="size-6 text-[#2EC866]" />
          <h2 className="text-2xl font-bold text-white">Email Template Selection</h2>
        </div>
        <p className="text-gray-400">Select students and choose from pre-designed email templates to send personalized messages efficiently.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#161b22] p-4 rounded-lg border border-[#30363d]">
        <div className="w-full md:w-auto">
             <h3 className="text-xl font-bold text-white">Students of <span className="text-[#2EC866]">{collegeName}</span></h3>
        </div>
        
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
          <Input 
            placeholder="Search students..." 
            className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 flex-wrap">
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
            <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="w-[140px] bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="all">All Years</SelectItem>
                    <SelectItem value="1">1st Year</SelectItem>
                    <SelectItem value="2">2nd Year</SelectItem>
                    <SelectItem value="3">3rd Year</SelectItem>
                    <SelectItem value="4">4th Year</SelectItem>
                </SelectContent>
            </Select>
            
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button 
                        disabled={selectedStudents.length === 0}
                        title={selectedStudents.length === 0 ? "Select students first" : "Send email to selected students"}
                        className={`bg-[#2EC866] text-black hover:bg-[#26a356] ${selectedStudents.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <Mail className="size-4 mr-2" />
                        Send Email ({selectedStudents.length})
                        <ChevronDown className="size-4 ml-2 opacity-70" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-[#161b22] border-[#30363d] text-white">
                    <DropdownMenuLabel>Email Actions</DropdownMenuLabel>
                    <DropdownMenuItem 
                        onClick={() => handleSendEmail(undefined, undefined, true)}
                        className="cursor-pointer hover:bg-[#2EC866]/10 hover:text-[#2EC866] focus:bg-[#2EC866]/10 focus:text-[#2EC866]"
                    >
                        ✏️ Write Custom Email
                    </DropdownMenuItem>
                    
                    {templates.length > 0 && (
                        <>
                            <DropdownMenuSeparator className="bg-[#30363d]" />
                            <DropdownMenuLabel>Use Template</DropdownMenuLabel>
                            {templates.map(template => (
                                <DropdownMenuItem 
                                    key={template._id}
                                    onClick={() => handleSendEmail(undefined, template.name, false)}
                                    className="cursor-pointer hover:bg-[#2EC866]/10 hover:text-[#2EC866] focus:bg-[#2EC866]/10 focus:text-[#2EC866]"
                                >
                                    📄 {template.name}
                                </DropdownMenuItem>
                            ))}
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>

      <Card className="bg-[#161b22] border-[#30363d] overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-[#0d1117] text-gray-200 uppercase font-medium">
                    <tr>
                        <th className="p-4 w-10">
                             <button onClick={toggleSelectAll} className="text-gray-500 hover:text-[#2EC866]">
                                {selectedStudents.length === filteredStudents.length && filteredStudents.length > 0 ? 
                                    <CheckSquare className="size-4 text-[#2EC866]" /> : 
                                    <Square className="size-4" />
                                }
                             </button>
                        </th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Dept / Year</th>
                        <th className="p-4">Section</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#30363d]">
                    {loading ? (
                        <tr><td colSpan={6} className="p-4 text-center">Loading students...</td></tr>
                    ) : (
                        filteredStudents.map((student) => (
                        <tr key={student._id} className="hover:bg-[#0d1117]/50 transition-colors">
                            <td className="p-4">
                                <button onClick={() => toggleSelectStudent(student._id)} className="text-gray-500 hover:text-[#2EC866]">
                                    {selectedStudents.includes(student._id) ? 
                                        <CheckSquare className="size-4 text-[#2EC866]" /> : 
                                        <Square className="size-4" />
                                    }
                                </button>
                            </td>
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
                            <td className="p-4 uppercase">{student.department} - {student.year}</td>
                            <td className="p-4 uppercase">{student.section}</td>
                            <td className="p-4">
                                <Badge variant="outline" className={student.isVerified ? "border-green-500 text-green-500" : "border-yellow-500 text-yellow-500"}>
                                    {student.isVerified ? "Verified" : "Pending"}
                                </Badge>
                            </td>
                            <td className="p-4 text-right">
                                {!student.isVerified && (
                                    <Button size="sm" onClick={() => verifyStudent(student._id)} className="mr-2 bg-[#2EC866] text-black">
                                        Verify
                                    </Button>
                                )}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="text-blue-400 hover:bg-blue-500/10"
                                            title="Send email to this student"
                                        >
                                            <Mail className="size-4" />
                                            <span className="ml-1 text-xs">Email</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56 bg-[#161b22] border-[#30363d] text-white">
                                        <DropdownMenuItem 
                                            onClick={() => handleSendEmail(student._id, undefined, true)}
                                            className="cursor-pointer hover:bg-[#2EC866]/10 hover:text-[#2EC866] focus:bg-[#2EC866]/10 focus:text-[#2EC866]"
                                        >
                                            ✏️ Write Custom Email
                                        </DropdownMenuItem>
                                        {templates.length > 0 && (
                                            <>
                                                <DropdownMenuSeparator className="bg-[#30363d]" />
                                                <DropdownMenuLabel>Use Template</DropdownMenuLabel>
                                                {templates.map(template => (
                                                    <DropdownMenuItem 
                                                        key={template._id}
                                                        onClick={() => handleSendEmail(student._id, template.name, false)}
                                                        className="cursor-pointer hover:bg-[#2EC866]/10 hover:text-[#2EC866] focus:bg-[#2EC866]/10 focus:text-[#2EC866]"
                                                    >
                                                        📄 {template.name}
                                                    </DropdownMenuItem>
                                                ))}
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </td>
                        </tr>
                    )))}
                    {!loading && filteredStudents.length === 0 && (
                        <tr><td colSpan={6} className="p-4 text-center">No students found</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </Card>

      <EmailComposer
        open={emailDialogOpen}
        onClose={() => {
            setEmailDialogOpen(false);
            setSelectedStudents([]);
        }}
        recipients={getSelectedRecipients()}
        recipientNames={getSelectedStudentNames()}
        initialTemplateName={selectedTemplateName}
        initialIsCustom={isCustomEmail}
      />
    </div>
  );
}
