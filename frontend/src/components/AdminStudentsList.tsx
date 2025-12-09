import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, Mail, CheckSquare, Square } from 'lucide-react';
import { Input } from './ui/input';
import { dataManager } from '../lib/dataManager';

export function AdminStudentsList() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [expandedBatches, setExpandedBatches] = useState<string[]>([]);

  useEffect(() => {
    const loadStudents = async () => {
      const data = await dataManager.getStudents();
      setStudents(data);
      // Auto-expand all batches initially
      const batches = Array.from(new Set(data.map((s: any) => s.batch || 'Unassigned')));
      setExpandedBatches(batches as string[]);
    };
    loadStudents();
  }, []);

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

  const handleSendBulkMail = () => {
      if (selectedStudents.length === 0) return;
      alert(`Opening mail composer for ${selectedStudents.length} students...`);
      // Integration with email service would go here
  };

  return (
    <div className="space-y-6">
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
                onClick={handleSendBulkMail} 
                disabled={selectedStudents.length === 0}
                className="bg-[#2EC866] text-black hover:bg-[#26a356] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Mail className="size-4 mr-2" />
                Email Selected ({selectedStudents.length})
            </Button>
        </div>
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
                                <th className="p-4">Name</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Joined</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#30363d]">
                            {batchStudents.map((student: any) => (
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
                                    <td className="p-4">{new Date(student.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 text-right">
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="text-[#2EC866] hover:bg-[#2EC866]/10"
                                            onClick={() => alert(`Sending mail to ${student.email}`)}
                                        >
                                            <Mail className="size-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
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
    </div>
  );
}
