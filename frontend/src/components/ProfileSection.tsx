
import { useState, useEffect, useRef } from 'react';
import { User, Users, Mail, Phone, Github, Linkedin, Camera, Save, MapPin, Building2, Calendar, BookOpen, Loader2, Briefcase, X, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import api from '../lib/api';

interface ProfileSectionProps {
  onBack: () => void;
}

export function ProfileSection({ onBack }: ProfileSectionProps) {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        role: '',
        department: '',
        year: '',
        section: '',
        bio: '',
        phone: '',
        skills: [] as string[],
        githubLink: '',
        linkedinLink: '',
        profilePicture: '',
        resume: ''
    });

    // Form state
    const [formData, setFormData] = useState({ ...profile });
    const [newSkill, setNewSkill] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/auth/me'); // Or /student/profile which gives stats too
            // Since /auth/me returns basic info, let's use the user object from local storage if needed, or fetch full profile if we add that endpoint.
            // Actually, let's assume /auth/me returns the updated fields from our User model update.
            // Wait, /auth/me in authController only returns id, name, email, role. We need to update it or use /student/profile.
            
            // Let's use /student/profile which returns { user, stats }.
            const profileRes = await api.get('/student/profile');
            const userData = profileRes.data.user;
            
            setProfile({
                name: userData.name || '',
                email: userData.email || '',
                role: userData.role || '',
                department: userData.department || '',
                year: userData.year || '',
                section: userData.section || '',
                bio: userData.bio || '',
                phone: userData.phone || '',
                skills: userData.skills || [],
                githubLink: userData.githubLink || '',
                linkedinLink: userData.linkedinLink || '',
                profilePicture: userData.profilePicture || '',
                resume: userData.resume || ''
            });
            setFormData({
                name: userData.name || '',
                email: userData.email || '',
                role: userData.role || '',
                department: userData.department || '',
                year: userData.year || '',
                section: userData.section || '',
                bio: userData.bio || '',
                phone: userData.phone || '',
                skills: userData.skills || [],
                githubLink: userData.githubLink || '',
                linkedinLink: userData.linkedinLink || '',
                profilePicture: userData.profilePicture || '',
                resume: userData.resume || ''
            });

        } catch (error) {
            console.error("Failed to fetch profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddSkill = () => {
        if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
            setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setFormData(prev => ({ 
            ...prev, 
            skills: prev.skills.filter(skill => skill !== skillToRemove) 
        }));
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // Upload to Cloudinary immediately
            try {
                const formData = new FormData();
                formData.append('image', file);
                
                // Show loading state for image if needed, or just optimism
                const res = await api.post('/upload/profile-picture', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                
                if (res.data.success) {
                     setFormData(prev => ({ ...prev, profilePicture: res.data.url }));
                }
            } catch (error) {
                console.error('Failed to upload image:', error);
                alert('Failed to upload profile picture');
            }
        }
    };

    const [uploadingResume, setUploadingResume] = useState(false);

    const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setUploadingResume(true);
            try {
                const formData = new FormData();
                formData.append('resume', file);
                
                const res = await api.post('/upload/resume', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                
                if (res.data.success) {
                     setFormData(prev => ({ ...prev, resume: res.data.url }));
                     alert('Resume uploaded successfully!');
                }
            } catch (error: any) {
                console.error('Failed to upload resume:', error);
                const errorMsg = error.response?.data?.message || 'Failed to upload resume';
                alert(errorMsg);
            } finally {
                setUploadingResume(false);
            }
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await api.put('/student/profile', {
                name: formData.name,
                bio: formData.bio,
                phone: formData.phone,
                skills: formData.skills,
                githubLink: formData.githubLink,
                linkedinLink: formData.linkedinLink,
                profilePicture: formData.profilePicture
            });
            
            // Update session storage user if needed
            const currentUser = JSON.parse(sessionStorage.getItem('user') || '{}');
            sessionStorage.setItem('user', JSON.stringify({ ...currentUser, ...res.data }));
            
            setProfile(prev => ({ ...prev, ...formData }));
            alert('Profile Updated Successfully!');
        } catch (error) {
            console.error("Failed to update profile", error);
            alert('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0d1117]">
                <Loader2 className="h-8 w-8 animate-spin text-[#2EC866]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0d1117] p-6 text-white">
            <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-y-4">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-gray-400 hover:text-white" onClick={onBack}>
                            ← Back
                        </Button>
                        <h1 className="text-2xl font-bold text-[#2EC866]">My Profile</h1>
                    </div>
                    <Button onClick={handleSave} disabled={saving} className="bg-[#2EC866] hover:bg-[#25a052] text-black">
                        {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        Save Changes
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Sidebar: Avatar & Quick Stats - Spans 4 columns */}
                    <div className="lg:col-span-4 space-y-6">
                        <Card className="bg-[#161b22] border-[#30363d] overflow-hidden">
                            <div className="h-32 bg-gradient-to-r from-[#2EC866]/20 to-[#2EC866]/5" />
                            <CardContent className="relative z-10 pt-0 flex flex-col items-center text-center -mt-16 pb-8">
                                <div className="relative group mb-4">
                                    <Avatar className="h-32 w-32 border-4 border-[#161b22] shadow-xl">
                                        <AvatarImage src={formData.profilePicture} className="object-cover" />
                                        <AvatarFallback className="bg-[#0d1117] text-4xl text-gray-500">
                                            {formData.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div 
                                        className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-transparent"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Camera className="h-8 w-8 text-white" />
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                </div>
                                
                                <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
                                <p className="text-gray-400 mb-6">{profile.email}</p>

                                <div className="w-full space-y-4 border-t border-[#30363d] pt-6 text-left">
                                     <div className="space-y-1">
                                        <Label className="text-gray-400 text-xs uppercase tracking-wider">Department</Label>
                                         <select 
                                            name="department"
                                            value={formData.department}
                                            onChange={(e) => setFormData(prev => ({...prev, department: e.target.value}))}
                                            className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white focus:border-[#2EC866]"
                                         >
                                            <option value="">Select Dept</option>
                                            <option value="CSE">Computer Science</option>
                                            <option value="ECE">Electronics & Communication</option>
                                            <option value="EEE">Electrical & Electronics</option>
                                            <option value="MECH">Mechanical</option>
                                            <option value="CIVIL">Civil</option>
                                            <option value="IT">Information Technology</option>
                                         </select>
                                     </div>

                                    <div className="grid grid-cols-2 gap-4">
                                         <div className="space-y-1">
                                            <Label className="text-gray-400 text-xs uppercase tracking-wider">Year</Label>
                                            <select 
                                                name="year"
                                                value={formData.year}
                                                onChange={(e) => setFormData(prev => ({...prev, year: e.target.value}))}
                                                className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white focus:border-[#2EC866]"
                                            >
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                                <option value="3">3</option>
                                                <option value="4">4</option>
                                            </select>
                                         </div>
                                         <div className="space-y-1">
                                            <Label className="text-gray-400 text-xs uppercase tracking-wider">Section</Label>
                                             <select 
                                                name="section"
                                                value={formData.section}
                                                onChange={(e) => setFormData(prev => ({...prev, section: e.target.value}))}
                                                className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-white focus:border-[#2EC866]"
                                            >
                                                <option value="A">A</option>
                                                <option value="B">B</option>
                                                <option value="C">C</option>
                                            </select>
                                         </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Content: Forms - Spans 8 columns */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* Personal Details */}
                        <Card className="bg-[#161b22] border-[#30363d]">
                            <CardHeader className="border-b border-[#30363d] pb-4">
                                <div className="flex items-center gap-2">
                                    <User className="size-5 text-[#2EC866]" />
                                    <CardTitle>Personal Information</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="text-gray-400">Full Name</Label>
                                        <Input 
                                            id="name" 
                                            name="name" 
                                            value={formData.name} 
                                            onChange={handleInputChange}
                                            className="bg-[#0d1117] border-[#30363d] focus:border-[#2EC866]" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-gray-400">Phone Number</Label>
                                        <Input 
                                            id="phone" 
                                            name="phone"
                                            placeholder="+91 9876543210" 
                                            value={formData.phone} 
                                            onChange={handleInputChange}
                                            className="bg-[#0d1117] border-[#30363d] focus:border-[#2EC866]" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bio" className="text-gray-400">Bio</Label>
                                    <Textarea 
                                        id="bio" 
                                        name="bio"
                                        placeholder="Tell us a bit about yourself..."
                                        value={formData.bio} 
                                        onChange={handleInputChange}
                                        className="bg-[#0d1117] border-[#30363d] min-h-[120px] focus:border-[#2EC866]" 
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Resume Section */}
                        <Card className="bg-[#161b22] border-[#30363d]">
                            <CardHeader className="border-b border-[#30363d] pb-4">
                                <div className="flex items-center gap-2">
                                    <FileText className="size-5 text-[#2EC866]" />
                                    <CardTitle>Resume</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="flex flex-col gap-4">
                                    {formData.resume ? (
                                        <div className="flex items-center justify-between p-4 bg-[#0d1117] border border-[#30363d] rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <FileText className="size-8 text-blue-400" />
                                                <div>
                                                    <p className="font-medium text-white">Current Resume</p>
                                                    {/* Debug Log */}

                                                    <a 
                                                        href={formData.resume} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-[#2EC866] hover:underline"
                                                    >
                                                        View Document
                                                    </a>
                                                </div>
                                            </div>
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={() => document.getElementById('resume-upload')?.click()}
                                                className="border-[#30363d] text-gray-400 hover:text-white"
                                            >
                                                Replace
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="text-center p-8 border-2 border-dashed border-[#30363d] rounded-lg bg-[#0d1117]/50">
                                            <div className="flex justify-center mb-3">
                                                <div className="p-3 bg-[#161b22] rounded-full">
                                                    <FileText className="size-6 text-gray-400" />
                                                </div>
                                            </div>
                                            <h3 className="text-lg font-medium text-white mb-1">Upload your Resume</h3>
                                            <p className="text-sm text-gray-400 mb-4">PDF, DOC, DOCX up to 5MB</p>
                                            <Button 
                                                onClick={() => document.getElementById('resume-upload')?.click()}
                                                className="bg-[#2EC866] text-black hover:bg-[#25a052]"
                                            >
                                                Select File
                                            </Button>
                                        </div>
                                    )}
                                    
                                    <input 
                                        id="resume-upload"
                                        type="file" 
                                        className="hidden" 
                                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        onChange={handleResumeUpload}
                                    />
                                    {uploadingResume && (
                                        <div className="flex items-center gap-2 text-sm text-gray-400 justify-center">
                                            <Loader2 className="h-4 w-4 animate-spin text-[#2EC866]" />
                                            Uploading resume...
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Professional & Skills */}
                        <Card className="bg-[#161b22] border-[#30363d]">
                             <CardHeader className="border-b border-[#30363d] pb-4">
                                <div className="flex items-center gap-2">
                                    <Briefcase className="size-5 text-[#2EC866]" />
                                    <CardTitle>Professional & Skills</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-gray-400 flex items-center gap-2">
                                            <Github className="size-4" /> GitHub Profile
                                        </Label>
                                        <Input 
                                            name="githubLink"
                                            placeholder="https://github.com/username" 
                                            value={formData.githubLink} 
                                            onChange={handleInputChange}
                                            className="bg-[#0d1117] border-[#30363d] focus:border-[#2EC866]" 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-gray-400 flex items-center gap-2">
                                            <Linkedin className="size-4" /> LinkedIn Profile
                                        </Label>
                                        <Input 
                                            name="linkedinLink"
                                            placeholder="https://linkedin.com/in/username" 
                                            value={formData.linkedinLink} 
                                            onChange={handleInputChange}
                                            className="bg-[#0d1117] border-[#30363d] focus:border-[#2EC866]" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Label className="text-gray-400">Skills & Expertise</Label>
                                    <div className="flex gap-3">
                                        <Input 
                                            placeholder="Add a skill (e.g. React, Python)" 
                                            value={newSkill}
                                            onChange={(e) => setNewSkill(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                                            className="bg-[#0d1117] border-[#30363d] focus:border-[#2EC866]" 
                                        />
                                        <Button onClick={handleAddSkill} className="bg-[#2EC866] text-black hover:bg-[#25a052]">Add</Button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 min-h-[40px] p-4 bg-[#0d1117] rounded-lg border border-[#30363d] border-dashed">
                                        {formData.skills.length === 0 && (
                                            <span className="text-gray-600 text-sm italic">No skills added yet.</span>
                                        )}
                                        {formData.skills.map((skill, index) => (
                                            <Badge key={index} className="bg-[#161b22] text-[#2EC866] border border-[#2EC866]/30 hover:bg-[#2EC866]/10 px-3 py-1 flex items-center gap-2 transition-all">
                                                {skill}
                                                <button onClick={() => handleRemoveSkill(skill)} className="hover:text-red-400 transition-colors">
                                                    <X className="size-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
