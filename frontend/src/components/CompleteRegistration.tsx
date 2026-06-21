import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { GraduationCap } from 'lucide-react';
import api from '../lib/api';
import VantaBackground from './VantaBackground';

interface CompleteRegistrationProps {
  onComplete: () => void;
  user: any;
}

export function CompleteRegistration({ onComplete, user }: CompleteRegistrationProps) {
  const [enableManualCollege, setEnableManualCollege] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  
  // New Registration Fields
  const [colleges, setColleges] = useState<any[]>([]);
  const [collegeId, setCollegeId] = useState(user.college || '');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [section, setSection] = useState('A');
  const [batch, setBatch] = useState('Batch 2024'); // Default

  // Fetch Colleges
  useEffect(() => {
    api.get('/college/list').then(res => setColleges(res.data)).catch(console.error);
  }, []);

  const handleSubmit = async () => {
    try {
      if ((!collegeId && !collegeName) || !department || !year || !batch) {
        alert('Please fill all required fields');
        return;
      }

      const res = await api.post('/auth/complete-profile', {
        collegeId: !enableManualCollege ? collegeId : undefined,
        collegeName: enableManualCollege ? collegeName : undefined,
        department,
        year,
        section,
        batch
      });

      // Update local storage
      localStorage.setItem('user', JSON.stringify(res.data));
      localStorage.setItem('token', res.data.token);
      
      onComplete();
    } catch (error: any) {
      console.error('Profile completion failed', error);
      alert(error.response?.data?.message || 'Failed to update profile. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
        <VantaBackground />
        <div className="w-full max-w-md space-y-6 relative z-10">
            <Card className="bg-[#161b22] border-[#30363d] p-8">
                <div className="text-center mb-6">
                    <GraduationCap className="size-12 text-[#2EC866] mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-white mb-2">Complete Your Profile</h1>
                    <p className="text-gray-400 text-sm">Please provide your academic details to continue to the dashboard.</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-gray-300">College</Label>
                        {!enableManualCollege ? (
                            <div className="space-y-2">
                                {colleges.length > 0 ? (
                                    <Select value={collegeId} onValueChange={setCollegeId} disabled={!!user.college}>
                                        <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                            <SelectValue placeholder="Select College" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                                            {colleges.map((c: any) => (
                                                <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                ) : (
                                    <p className="text-sm text-gray-500">Loading colleges...</p>
                                )}
                                {!user.college && (
                                    <button 
                                        type="button"
                                        onClick={() => { setEnableManualCollege(true); setCollegeId(''); }}
                                        className="text-xs text-[#2EC866] hover:underline"
                                    >
                                        Can't find your college? Enter manually
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <Input
                                    placeholder="Enter College Name (e.g. IIT Madras)"
                                    value={collegeName}
                                    onChange={(e) => setCollegeName(e.target.value)}
                                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                                />
                                <button 
                                    type="button"
                                    onClick={() => { setEnableManualCollege(false); setCollegeName(''); }}
                                    className="text-xs text-blue-400 hover:underline"
                                >
                                    Back to Selection List
                                </button>
                            </div>
                        )}
                        {user.college && <p className="text-xs text-[#2EC866]">College auto-detected from your email domain.</p>}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-gray-300">Department</Label>
                        <Select value={department} onValueChange={setDepartment}>
                            <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                <SelectValue placeholder="Select Department" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#161b22] border-[#30363d]">
                                <SelectItem value="CSE">Computer Science</SelectItem>
                                <SelectItem value="ECE">Electronics & Communication</SelectItem>
                                <SelectItem value="EEE">Electrical & Electronics</SelectItem>
                                <SelectItem value="MECH">Mechanical</SelectItem>
                                <SelectItem value="CIVIL">Civil</SelectItem>
                                <SelectItem value="IT">Information Technology</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <Label className="text-gray-300">Year</Label>
                            <Select value={year} onValueChange={setYear}>
                                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                    <SelectValue placeholder="Year" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#161b22] border-[#30363d]">
                                    <SelectItem value="1">1st Year</SelectItem>
                                    <SelectItem value="2">2nd Year</SelectItem>
                                    <SelectItem value="3">3rd Year</SelectItem>
                                    <SelectItem value="4">4th Year</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-300">Section</Label>
                            <Select value={section} onValueChange={setSection}>
                                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                    <SelectValue placeholder="Section" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#161b22] border-[#30363d]">
                                    <SelectItem value="A">Section A</SelectItem>
                                    <SelectItem value="B">Section B</SelectItem>
                                    <SelectItem value="C">Section C</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                     <div className="space-y-2">
                        <Label className="text-gray-300">Batch / Academic Year</Label>
                        <Input 
                            value={batch} 
                            onChange={(e) => setBatch(e.target.value)} 
                            className="bg-[#0d1117] border-[#30363d] text-white"
                            placeholder="e.g. Batch 2024"
                        />
                    </div>

                    <Button onClick={handleSubmit} className="w-full bg-[#2EC866] hover:bg-[#26a356] text-black mt-4">
                        Complete Registration
                    </Button>
                </div>
            </Card>
        </div>
    </div>
  );
}
