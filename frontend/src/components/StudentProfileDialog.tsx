import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
    User, 
    Mail, 
    Phone, 
    Briefcase, 
    BookOpen, 
    Award, 
    FileText, 
    MapPin, 
    CheckCircle,
    Calendar,
    GraduationCap,
    X
} from 'lucide-react';
import api from '../lib/api';

interface StudentProfileDialogProps {
    open: boolean;
    onClose: () => void;
    student: any; // Using any for flexibility, similar to Dashboard
}

export function StudentProfileDialog({ open, onClose, student }: StudentProfileDialogProps) {
    console.log("StudentProfileDialog Rendered. Open:", open, "Student:", student);

    // Resume preview modal state (medium-sized popup for company admin resume view)
    const [showResumePreview, setShowResumePreview] = useState(false);
    const [resumePreviewUrl, setResumePreviewUrl] = useState<string | null>(null);
    const [loadingResume, setLoadingResume] = useState(false);
    const [resumeError, setResumeError] = useState<string | null>(null);

    // Clean up object URL when modal unmounts or URL changes
    useEffect(() => {
        return () => {
            if (resumePreviewUrl) {
                URL.revokeObjectURL(resumePreviewUrl);
            }
        };
    }, [resumePreviewUrl]);

    const closeResumePreview = () => {
        setShowResumePreview(false);
        setResumeError(null);
    };

    const handlePreviewResume = async () => {
        if (!student?.resume) return;
        setLoadingResume(true);
        setResumeError(null);

        try {
            // Use authenticated API client so protected PDFs after login are readable
            const response = await api.get(student.resume, {
                responseType: 'blob',
            });

            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const url = URL.createObjectURL(pdfBlob);
            setResumePreviewUrl(url);
            setShowResumePreview(true);
        } catch (error: any) {
            console.error('Failed to load resume preview:', error);
            const message =
                error?.response?.status === 401
                    ? 'You are not authorized to view this resume. Please log in again.'
                    : 'Failed to load resume. Please try again.';
            setResumeError(message);
        } finally {
            setLoadingResume(false);
        }
    };
    
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent 
                className="bg-[#020617] border border-[#1f2937] text-white max-w-3xl w-full max-h-[85vh] overflow-y-auto custom-scrollbar rounded-xl shadow-2xl"
                style={{ 
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 9999,
                    display: open ? 'grid' : 'none'
                }}
            >
                {!student ? (
                    <div className="p-8 text-center">
                        <p className="text-gray-400">No student data available</p>
                    </div>
                ) : (
                    <>
                <DialogHeader className="border-b border-[#30363d] pb-4">
                    <DialogTitle className="flex items-center gap-3 text-2xl">
                        <User className="size-6 text-[#2EC866]" />
                        Student Profile
                    </DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Detailed view of {student.name}'s profile, scores, and resume.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        {/* Profile Image */}
                        <div className="shrink-0">
                            {student.profilePicture ? (
                                <img 
                                    src={student.profilePicture} 
                                    alt={student.name} 
                                    className="w-32 h-32 rounded-full object-cover border-4 border-[#30363d]"
                                />
                            ) : (
                                <div className="w-32 h-32 rounded-full bg-[#0d1117] border-4 border-[#30363d] flex items-center justify-center">
                                    <User className="w-16 h-16 text-gray-400" />
                                </div>
                            )}
                        </div>

                        {/* Basic Info */}
                        <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold text-white">{student.name}</h2>
                                {student.verified && (
                                    <Badge className="bg-green-500/20 text-green-500 border-none">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Verified
                                    </Badge>
                                )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-gray-300">
                                <div className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-gray-500" />
                                    <span>{student.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-gray-500" />
                                    <span>{student.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-gray-500" />
                                    <span>{student.location || 'Location not specified'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Scores Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Coding Score</p>
                                <p className="text-2xl font-bold text-[#2EC866]">{student.codingScore || 0}%</p>
                            </div>
                            <Award className="w-8 h-8 text-[#2EC866] opacity-50" />
                        </div>
                        <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Aptitude Score</p>
                                <p className="text-2xl font-bold text-blue-500">{student.aptitudeScore || 0}%</p>
                            </div>
                            <Award className="w-8 h-8 text-blue-500 opacity-50" />
                        </div>
                        <div className="bg-[#0d1117] p-4 rounded-lg border border-[#30363d] flex items-center justify-between">
                            <div>
                                <p className="text-gray-400 text-sm">Resume ATS Score</p>
                                <p className="text-2xl font-bold text-yellow-500">{student.resumeScore || 0}%</p>
                            </div>
                            <FileText className="w-8 h-8 text-yellow-500 opacity-50" />
                        </div>
                    </div>

                    {/* Academic Info */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-[#2EC866]" />
                            Academic Details
                        </h3>
                        <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-4 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">College</p>
                                    <p className="text-white">{student.collegeName || (typeof student.college === 'object' ? student.college?.name : student.college) || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Department</p>
                                    <p className="text-white">{student.department || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Year / Batch</p>
                                    <p className="text-white">Year {student.year || 'N/A'} • Batch {student.batch || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">CGPA / Percentage</p>
                                    <p className="text-white">{student.cgpa ? `${student.cgpa} CGPA` : 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Skills */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-[#2EC866]" />
                            Skills
                        </h3>
                        <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-4">
                            {(student.skills || []).length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {(student.skills || []).map((skill: string, index: number) => (
                                        <Badge key={index} variant="outline" className="border-[#30363d] text-gray-300">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">No skills listed</p>
                            )}
                        </div>
                    </div>
                    
                    {/* Resume */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <FileText className="w-5 h-5 text-[#2EC866]" />
                            Resume
                        </h3>
                         <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-[#161b22] rounded-lg border border-[#30363d]">
                                    <FileText className="w-8 h-8 text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-white font-medium">Student Resume</p>
                                    <p className="text-sm text-gray-500">
                                        ATS Score: <span className={student.resumeScore >= 70 ? "text-green-500" : "text-yellow-500"}>{student.resumeScore || 0}%</span>
                                    </p>
                                </div>
                            </div>
                            
                            {student.resume ? (
                                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                                    <Button 
                                        className="bg-[#2EC866] hover:bg-[#26a356] text-black flex-1"
                                        type="button"
                                        onClick={handlePreviewResume}
                                        disabled={loadingResume}
                                    >
                                        {loadingResume ? 'Opening...' : 'View Resume'}
                                    </Button>
                                    <Button 
                                        variant="outline"
                                        className="border-[#30363d] text-gray-200 flex-1"
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                // Use authenticated API client for downloading as well
                                                const response = await api.get(student.resume, {
                                                    responseType: 'blob',
                                                });
                                                const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
                                                const url = window.URL.createObjectURL(pdfBlob);
                                                const link = document.createElement('a');
                                                link.href = url;
                                                link.download = `${student.name.replace(/\s+/g, '_')}_Resume.pdf`;
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                                window.URL.revokeObjectURL(url);
                                            } catch (error) {
                                                console.error('Download failed:', error);
                                                window.open(student.resume, '_blank');
                                            }
                                        }}
                                    >
                                        Download Resume
                                    </Button>
                                </div>
                            ) : (
                                <Button disabled variant="outline" className="border-[#30363d] text-gray-500">
                                    No Resume Uploaded
                                </Button>
                            )}
                        </div>
                    </div>

                </div>
                    </>
                )}
            </DialogContent>

            {/* Medium-sized popup for inline PDF preview (used in company admin view) */}
            {showResumePreview && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60">
                    <div className="bg-[#161b22] border border-[#30363d] rounded-lg w-full max-w-3xl h-[70vh] flex flex-col shadow-xl relative">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-[#30363d]">
                            <div>
                                <h2 className="text-white text-lg font-semibold">Resume Preview</h2>
                                {student?.name && (
                                    <p className="text-xs text-gray-400 mt-0.5">{student.name}</p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={closeResumePreview}
                                className="text-gray-400 hover:text-white rounded-full p-1 hover:bg-white/5"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 bg-[#0d1117] relative">
                            {resumeError && (
                                <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
                                    <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg px-4 py-3">
                                        {resumeError}
                                    </p>
                                </div>
                            )}
                            {!resumeError && resumePreviewUrl && (
                                <iframe
                                    src={resumePreviewUrl}
                                    title="Resume Preview"
                                    className="w-full h-full border-0 rounded-b-lg"
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </Dialog>
    );
}
