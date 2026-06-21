import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Mail, CheckSquare, Square, ArrowUpDown, ArrowUp, ArrowDown, Filter } from 'lucide-react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import api from '../lib/api';
import { EmailComposer } from './EmailComposer';

export function AdminStudentsList() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [expandedBatches, setExpandedBatches] = useState<string[]>([]);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  
  // Sorting and filtering state
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [placementStatusFilter, setPlacementStatusFilter] = useState('all');
  
  // Get current user to show college name context
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const collegeName = user.college?.name || user.collegeName || 'Your College';

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;
      if (departmentFilter !== 'all') params.department = departmentFilter;
      if (batchFilter !== 'all') params.batch = batchFilter;
      if (placementStatusFilter !== 'all') params.placementStatus = placementStatusFilter;
      
      const res = await api.get('/admin/students', { params });
      setStudents(res.data || []);
      // Auto-expand all batches initially
      const batches = Array.from(new Set((res.data || []).map((s: any) => s.batch || 'Unassigned')));
      setExpandedBatches(batches as string[]);
    } catch (error) {
      console.error('Failed to fetch students', error);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [sortBy, sortOrder, departmentFilter, batchFilter, placementStatusFilter]);

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group by Batch
  const studentsByBatch = filteredStudents.reduce((acc, student) => {
    const batch = student.batch || 'Unassigned';
    if (!acc[batch]) acc[batch] = [];
    acc[batch].push(student);
    return acc;
  }, {} as Record<string, any[]>);

  const toggleSelectStudent = (id: string) => {
      if (selectedStudents.includes(id)) {
          setSelectedStudents(selectedStudents.filter(s => s !== id));
      } else {
          setSelectedStudents([...selectedStudents, id]);
      }
  };

  const toggleSelectBatch = (batch: string) => {
      const batchStudentIds = studentsByBatch[batch].map((s: any) => s._id || s.id);
      const allSelected = batchStudentIds.every((id: string) => selectedStudents.includes(id));
      
      if (allSelected) {
          // Deselect all in batch
          setSelectedStudents(selectedStudents.filter(id => !batchStudentIds.includes(id)));
      } else {
          // Select all in batch
          const newSelected = [...selectedStudents];
          batchStudentIds.forEach((id: string) => {
              if (!newSelected.includes(id)) newSelected.push(id);
          });
          setSelectedStudents(newSelected);
      }
  };

  const handleSendEmail = (studentId?: string) => {
      if (studentId) {
          setSelectedStudents([studentId]);
      }
      setEmailDialogOpen(true);
  };

  const getSelectedStudentEmails = () => {
      return students
        .filter(s => selectedStudents.includes(s._id || s.id))
        .map(s => s.email);
  };

  const getSelectedStudentNames = () => {
      return students
        .filter(s => selectedStudents.includes(s._id || s.id))
        .map(s => s.name);
  };

  // Get unique values for filters
  const uniqueDepartments = Array.from(new Set(students.map(s => s.department).filter(Boolean)));
  const uniqueBatches = Array.from(new Set(students.map(s => s.batch || 'Unassigned')));
  const placementStatuses = ['not_applied', 'applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected', 'placed'];

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortBy !== field) return <ArrowUpDown className="size-3 ml-1 opacity-50" />;
    return sortOrder === 'asc' ? <ArrowUp className="size-3 ml-1" /> : <ArrowDown className="size-3 ml-1" />;
  };

  const getPlacementStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; className: string }> = {
      'not_applied': { label: 'Not Applied', className: 'bg-gray-500/20 text-gray-400' },
      'applied': { label: 'Applied', className: 'bg-blue-500/20 text-blue-400' },
      'shortlisted': { label: 'Shortlisted', className: 'bg-yellow-500/20 text-yellow-400' },
      'interview_scheduled': { label: 'Interview Scheduled', className: 'bg-purple-500/20 text-purple-400' },
      'selected': { label: 'Selected', className: 'bg-green-500/20 text-green-400' },
      'rejected': { label: 'Rejected', className: 'bg-red-500/20 text-red-400' },
      'placed': { label: 'Placed', className: 'bg-[#2EC866]/20 text-[#2EC866]' }
    };
    const config = statusConfig[status] || statusConfig['not_applied'];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-[#161b22] p-4 rounded-lg border border-[#30363d]">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input 
              placeholder="Search students..." 
              className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
              <Button 
                  onClick={() => handleSendEmail()} 
                  disabled={selectedStudents.length === 0}
                  className={`bg-[#2EC866] text-black hover:bg-[#26a356] ${selectedStudents.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                  <Mail className="size-4 mr-2" />
                  Email Selected ({selectedStudents.length})
              </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-[#161b22] border-[#30363d] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="size-4 text-[#2EC866]" />
            <h4 className="text-white font-semibold">Filters & Sorting</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Department</label>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {uniqueDepartments.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Batch</label>
              <Select value={batchFilter} onValueChange={setBatchFilter}>
                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Batches</SelectItem>
                  {uniqueBatches.map(batch => (
                    <SelectItem key={batch} value={batch}>{batch}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Placement Status</label>
              <Select value={placementStatusFilter} onValueChange={setPlacementStatusFilter}>
                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {placementStatuses.map(status => (
                    <SelectItem key={status} value={status}>
                      {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="year">Year</SelectItem>
                  <SelectItem value="batch">Batch</SelectItem>
                  <SelectItem value="placementStatus">Placement Status</SelectItem>
                  <SelectItem value="createdAt">Joined Date</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Order</label>
              <Select value={sortOrder} onValueChange={(v: 'asc' | 'desc') => setSortOrder(v)}>
                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Descending</SelectItem>
                  <SelectItem value="asc">Ascending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        {(Object.entries(studentsByBatch) as [string, any[]][]).map(([batch, batchStudents]) => (
            <Card key={batch} className="bg-[#161b22] border-[#30363d] overflow-hidden">
                <div className="p-4 bg-[#0d1117] border-b border-[#30363d] flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="sm" onClick={() => toggleSelectBatch(batch)} className="text-gray-400 hover:text-white">
                           {batchStudents.every((s: any) => selectedStudents.includes(s._id || s.id)) ? <CheckSquare className="size-5" /> : <Square className="size-5" />}
                        </Button>
                        <h3 className="text-white font-semibold text-lg">{batch}</h3>
                        <Badge variant="outline" className="border-[#30363d] text-gray-400">
                            {batchStudents.length} Students
                        </Badge>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-[#0d1117] text-gray-200 uppercase font-medium">
                            <tr>
                                <th className="p-4 w-10"></th>
                                <th 
                                    className="p-4 cursor-pointer hover:text-white transition-colors"
                                    onClick={() => handleSort('name')}
                                >
                                    <div className="flex items-center">
                                        Name {getSortIcon('name')}
                                    </div>
                                </th>
                                <th className="p-4">Email</th>
                                <th 
                                    className="p-4 cursor-pointer hover:text-white transition-colors"
                                    onClick={() => handleSort('department')}
                                >
                                    <div className="flex items-center">
                                        Department {getSortIcon('department')}
                                    </div>
                                </th>
                                <th 
                                    className="p-4 cursor-pointer hover:text-white transition-colors"
                                    onClick={() => handleSort('year')}
                                >
                                    <div className="flex items-center">
                                        Year {getSortIcon('year')}
                                    </div>
                                </th>
                                <th 
                                    className="p-4 cursor-pointer hover:text-white transition-colors"
                                    onClick={() => handleSort('batch')}
                                >
                                    <div className="flex items-center">
                                        Batch {getSortIcon('batch')}
                                    </div>
                                </th>
                                <th 
                                    className="p-4 cursor-pointer hover:text-white transition-colors"
                                    onClick={() => handleSort('placementStatus')}
                                >
                                    <div className="flex items-center">
                                        Placement Status {getSortIcon('placementStatus')}
                                    </div>
                                </th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#30363d]">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="p-4 text-center">
                                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-[#2EC866]"></div>
                                        <p className="text-gray-400 mt-2">Loading students...</p>
                                    </td>
                                </tr>
                            ) : batchStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="p-4 text-center text-gray-500">No students in this batch</td>
                                </tr>
                            ) : (
                                batchStudents
                                  .filter(student => 
                                    searchQuery === '' || 
                                    student.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    student.email?.toLowerCase().includes(searchQuery.toLowerCase())
                                  )
                                  .map((student: any) => (
                                    <tr key={student._id || student.id} className="hover:bg-[#0d1117]/50 transition-colors">
                                        <td className="p-4">
                                            <button onClick={() => toggleSelectStudent(student._id || student.id)} className="text-gray-500 hover:text-[#2EC866]">
                                                {selectedStudents.includes(student._id || student.id) ? 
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
                                                <span className="text-white font-medium">{student.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">{student.email}</td>
                                        <td className="p-4">{student.department || 'N/A'}</td>
                                        <td className="p-4">{student.year || 'N/A'}</td>
                                        <td className="p-4">{student.batch || 'Unassigned'}</td>
                                        <td className="p-4">
                                            {getPlacementStatusBadge(student.placementStatus || 'not_applied')}
                                        </td>
                                        <td className="p-4 text-right">
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="text-[#2EC866] hover:bg-[#2EC866]/10"
                                                onClick={() => handleSendEmail(student._id || student.id)}
                                            >
                                                <Mail className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        ))}
        {Object.keys(studentsByBatch).length === 0 && (
             <div className="text-center py-12 text-gray-500">
                No students found matching your search.
             </div>
        )}
      </div>
      
      {/* Email Composer */}
      <EmailComposer
        open={emailDialogOpen}
        onClose={() => {
            setEmailDialogOpen(false);
            setSelectedStudents([]);
        }}
        recipients={students
          .filter(s => selectedStudents.includes(s._id || s.id))
          .map(s => ({
            email: s.email,
            name: s.name || 'Student',
            department: s.department || '',
            batch: s.batch || ''
          }))}
        recipientNames={getSelectedStudentNames()}
      />
    </div>
  );
}
