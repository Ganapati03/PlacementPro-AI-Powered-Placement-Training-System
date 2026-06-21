export interface JobPosting {
  id: string;
  companyId: string;
  title: string;
  jobType: string;
  status: 'active' | 'closed' | 'draft';
  location: string;
  salary: string;
  description: string;
  skills: string[];
  applicationsCount: number;
  deadline: string;
  minCodingScore: number;
  minAptitudeScore: number;
  minATSScore: number;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  collegeId: string;
  collegeName: string;
  department: string;
  year: number;
  skills: string[];
  codingScore: number;
  aptitudeScore: number;
  atsScore: number;
  verified: boolean;
}

export interface Application {
  id: string;
  studentId: string;
  jobId: string;
  appliedDate: string;
  status: 'selected' | 'shortlisted' | 'interview_scheduled' | 'rejected' | 'pending';
}

export interface Shortlist {
  id: string;
  studentId: string;
  jobId: string;
  companyId: string;
  status: 'selected' | 'interview_scheduled' | 'shortlisted';
  shortlistedDate: string;
  notes?: string;
  interviewDate?: string;
}

export interface College {
  id: string;
  name: string;
}
