import { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Textarea } from './ui/textarea';
import api from '../lib/api'; // Import API client
import { EmailTemplateManager } from './EmailTemplateManager';
import { CompanyEmailComposer } from './CompanyEmailComposer';
import { EmailComposer } from './EmailComposer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { StudentProfileDialog } from './StudentProfileDialog';
import { 
  Briefcase, 
  Users, 
  Star, 
  Search, 
  Plus,
  LogOut,
  FileText,
  CheckCircle,
  Calendar,
  TrendingUp,
  Award,
  Mail
} from 'lucide-react';
// import { mockStudents, mockJobPostings, mockApplications, mockShortlists, mockColleges } from '../data/placementMockData';

interface CompanyDashboardProps {
  companyId?: string; // made optional
  companyName?: string; // made optional
  onLogout: () => void;
}

export function CompanyDashboard({ companyId, companyName, onLogout }: CompanyDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showJobPostForm, setShowJobPostForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Email Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<string>('');
  
  // Email Data
  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('none');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const [sendEmailChecked, setSendEmailChecked] = useState(false);
  
  // Bulk Email State
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [showBulkEmailComposer, setShowBulkEmailComposer] = useState(false);
  
  // Headhunting State
  const [showHeadhuntModal, setShowHeadhuntModal] = useState(false);
  const [headhuntStudentId, setHeadhuntStudentId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  
  // Profile View State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedProfileStudent, setSelectedProfileStudent] = useState<any>(null);

  const handleViewProfile = (student: any) => {
      console.log('Viewing profile for:', student); // Debugging
      if (!student) {
        console.error('No student data provided to handleViewProfile');
        return;
      }
      setSelectedProfileStudent(student);
      setShowProfileModal(true);
  };
  
  const handleToggleStudent = (studentId: string) => {
      const newSelected = new Set(selectedStudentIds);
      if (newSelected.has(studentId)) {
          newSelected.delete(studentId);
      } else {
          newSelected.add(studentId);
      }
      setSelectedStudentIds(newSelected);
  };
  
  const handleSelectAll = (filtered: any[]) => {
      if (selectedStudentIds.size === filtered.length && filtered.length > 0) {
          setSelectedStudentIds(new Set()); // Deselect all
      } else {
          setSelectedStudentIds(new Set(filtered.map(s => s._id || s.id)));
      }
  };
  
  const getSelectedRecipients = () => {
      return students
        .filter(s => selectedStudentIds.has(s._id || s.id))
        .map(s => ({
            email: s.email,
            name: s.name,
            department: s.department,
            batch: s.batch
        }));
  };

  // Fetch templates when modal opens
  useEffect(() => {
      if (showEmailModal) {
          api.get('/templates').then(res => setEmailTemplates(res.data)).catch(console.error);
      }
  }, [showEmailModal]);

  const openStatusUpdateModal = (appId: string, status: string) => {
      setSelectedApplicationId(appId);
      setNewStatus(status);
      setSendEmailChecked(true); 
      setSelectedTemplateId('none');
      setEmailSubject('');
      setEmailBody('');
      setShowEmailModal(true);
  };

  const handleTemplateSelect = (templateId: string) => {
      setSelectedTemplateId(templateId);
      if (templateId === 'none') {
          setEmailSubject('');
          setEmailBody('');
          return;
      }
      const template = emailTemplates.find(t => t._id === templateId);
      if (template) {
          // Hydrate with student/job info
          const app = applications.find(a => a._id === selectedApplicationId);
          let subj = template.subject;
          let body = template.body;

          if (app) {
               const repl = (s: string) => s
                .replace(/{{student_name}}/g, app.student?.name || 'Candidate')
                .replace(/{{job_role}}/g, app.job?.role || 'Job Role')
                .replace(/{{company_name}}/g, companyName || 'Our Company');
                
                subj = repl(subj);
                body = repl(body);
          }
          
          setEmailSubject(subj);
          setEmailBody(body);
      }
  };

  const confirmStatusUpdate = async () => {
     if (!selectedApplicationId) return;

     try {
         const payload: any = { status: newStatus };
         if (sendEmailChecked && emailSubject && emailBody) {
             payload.emailSubject = emailSubject;
             payload.emailBody = emailBody;
         }

         // Use dedicated company endpoint
         await api.put(`/company/applications/${selectedApplicationId}`, payload);
         
         // Optimistic Update
         setApplications(prev => prev.map(app => 
            app._id === selectedApplicationId ? { ...app, status: newStatus } : app
          ));

         setShowEmailModal(false);
         fetchData(); 
     } catch (e: any) {
         console.error("Status update failed:", e);
         alert("Failed to update status: " + (e.response?.data?.message || e.message));
     }
  };
  
  // Real data state
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [stats, setStats] = useState({ activeJobs: 0, totalApplications: 0, companyName: '' });
  const [loading, setLoading] = useState(true);
  const [colleges, setColleges] = useState<any[]>([]); // To replace mockColleges

  const [filters, setFilters] = useState({
    college: 'all',
    department: 'all',
    year: 'all',
    batch: 'all',
    minCoding: 0,
    minAptitude: 0,
    minATS: 0,
    skills: '',
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Build query params for students API
          const studentParams: Record<string, string | number> = {};
          if (filters.department !== 'all') studentParams.department = filters.department;
          if (filters.college !== 'all') studentParams.college = filters.college;
          if (filters.year !== 'all') studentParams.year = filters.year;
          if (filters.batch !== 'all' && filters.batch.trim()) studentParams.batch = filters.batch;
          if (filters.skills) studentParams.skills = filters.skills;
          if (filters.minCoding > 0) studentParams.minCodingScore = filters.minCoding;
          if (filters.minAptitude > 0) studentParams.minAptitudeScore = filters.minAptitude;
          if (filters.minATS > 0) studentParams.minATSScore = filters.minATS;
      
      const [jobsRes, appsRes, studentsRes] = await Promise.all([
        api.get('/jobs/company').catch(err => {
          console.error("Error fetching jobs:", err);
          return { data: [] };
        }),           
        api.get('/jobs/applications/company').catch(err => {
          console.error("Error fetching applications:", err);
          return { data: [] };
        }),
        api.get('/company/students', { params: studentParams }).catch(err => {
          console.error("Error fetching students:", err);
          return { data: [] };
        })
      ]);
      
      // Calculate stats from data
      const activeJobs = (jobsRes.data || []).filter((j:any) => j.status !== 'closed' && j.status !== 'Closed').length;
      const totalApps = (appsRes.data || []).length;
      
      setStats({ activeJobs, totalApplications: totalApps, companyName: companyName || 'My Company' });
      setJobs(jobsRes.data || []);
      setApplications(appsRes.data || []);
      setStudents(studentsRes.data || []);
      
      // Debug: Log applications data
      console.log("DEBUG fetchData: Total applications fetched:", appsRes.data?.length);
      console.log("DEBUG fetchData: Applications data:", appsRes.data);
      if (appsRes.data && appsRes.data.length > 0) {
        console.log("DEBUG fetchData: First application sample:", appsRes.data[0]);
      }
      
      try {
        const collegesRes = await api.get('/college/list'); 
        setColleges(collegesRes.data || []);
      } catch (err) {
        console.log("Could not fetch colleges list");
        setColleges([]);
      }

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // Set empty arrays on error to prevent crashes
      setJobs([]);
      setApplications([]);
      setStudents([]);
      setColleges([]);
    } finally {
      setLoading(false);
    }
  }, [companyName]);



  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Debug modal state
  useEffect(() => {
    console.log("DEBUG: showHeadhuntModal changed to:", showHeadhuntModal);
  }, [showHeadhuntModal]);

  // Refetch students when filters change
  useEffect(() => {
    if (activeTab === 'students') {
      const fetchFilteredStudents = async () => {
        try {
          setLoading(true);
          const studentParams: Record<string, string | number> = {};
          if (filters.department !== 'all') studentParams.department = filters.department;
          if (filters.college !== 'all') studentParams.college = filters.college;
          if (filters.year !== 'all') studentParams.year = filters.year;
          if (filters.batch !== 'all' && filters.batch.trim()) studentParams.batch = filters.batch;
          if (filters.skills) studentParams.skills = filters.skills;
          if (filters.minCoding > 0) studentParams.minCodingScore = filters.minCoding;
          if (filters.minAptitude > 0) studentParams.minAptitudeScore = filters.minAptitude;
          if (filters.minATS > 0) studentParams.minATSScore = filters.minATS;
          
          const res = await api.get('/company/students', { params: studentParams });
          setStudents(res.data || []);
        } catch (error) {
          console.error("Error fetching filtered students:", error);
        } finally {
          setLoading(false);
        }
      };
      
      fetchFilteredStudents();
    }
  }, [filters, activeTab]);

  // Derived state for UI compatibility
  const companyJobs = jobs; // Already filtered by backend
  const companyApplications = applications;
  const companyShortlists = applications.filter(app => ['shortlisted', 'interview_scheduled', 'selected'].includes(app.status));
  
  // Debug logging
  console.log("DEBUG: Total applications:", applications.length);
  console.log("DEBUG: Application statuses:", applications.map(app => ({ id: app._id, status: app.status, student: app.student?.name, job: app.job?.role })));
  
  // Log each application status explicitly
  applications.forEach((app, index) => {
    console.log(`DEBUG: Application ${index + 1} status: "${app.status}" (type: ${typeof app.status})`);
  });
  
  console.log("DEBUG: Shortlisted applications:", companyShortlists.length);
  console.log("DEBUG: Shortlisted data:", companyShortlists.map(app => ({ 
    id: app._id, 
    status: app.status, 
    student: app.student?.name || 'NO STUDENT DATA', 
    job: app.job?.role || 'NO JOB DATA',
    hasStudent: !!app.student,
    hasJob: !!app.job
  })));

  // Filter students for browsing (client-side filtering for search query)
  const filteredStudents = students.filter(student => {
    // Search query filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      (student.name?.toLowerCase() || '').includes(searchLower) ||
      (student.email?.toLowerCase() || '').includes(searchLower) ||
      (student.skills || []).some((s: string) => s.toLowerCase().includes(searchLower));
    
    // College filter
    const studentCollegeId = typeof student.college === 'object' ? student.college?._id?.toString() : student.college?.toString();
    const matchesCollege = filters.college === 'all' || 
      studentCollegeId === filters.college ||
      student.collegeName === filters.college ||
      (typeof student.college === 'string' && student.college === filters.college);
    
    // Department filter (case-insensitive, partial match)
    const matchesDepartment = filters.department === 'all' || 
      !student.department ||
      student.department.toLowerCase().includes(filters.department.toLowerCase()) ||
      filters.department.toLowerCase().includes(student.department.toLowerCase());
    
    // Year filter
    const matchesYear = filters.year === 'all' || 
      (student.year || '').toString() === filters.year;
    
    // Batch filter
    const matchesBatch = filters.batch === 'all' || filters.batch.trim() === '' ||
      !student.batch ||
      student.batch.toLowerCase().includes(filters.batch.toLowerCase()) ||
      filters.batch.toLowerCase().includes(student.batch.toLowerCase());
    
    // Skills filter
    const matchesSkills = !filters.skills || filters.skills.trim() === '' ||
      (student.skills || []).some((skill: string) => 
        skill.toLowerCase().includes(filters.skills.toLowerCase()) ||
        filters.skills.toLowerCase().includes(skill.toLowerCase())
      );
    
    // Score filters
    const matchesCoding = (student.codingScore || 0) >= filters.minCoding;
    const matchesAptitude = (student.aptitudeScore || 0) >= filters.minAptitude;
    const matchesATS = (student.resumeScore || 0) >= filters.minATS;
    
    return matchesSearch && matchesCollege && matchesDepartment && matchesYear && 
           matchesBatch && matchesSkills && matchesCoding && matchesAptitude && matchesATS;
  });

  const handleStatusUpdate = async (applicationId: string, status: string) => {
    try {
      await api.put(`/company/applications/${applicationId}`, { status });
      // Optimistically update UI
      setApplications(prev => prev.map(app => 
        app._id === applicationId ? { ...app, status } : app
      ));
      // Refresh data to ensure consistency
      fetchData();
    } catch (error: any) {
      console.error('Error updating status:', error);
      const errorMsg = error.response?.data?.message || 'Failed to update status';
      alert(errorMsg);
      // Refresh to revert optimistic update if failed
      fetchData();
    }
  };

  const handleShortlist = (studentId: string, jobId?: string) => {
      console.log("DEBUG: handleShortlist CLICKED", { studentId, jobId });
      console.log("DEBUG: Current companyJobs:", companyJobs.length);
      
      // If jobId is provided and valid, use direct shortlist with confirmation
      if (jobId) {
          handleDirectShortlist(studentId, jobId);
          return;
      }
      
      // Otherwise, open modal to select job
      setHeadhuntStudentId(studentId);
      // Pre-select job if provided, otherwise first active job
      if (companyJobs.length > 0) {
          const firstJobId = companyJobs[0]._id;
          console.log("DEBUG: Pre-selecting first job:", firstJobId);
          setSelectedJobId(firstJobId);
      } else {
          console.warn("No active jobs found for shortlisting");
          alert("No jobs available. Please create a job first.");
          return;
      }
      console.log("DEBUG: Setting showHeadhuntModal to TRUE");
      setShowHeadhuntModal(true);
  };
  
  const [jobToEdit, setJobToEdit] = useState<any>(null);

  const handleDeleteJob = async (jobId: string) => {
      if (confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
          try {
              await api.delete(`/jobs/${jobId}`);
              // Update local state
              setJobs(jobs.filter(j => j._id !== jobId));
              alert('Job deleted successfully');
          } catch (e: any) {
              console.error("Failed to delete job:", e);
              alert("Failed to delete job: " + (e.response?.data?.message || e.message));
          }
      }
  };

  const confirmHeadhunt = async () => {
      console.log("confirmHeadhunt called. studentId:", headhuntStudentId, "jobId:", selectedJobId);
      if (!headhuntStudentId) {
           alert("Error: Student ID is missing. Please try again.");
           return;
      }
      if (!selectedJobId) {
          alert("Please select a job to shortlist/invite the student for.");
          return;
      }
      
      try {
          console.log("Sending shortlist request...");
          await api.post('/company/shortlist', {
              studentId: headhuntStudentId,
              jobId: selectedJobId
          });
          console.log("Shortlist request successful");
          alert("Student successfully shortlisted/invited!");
          setShowHeadhuntModal(false);
          // Optional: refresh data or update UI state locally
          fetchData();
      } catch (e: any) {
          console.error("Headhunt failed:", e);
          alert("Failed to shortlist: " + (e.response?.data?.message || e.message));
      }
  };

  // Alternative: Direct shortlist without modal if job is pre-selected
  const handleDirectShortlist = async (studentId: string, jobId: string) => {
      if (!jobId) {
          alert("No job available. Please create a job first.");
          return;
      }
      
      const confirmed = window.confirm(`Shortlist this student for the job?`);
      if (!confirmed) return;
      
      try {
          await api.post('/company/shortlist', {
              studentId: studentId,
              jobId: jobId
          });
          alert("Student successfully shortlisted!");
          fetchData();
      } catch (e: any) {
          console.error("Shortlist failed:", e);
          alert("Failed to shortlist: " + (e.response?.data?.message || e.message));
      }
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {/* Header */}
      <div className="bg-[#161b22] border-b border-[#30363d] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-[#2EC866]" />
            <div>
              <h1 className="text-2xl text-white">Company Dashboard</h1>
              <p className="text-gray-400">{stats.companyName || companyName}</p>
            </div>
          </div>
          <Button onClick={onLogout} variant="ghost" className="text-gray-400 hover:text-white">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-[#161b22] border border-[#30363d] mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <TrendingUp className="mr-2 h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="jobs" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <Briefcase className="mr-2 h-4 w-4" />
              Posted Jobs
            </TabsTrigger>
            <TabsTrigger value="students" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <Users className="mr-2 h-4 w-4" />
              Browse Students
            </TabsTrigger>
            <TabsTrigger value="applications" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <FileText className="mr-2 h-4 w-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="shortlisted" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <Star className="mr-2 h-4 w-4" />
              Shortlisted
            </TabsTrigger>
            <TabsTrigger value="templates" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <Mail className="mr-2 h-4 w-4" />
              Compose Email
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="space-y-6">
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC866]"></div>
                  <p className="text-gray-400 mt-4">Loading dashboard data...</p>
                </div>
              ) : (
                <>
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-[#161b22] border-[#30363d] p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-400 text-sm">Active Jobs</p>
                          <p className="text-3xl text-white mt-1">{companyJobs.filter(j => j.status !== 'closed' && j.status !== 'Closed').length}</p>
                        </div>
                        <Briefcase className="h-10 w-10 text-[#2EC866]" />
                      </div>
                    </Card>

                    <Card className="bg-[#161b22] border-[#30363d] p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-400 text-sm">Total Applications</p>
                          <p className="text-3xl text-white mt-1">{companyApplications.length}</p>
                        </div>
                        <FileText className="h-10 w-10 text-blue-500" />
                      </div>
                    </Card>

                    <Card className="bg-[#161b22] border-[#30363d] p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-400 text-sm">Shortlisted</p>
                          <p className="text-3xl text-white mt-1">{companyShortlists.length}</p>
                        </div>
                        <Star className="h-10 w-10 text-yellow-500" />
                      </div>
                    </Card>

                    <Card className="bg-[#161b22] border-[#30363d] p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-400 text-sm">Selected</p>
                          <p className="text-3xl text-white mt-1">
                            {companyShortlists.filter(s => s.status === 'selected').length}
                          </p>
                        </div>
                        <Award className="h-10 w-10 text-[#2EC866]" />
                      </div>
                    </Card>
                  </div>

                  {/* Recent Applications */}
                  <Card className="bg-[#161b22] border-[#30363d] p-6">
                    <h3 className="text-xl text-white mb-4">Recent Applications</h3>
                    {companyApplications.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p>No applications yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {companyApplications.slice(0, 5).map(application => {
                          const student = application.student || {};
                          const job = application.job || {};
                          return (
                            <div key={application._id} className="flex items-center justify-between p-4 bg-[#0d1117] rounded border border-[#30363d]">
                              <div className="flex-1">
                                <p className="text-white">{student.name || 'Unknown Student'}</p>
                                <p className="text-sm text-gray-400">{job.role || 'Unknown Role'}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  Applied on {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                                </p>
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-sm text-gray-400">Scores</p>
                                  <div className="flex gap-2 mt-1">
                                    <Badge className="bg-green-500/20 text-green-500">C: {application.codingScore || student.codingScore || 'N/A'}</Badge>
                                    <Badge className="bg-blue-500/20 text-blue-500">A: {application.aptitudeScore || student.aptitudeScore || 'N/A'}</Badge>
                                    <Badge className="bg-[#2EC866]/20 text-[#2EC866]">ATS: {application.resumeScore || 'N/A'}</Badge>
                                  </div>
                                </div>
                                <Button 
                                    size="sm" 
                                    className="bg-[#2EC866] hover:bg-[#26a356] text-black"
                                    onClick={() => handleViewProfile({
                                      ...student,
                                      codingScore: application.codingScore || student.codingScore,
                                      aptitudeScore: application.aptitudeScore || student.aptitudeScore,
                                      resumeScore: application.resumeScore || student.resumeScore
                                    })}
                                >
                                  View Profile
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                </>
              )}
            </div>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl text-white">Posted Jobs & Internships</h3>
                <Button 
                  onClick={() => setShowJobPostForm(!showJobPostForm)}
                  className="bg-[#2EC866] hover:bg-[#26a356] text-black"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Post New Job
                </Button>
              </div>

              {showJobPostForm && (
                  <JobPostingForm 
                    onClose={() => {
                        setShowJobPostForm(false);
                        setJobToEdit(null);
                    }} 
                    onSuccess={() => { 
                        setShowJobPostForm(false); 
                        setJobToEdit(null);
                        fetchData(); 
                    }} 
                    initialData={jobToEdit}
                  />
              )}

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC866]"></div>
                  <p className="text-gray-400 mt-4">Loading jobs...</p>
                </div>
              ) : companyJobs.length === 0 && !showJobPostForm ? (
                  <div className="text-center py-12 bg-[#161b22] border border-[#30363d] rounded-lg">
                      <Briefcase className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                      <h3 className="text-lg text-white font-semibold">No Jobs Posted Yet</h3>
                      <p className="text-gray-400 mb-4">Create your first job posting to start receiving applications.</p>
                      <Button onClick={() => setShowJobPostForm(true)} className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                          Post Job
                      </Button>
                  </div>
              ) : (
                  <div className="grid gap-4">
                    {companyJobs.map(job => (
                      <Card key={job._id} className="bg-[#161b22] border-[#30363d] p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl text-white">{job.role}</h3>
                              <Badge className="bg-[#2EC866]/20 text-[#2EC866]">{job.type || 'Full-time'}</Badge>
                              <Badge className={job.status !== 'closed' && job.status !== 'Closed' ? 'bg-green-500/20 text-green-500' : 'bg-gray-500/20 text-gray-500'}>
                                {job.status || 'Active'}
                              </Badge>
                            </div>
                            <p className="text-gray-400">{job.location || 'Location TBD'} • {job.salary || 'Salary TBD'}</p>
                          </div>
                          <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                className="border-[#30363d] text-gray-400 hover:text-white"
                                onClick={() => {
                                    setJobToEdit(job);
                                    setShowJobPostForm(true);
                                }}
                              >
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                className="border-red-900/30 text-red-500 hover:bg-red-900/20 hover:text-red-400"
                                onClick={() => handleDeleteJob(job._id)}
                              >
                                Delete
                              </Button>
                          </div>
                        </div>

                        <p className="text-gray-300 mb-4">{job.description || 'No description provided'}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {(job.skills || []).length > 0 ? (
                            (job.skills || []).map((skill: string) => (
                              <Badge key={skill} variant="outline" className="border-[#30363d] text-gray-400">
                                {skill}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-gray-500 text-sm">No skills specified</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-[#30363d]">
                          <div className="flex gap-6 text-sm text-gray-400">
                            <span>📝 {job.applicationsCount || 0} applications</span>
                            <span>📅 Posted: {job.posted ? new Date(job.posted).toLocaleDateString() : 'N/A'}</span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
              )}
            </div>
          </TabsContent>

          {/* Browse Students Tab */}
          <TabsContent value="students">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-xl text-white mb-6">Browse Student Profiles</h3>
              {loading && (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#2EC866]"></div>
                  <p className="text-gray-400 mt-2">Loading students...</p>
                </div>
              )}

              {/* Filters */}
              <div className="mb-6 p-4 bg-[#0d1117] rounded border border-[#30363d]">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-white font-semibold">Filter Students</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFilters({
                        college: 'all',
                        department: 'all',
                        year: 'all',
                        batch: 'all',
                        minCoding: 0,
                        minAptitude: 0,
                        minATS: 0,
                        skills: '',
                      });
                      setSearchQuery('');
                    }}
                    className="border-[#30363d] text-gray-400 hover:text-white"
                  >
                    Clear All Filters
                  </Button>
                </div>
                
                {/* Bulk Actions */}
                <div className="flex justify-between items-center bg-[#161b22] px-4 py-2 rounded mb-4 border border-[#30363d]">
                    <div className="flex items-center gap-3">
                        <input 
                            type="checkbox" 
                            className="w-4 h-4 accent-[#2EC866]"
                            checked={filteredStudents.length > 0 && selectedStudentIds.size === filteredStudents.length}
                            onChange={() => handleSelectAll(filteredStudents)}
                        />
                        <span className="text-gray-300 text-sm">Select All ({filteredStudents.length})</span>
                    </div>
                    <Button 
                        size="sm"
                        disabled={selectedStudentIds.size === 0}
                        onClick={() => setShowBulkEmailComposer(true)}
                        className={`${selectedStudentIds.size > 0 ? 'bg-[#2EC866] hover:bg-[#26a356] text-black' : 'bg-[#30363d] text-gray-400'}`}
                    >
                        <Mail className="mr-2 h-4 w-4" />
                        Send Email to Selected ({selectedStudentIds.size})
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label className="text-gray-300">College</Label>
                    <select
                      value={filters.college}
                      onChange={(e) => setFilters({ ...filters, college: e.target.value })}
                      className="w-full bg-[#161b22] border border-[#30363d] text-white rounded px-3 py-2 mt-1"
                    >
                      <option value="all">All Colleges</option>
                      {(colleges || []).map((college: any) => (
                        <option key={college.id || college.name} value={college.id || college.name}>{college.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label className="text-gray-300">Department</Label>
                    <select
                      value={filters.department}
                      onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                      className="w-full bg-[#161b22] border border-[#30363d] text-white rounded px-3 py-2 mt-1"
                    >
                      <option value="all">All Departments</option>
                      <option value="CSE">CSE</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="IT">IT</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="ECE">ECE</option>
                      <option value="Electronics">Electronics</option>
                      <option value="EEE">EEE</option>
                      <option value="MECH">MECH</option>
                      <option value="Civil">Civil</option>
                    </select>
                  </div>

                  <div>
                    <Label className="text-gray-300">Year</Label>
                    <select
                      value={filters.year}
                      onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                      className="w-full bg-[#161b22] border border-[#30363d] text-white rounded px-3 py-2 mt-1"
                    >
                      <option value="all">All Years</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>

                  <div>
                    <Label className="text-gray-300">Batch</Label>
                    <Input
                      value={filters.batch}
                      onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
                      placeholder="e.g., Batch 2024"
                      className="bg-[#161b22] border-[#30363d] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Skills</Label>
                    <Input
                      value={filters.skills}
                      onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
                      placeholder="e.g., Python, React"
                      className="bg-[#161b22] border-[#30363d] text-white mt-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div>
                    <Label className="text-gray-300">Min Coding Score: {filters.minCoding}%</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={filters.minCoding}
                        onChange={(e) => setFilters({ ...filters, minCoding: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-[#2EC866] text-sm font-medium w-12">{filters.minCoding}%</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-300">Min Aptitude Score: {filters.minAptitude}%</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={filters.minAptitude}
                        onChange={(e) => setFilters({ ...filters, minAptitude: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-[#2EC866] text-sm font-medium w-12">{filters.minAptitude}%</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-300">Min ATS Score: {filters.minATS}%</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={filters.minATS}
                        onChange={(e) => setFilters({ ...filters, minATS: parseInt(e.target.value) })}
                        className="flex-1"
                      />
                      <span className="text-[#2EC866] text-sm font-medium w-12">{filters.minATS}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
                />
              </div>

              {/* Results */}
              <div className="space-y-3">
                <p className="text-gray-400">{filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''} found</p>
                {filteredStudents.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No students found matching your criteria</p>
                  </div>
                ) : (
                  filteredStudents.map(student => (
                  <div key={student._id || student.id} className={`p-4 bg-[#0d1117] rounded border transition-colors ${selectedStudentIds.has(student._id || student.id) ? 'border-[#2EC866]' : 'border-[#30363d]'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="pt-1">
                          <input 
                            type="checkbox" 
                            className="w-5 h-5 accent-[#2EC866]"
                            checked={selectedStudentIds.has(student._id || student.id)}
                            onChange={() => handleToggleStudent(student._id || student.id)}
                          />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg text-white">{student.name}</h4>
                          {student.verified && (
                            <Badge className="bg-green-500/20 text-green-500">
                              <CheckCircle className="mr-1 h-3 w-3" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{student.email}</p>
                        <p className="text-sm text-gray-400 mb-3">
                          {student.collegeName || (typeof student.college === 'object' ? student.college?.name : student.college) || 'N/A'} • {student.department || 'N/A'} • Year {student.year || 'N/A'}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {(student.skills || []).length > 0 ? (
                            (student.skills || []).slice(0, 6).map((skill: string, idx: number) => (
                              <Badge key={idx} variant="outline" className="border-[#30363d] text-gray-400">
                                {skill}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-gray-500 text-sm">No skills listed</span>
                          )}
                        </div>
                        
                        {/* Scores */}
                        <div className="flex gap-4 mb-3 text-sm">
                            <div className="flex items-center gap-1.5" title="ATS / Resume Score">
                                <FileText className="h-4 w-4 text-blue-400" />
                                <span className="text-gray-300">ATS:</span>
                                <span className={`font-semibold ${student.resumeScore >= 70 ? 'text-[#2EC866]' : 'text-gray-200'}`}>
                                    {student.resumeScore || 0}%
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-gray-500 text-xs uppercase font-bold">Coding:</span>
                                <span className="text-gray-200">{student.codingScore || 0}%</span>
                            </div>
                             <div className="flex items-center gap-1.5">
                                <span className="text-gray-500 text-xs uppercase font-bold">Aptitude:</span>
                                <span className="text-gray-200">{student.aptitudeScore || 0}%</span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                          <Badge className="bg-green-500/20 text-green-500">Coding: {student.codingScore || 0}%</Badge>
                          <Badge className="bg-blue-500/20 text-blue-500">Aptitude: {student.aptitudeScore || 0}%</Badge>
                          <Badge className="bg-[#2EC866]/20 text-[#2EC866]">ATS: {student.resumeScore || 0}%</Badge>
                        </div>
                      </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                            variant="outline" 
                            className="border-[#30363d] text-gray-400 hover:text-white"
                            onClick={() => handleViewProfile(student)}
                        >
                          View Profile
                        </Button>
                        <Button 
                          className="bg-[#2EC866] hover:bg-[#26a356] text-black"
                          onClick={() => handleShortlist(student._id || student.id, companyJobs[0]?._id)}
                        >
                          <Star className="mr-2 h-4 w-4" />
                          Shortlist
                        </Button>
                      </div>
                    </div>

                  ))
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-xl text-white mb-6">All Applications</h3>
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC866]"></div>
                  <p className="text-gray-400 mt-4">Loading applications...</p>
                </div>
              ) : companyApplications.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No applications received yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-[#30363d]">
                        <TableHead className="text-gray-400">Student</TableHead>
                        <TableHead className="text-gray-400">College</TableHead>
                        <TableHead className="text-gray-400">Job</TableHead>
                        <TableHead className="text-gray-400">Scores</TableHead>
                        <TableHead className="text-gray-400">Applied</TableHead>
                        <TableHead className="text-gray-400">Status</TableHead>
                        <TableHead className="text-gray-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {companyApplications.map(application => {
                        const student = application.student || {};
                        const job = application.job || {};
                        return (
                          <TableRow key={application._id} className="border-[#30363d]">
                            <TableCell>
                              <div>
                                <p className="text-white">{student.name || 'Unknown'}</p>
                                <p className="text-sm text-gray-400">{student.email || 'N/A'}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-white">{student.college || 'N/A'}</TableCell>
                            <TableCell className="text-white">{job.role || 'Unknown Job'}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Badge className="bg-green-500/20 text-green-500">{application.codingScore || student.codingScore || '-'}</Badge>
                                <Badge className="bg-blue-500/20 text-blue-500">{application.aptitudeScore || student.aptitudeScore || '-'}</Badge>
                                <Badge className="bg-[#2EC866]/20 text-[#2EC866]">{application.resumeScore || '-'}</Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-white">
                              {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString() : 'N/A'}
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                application.status === 'selected' ? 'bg-green-500/20 text-green-500' :
                                application.status === 'shortlisted' ? 'bg-blue-500/20 text-blue-500' :
                                application.status === 'interview_scheduled' ? 'bg-[#2EC866]/20 text-[#2EC866]' :
                                application.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                                'bg-yellow-500/20 text-yellow-500'
                              }>
                                {(application.status || 'applied').replace('_', ' ')}
                              </Badge>
                            </TableCell>

                            <TableCell>
                              <div className="flex gap-2">
                                <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-[#30363d] text-gray-400 hover:text-white"
                                    onClick={() => handleViewProfile(student)}
                                >
                                  View
                                </Button>
                                {(application.status === 'applied' || !application.status || application.status === 'shortlisted') && (
                                  <>
                                    {application.status !== 'shortlisted' && (
                                        <Button 
                                          size="sm" 
                                          className="bg-blue-600 hover:bg-blue-700 text-white"
                                          onClick={() => openStatusUpdateModal(application._id, 'shortlisted')}
                                        >
                                          Shortlist
                                        </Button>
                                    )}
                                    <Button 
                                      size="sm" 
                                      className="bg-red-600 hover:bg-red-700 text-white"
                                      onClick={() => openStatusUpdateModal(application._id, 'rejected')}
                                    >
                                      Reject
                                    </Button>
                                    {application.status === 'shortlisted' && (
                                         <Button 
                                          size="sm" 
                                          className="bg-green-600 hover:bg-green-700 text-white"
                                          onClick={() => openStatusUpdateModal(application._id, 'selected')}
                                        >
                                          Select
                                        </Button>
                                    )}
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>

            {/* Email Modal */}
            <Dialog open={showEmailModal} onOpenChange={setShowEmailModal}>
                <DialogContent className="bg-[#161b22] border-[#30363d] text-white max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Update Status to {newStatus.toUpperCase()}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="flex items-center space-x-2">
                             <input 
                                type="checkbox" 
                                id="sendEmail" 
                                checked={sendEmailChecked}
                                onChange={(e) => setSendEmailChecked(e.target.checked)}
                                className="accent-[#2EC866] w-4 h-4"
                             />
                             <Label htmlFor="sendEmail" className="text-white cursor-pointer">Send Email Notification</Label>
                        </div>

                        {sendEmailChecked && (
                            <div className="space-y-4 border rounded-md p-4 border-[#30363d]">
                                <div className="space-y-2">
                                    <Label>Choose Template</Label>
                                    <select 
                                        className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                                        value={selectedTemplateId}
                                        onChange={(e) => handleTemplateSelect(e.target.value)}
                                    >
                                        <option value="none">-- Select a Template --</option>
                                        {emailTemplates.map(t => (
                                            <option key={t._id} value={t._id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Subject</Label>
                                    <Input 
                                        value={emailSubject} 
                                        onChange={(e) => setEmailSubject(e.target.value)}
                                        className="bg-[#0d1117] border-[#30363d] text-white"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Body</Label>
                                    <Textarea 
                                        value={emailBody} 
                                        onChange={(e) => setEmailBody(e.target.value)}
                                        className="bg-[#0d1117] border-[#30363d] text-white font-mono text-sm"
                                        rows={8}
                                    />
                                    <p className="text-xs text-gray-500">You can edit this email before sending.</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEmailModal(false)} className="border-[#30363d] text-gray-400">Cancel</Button>
                        <Button onClick={confirmStatusUpdate} className="bg-[#2EC866] text-black hover:bg-[#26a356]">Confirm Update</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Shortlisted Tab */}
          <TabsContent value="shortlisted">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-xl text-white mb-6">Shortlisted Candidates</h3>
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#2EC866]"></div>
                  <p className="text-gray-400 mt-4">Loading shortlisted candidates...</p>
                </div>
              ) : companyShortlists.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Star className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No shortlisted candidates yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {companyShortlists.map(shortlist => {
                    const student = shortlist.student || {};
                    const job = shortlist.job || {};
                    return (
                      <div key={shortlist._id} className="p-4 bg-[#0d1117] rounded border border-[#30363d]">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-lg text-white">{student.name || 'Unknown Student'}</h4>
                              <Badge className={
                                shortlist.status === 'selected' ? 'bg-green-500/20 text-green-500' :
                                shortlist.status === 'interview_scheduled' ? 'bg-[#2EC866]/20 text-[#2EC866]' :
                                'bg-blue-500/20 text-blue-500'
                              }>
                                {(shortlist.status || 'shortlisted').replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-400 mb-2">{job.role || 'Unknown Role'}</p>
                            <p className="text-sm text-gray-400 mb-3">
                              Applied on {shortlist.appliedAt ? new Date(shortlist.appliedAt).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {shortlist.status !== 'selected' && shortlist.status !== 'interview_scheduled' && (
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="border-[#30363d] text-gray-400 hover:text-white"
                                onClick={() => handleStatusUpdate(shortlist._id, 'interview_scheduled')}
                              >
                                Schedule Interview
                              </Button>
                            )}
                            {shortlist.status !== 'selected' && (
                              <Button 
                                size="sm" 
                                className="bg-green-500 hover:bg-green-600 text-white"
                                onClick={() => handleStatusUpdate(shortlist._id, 'selected')}
                              >
                                Mark Selected
                              </Button>
                            )}
                            {shortlist.status === 'selected' && (
                               <Badge className="bg-green-500 text-black">Hired</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          {/* Compose Email Tab (Verified Replacement) */}
          <TabsContent value="templates">
              <div className="p-6">
                  <h3 className="text-xl text-white mb-6">Compose Email</h3>
                  <p className="text-gray-400 mb-6">Send emails to students. You can use existing templates or write custom messages.</p>
                  <CompanyEmailComposer 
                      students={students} 
                      shortlistedStudents={companyShortlists.map(s => s.student).filter(Boolean)} 
                  />
              </div>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Bulk Email Composer */}
      {showBulkEmailComposer && (
        <EmailComposer
            open={showBulkEmailComposer}
            onClose={() => setShowBulkEmailComposer(false)}
            recipients={getSelectedRecipients()}
            apiEndpoint="/company/email"
        />
      )}
      {showBulkEmailComposer && (
        <EmailComposer
            open={showBulkEmailComposer}
            onClose={() => setShowBulkEmailComposer(false)}
            recipients={getSelectedRecipients()}
            apiEndpoint="/company/email"
        />
      )}
      

      
      {/* Headhunt/Shortlist Modal */}
      <Dialog open={showHeadhuntModal} onOpenChange={setShowHeadhuntModal}>
        <DialogContent className="bg-[#161b22] border-[#30363d] text-white">
          <DialogHeader>
            <DialogTitle>Shortlist Student for Job</DialogTitle>
            <DialogDescription className="text-gray-400">
              Select a job to shortlist this student for. This will create or update their application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Job</Label>
              <select 
                className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
              >
                <option value="">-- Select a Job --</option>
                {companyJobs.map(job => (
                  <option key={job._id} value={job._id}>
                    {job.role} - {job.location} ({job.type})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowHeadhuntModal(false)}
              className="border-[#30363d] text-gray-400"
            >
              Cancel
            </Button>
            <Button 
              onClick={confirmHeadhunt}
              className="bg-[#2EC866] text-black hover:bg-[#26a356]"
            >
              Confirm Shortlist
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      
      {/* Student Profile Modal */}
      <StudentProfileDialog 
        open={showProfileModal} 
        onClose={() => setShowProfileModal(false)} 
        student={selectedProfileStudent} 
      />
    </div>
  );
}

// Job Posting Form Component (Updated for Edit)
function JobPostingForm({ onClose, onSuccess, initialData }: { onClose: () => void, onSuccess: () => void, initialData?: any }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: initialData?.role || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
    jobType: initialData?.type || 'Full-time',
    salary: initialData?.salary || '',
    skills: initialData?.skills ? initialData.skills.join(', ') : '',
    requirements: initialData?.requirements || '',
    eligibleDepartments: initialData?.eligibleDepartments ? initialData.eligibleDepartments.join(', ') : '',
    eligibleYears: initialData?.eligibleYears ? initialData.eligibleYears.join(', ') : '',
    minCodingScore: initialData?.minCodingScore || 70,
    minAptitudeScore: initialData?.minAptitudeScore || 70,
    minATSScore: initialData?.minATSScore || 70,
    deadline: initialData?.deadline ? new Date(initialData.deadline).toISOString().split('T')[0] : '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const jobData: any = {
        role: formData.title,
        description: formData.description,
        location: formData.location,
        type: formData.jobType,
        salary: formData.salary,
        skills: formData.skills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0),
        requirements: formData.requirements,
      };

      // Add optional fields if provided
      if (formData.eligibleDepartments) {
        jobData.eligibleDepartments = formData.eligibleDepartments.split(',').map((d: string) => d.trim()).filter((d: string) => d.length > 0);
      }
      if (formData.eligibleYears) {
        jobData.eligibleYears = formData.eligibleYears.split(',').map((y: string) => y.trim()).filter((y: string) => y.length > 0);
      }
      if (formData.deadline) {
        jobData.deadline = formData.deadline;
      }
      if (formData.minCodingScore > 0) {
        jobData.minCodingScore = formData.minCodingScore;
      }
      if (formData.minAptitudeScore > 0) {
        jobData.minAptitudeScore = formData.minAptitudeScore;
      }
      if (formData.minATSScore > 0) {
        jobData.minATSScore = formData.minATSScore;
      }

      if (initialData) {
          // Update existing job
          await api.put(`/jobs/${initialData._id}`, jobData);
          alert('Job updated successfully!');
      } else {
          // Create new job
          await api.post('/jobs', jobData);
          alert('Job posted successfully!');
      }
      
      onSuccess();
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to save job';
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-[#0d1117] border-[#30363d] p-6 mb-6">
      <h3 className="text-xl text-white mb-4">{initialData ? 'Edit Job Posting' : 'Create New Job Posting'}</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* ... form fields ... */}
        <div className="grid grid-cols-2 gap-4">
          {/* ... */}
        </div>
        {/* ... (rest of form fields same) ... */}
        {/* We need to locate the button at the bottom */}
        {/* Since replace_file_content replaces a contiguous block, I should just replace the header and button parts in separate calls or one big one if they were close. They are far apart. */}
        {/* Actually, I will use multi_replace for this file next time if needed. For now I must match the chunk. */}
        {/* Wait, the previous tool call replaced the logic. Setup state `initialData` check variables. */}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Job Title</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="bg-[#161b22] border-[#30363d] text-white"
              required
            />
          </div>
          <div>
            <Label className="text-gray-300">Location</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="bg-[#161b22] border-[#30363d] text-white"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-gray-300">Job Type</Label>
            <select
              value={formData.jobType}
              onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
              className="w-full bg-[#161b22] border border-[#30363d] text-white rounded px-3 py-2"
            >
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>
          <div>
            <Label className="text-gray-300">Salary</Label>
            <Input
              value={formData.salary}
              onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
              placeholder="e.g., ₹8-12 LPA"
              className="bg-[#161b22] border-[#30363d] text-white"
              required
            />
          </div>
          <div>
            <Label className="text-gray-300">Application Deadline</Label>
            <Input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="bg-[#161b22] border-[#30363d] text-white"
              // required // Disabled as backend might not support it yet
            />
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="bg-[#161b22] border-[#30363d] text-white"
            rows={3}
            required
          />
        </div>

        <div>
          <Label className="text-gray-300">Requirements (one per line)</Label>
          <Textarea
            value={formData.requirements}
            onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
            className="bg-[#161b22] border-[#30363d] text-white"
            rows={3}
            required
          />
        </div>

        <div>
          <Label className="text-gray-300">Required Skills (comma-separated)</Label>
          <Input
            value={formData.skills}
            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            placeholder="e.g., Python, Java, React"
            className="bg-[#161b22] border-[#30363d] text-white"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Eligible Departments (comma-separated)</Label>
            <Input
              value={formData.eligibleDepartments}
              onChange={(e) => setFormData({ ...formData, eligibleDepartments: e.target.value })}
              placeholder="e.g., Computer Science, IT"
              className="bg-[#161b22] border-[#30363d] text-white"
              required
            />
          </div>
          <div>
            <Label className="text-gray-300">Eligible Years (comma-separated)</Label>
            <Input
              value={formData.eligibleYears}
              onChange={(e) => setFormData({ ...formData, eligibleYears: e.target.value })}
              placeholder="e.g., 3, 4"
              className="bg-[#161b22] border-[#30363d] text-white"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-gray-300">Min Coding Score: {formData.minCodingScore}%</Label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.minCodingScore}
              onChange={(e) => setFormData({ ...formData, minCodingScore: parseInt(e.target.value) })}
              className="w-full mt-1"
            />
          </div>
          <div>
            <Label className="text-gray-300">Min Aptitude Score: {formData.minAptitudeScore}%</Label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.minAptitudeScore}
              onChange={(e) => setFormData({ ...formData, minAptitudeScore: parseInt(e.target.value) })}
              className="w-full mt-1"
            />
          </div>
          <div>
            <Label className="text-gray-300">Min ATS Score: {formData.minATSScore}%</Label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.minATSScore}
              onChange={(e) => setFormData({ ...formData, minATSScore: parseInt(e.target.value) })}
              className="w-full mt-1"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="submit" disabled={loading} className="bg-[#2EC866] hover:bg-[#26a356] text-black">
            {loading ? 'Saving...' : (initialData ? 'Update Job' : 'Post Job')}
          </Button>
          <Button type="button" onClick={onClose} variant="outline" className="border-[#30363d] text-gray-400">
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
