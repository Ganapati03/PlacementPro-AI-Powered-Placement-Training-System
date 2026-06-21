import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Mail, Users, GraduationCap, Building2, ChevronDown } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';

import { EmailComposer } from './EmailComposer';
import api from '../lib/api';

interface Batch {
  id: string;
  name: string;
  department: string;
  year: string;
  section?: string;
  studentCount: number;
  students: { email: string; name: string }[];
}

export function CollegeBatchManagement() {
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string | undefined>(undefined);
  const [isCustomEmail, setIsCustomEmail] = useState(false);

  useEffect(() => {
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

  // Sample batches - in production, fetch from API
  const batches: Batch[] = [
    {
      id: '1',
      name: 'CSE 2024 - Section A',
      department: 'CSE',
      year: '4',
      section: 'A',
      studentCount: 45,
      students: [] // Would be populated from API
    },
    {
      id: '2',
      name: 'CSE 2024 - Section B',
      department: 'CSE',
      year: '4',
      section: 'B',
      studentCount: 42,
      students: []
    },
    {
      id: '3',
      name: 'ECE 2025',
      department: 'ECE',
      year: '3',
      studentCount: 38,
      students: []
    },
    {
      id: '4',
      name: 'EEE 2026',
      department: 'EEE',
      year: '2',
      studentCount: 35,
      students: []
    },
    {
      id: '5',
      name: 'MECH 2027',
      department: 'MECH',
      year: '1',
      studentCount: 40,
      students: []
    },
  ];

  /* State for email fetching */
  const [fetchingEmails, setFetchingEmails] = useState(false);
  const [recipientEmails, setRecipientEmails] = useState<Array<{email: string; name?: string; department?: string; batch?: string}>>([]);
  const [currentBatchName, setCurrentBatchName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchStudentsAndOpenEmail = async (params: { department?: string, year?: string, section?: string }, name: string, templateName?: string, isCustom: boolean = false) => {
      try {
          setFetchingEmails(true);
          setErrorMessage('');
          const res = await api.get('/college/students', { params });
          
          if (!res.data || !Array.isArray(res.data)) {
              setErrorMessage('Invalid response from server');
              return;
          }
          
          // Map students to recipient objects with personalization data
          const recipients = res.data
            .filter((s: any) => s.email && s.email.trim() !== '')
            .map((s: any) => ({
              email: s.email,
              name: s.name || '',
              department: s.department || '',
              batch: s.batch || `Year ${s.year}` || ''
            }));
          
          if (recipients.length === 0) {
              setErrorMessage(`No students with valid email addresses found for ${name}`);
              setTimeout(() => setErrorMessage(''), 5000);
              return;
          }

          setRecipientEmails(recipients);
          setCurrentBatchName(name + ` (${recipients.length} students)`);
          setSelectedTemplateName(templateName);
          setIsCustomEmail(isCustom);
          setEmailDialogOpen(true);
      } catch (error: any) {
          console.error("Failed to fetch students", error);
          const errorMsg = error.response?.data?.message || error.message || 'Failed to fetch student emails';
          setErrorMessage(errorMsg);
          setTimeout(() => setErrorMessage(''), 5000);
      } finally {
          setFetchingEmails(false);
      }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#161b22] p-6 rounded-lg border border-[#30363d]">
        <h2 className="text-2xl font-bold text-white mb-2">Batch Management</h2>
        <p className="text-gray-400">Send emails to entire batches, departments, or years. Select an email template when composing.</p>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <Alert className="bg-red-500/10 border-red-500/50">
          <AlertDescription className="text-red-500">{errorMessage}</AlertDescription>
        </Alert>
      )}

      {/* Department-wise Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'].map((dept) => {
          const deptBatches = batches.filter(b => b.department === dept);
          const totalStudents = deptBatches.reduce((sum, b) => sum + b.studentCount, 0); // Note: This count is still mock for UI display
          
          return (
            <Card key={dept} className="bg-[#161b22] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="size-5 text-[#2EC866]" />
                  <h3 className="text-white font-semibold">{dept}</h3>
                </div>
                {/* <Badge> count is mock only, removing for clarity or keeping as estimate </Badge> */}
              </div>
              <p className="text-gray-400 text-sm mb-3">Department-wide Announcement</p>
              <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                        size="sm"
                        className="w-full bg-[#2EC866] text-black hover:bg-[#26a356]"
                        disabled={fetchingEmails}
                    >
                        {fetchingEmails ? <span className="animate-spin mr-2">⏳</span> : <Mail className="size-4 mr-2" />}
                        Email All {dept}
                        <ChevronDown className="size-4 ml-2 opacity-70" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#161b22] border-[#30363d] text-white">
                    <DropdownMenuItem 
                        onClick={() => fetchStudentsAndOpenEmail({ department: dept }, `All ${dept} Students`, undefined, true)}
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
                                    onClick={() => fetchStudentsAndOpenEmail({ department: dept }, `All ${dept} Students`, template.name, false)}
                                    className="cursor-pointer hover:bg-[#2EC866]/10 hover:text-[#2EC866] focus:bg-[#2EC866]/10 focus:text-[#2EC866]"
                                >
                                    📄 {template.name}
                                </DropdownMenuItem>
                            ))}
                        </>
                    )}
                  </DropdownMenuContent>
              </DropdownMenu>
            </Card>
          );
        })}
      </div>

      {/* Year-wise Batches */}
      <Card className="bg-[#161b22] border-[#30363d] p-6">
        <h3 className="text-white text-lg font-semibold mb-4 flex items-center gap-2">
          <GraduationCap className="size-5 text-[#2EC866]" />
          Batches by Year & Section
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {batches.map((batch) => (
            <Card key={batch.id} className="bg-[#0d1117] border-[#30363d] p-4 hover:border-[#2EC866]/50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-white font-medium">{batch.name}</h4>
                  <p className="text-gray-400 text-sm mt-1">
                    {batch.department} • Year {batch.year}
                    {batch.section && ` • Section ${batch.section}`}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Users className="size-4" />
                  <span>{batch.studentCount} students</span>
                </div>
                
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-[#30363d] text-[#2EC866] hover:bg-[#2EC866]/10"
                      disabled={fetchingEmails}
                    >
                      {fetchingEmails ? <span className="animate-spin text-xs">⏳</span> : <Mail className="size-4 mr-1" />}
                      Email
                      <ChevronDown className="size-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-[#161b22] border-[#30363d] text-white">
                    <DropdownMenuItem 
                        onClick={() => fetchStudentsAndOpenEmail({ 
                            department: batch.department, 
                            year: batch.year, 
                            section: batch.section 
                        }, batch.name, undefined, true)}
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
                                    onClick={() => fetchStudentsAndOpenEmail({ 
                                        department: batch.department, 
                                        year: batch.year, 
                                        section: batch.section 
                                    }, batch.name, template.name, false)}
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
            </Card>
          ))}
        </div>
      </Card>

      {/* Email Composer Dialog */}
      <EmailComposer
        open={emailDialogOpen}
        onClose={() => {
          setEmailDialogOpen(false);
          setRecipientEmails([]);
        }}
        recipients={recipientEmails}
        recipientNames={currentBatchName ? [currentBatchName] : []}
        initialTemplateName={selectedTemplateName}
        initialIsCustom={isCustomEmail}
      />
    </div>
  );
}
