import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Briefcase, Building, MapPin, X } from 'lucide-react';
import api from '../lib/api';

interface PostJobProps {
    onJobPosted?: () => void;
    onCancel: () => void;
}

export function PostJobForm({ onJobPosted, onCancel }: PostJobProps) {
    const [formData, setFormData] = useState({
        role: '',
        location: '',
        type: 'Full Time',
        salary: '',
        requirements: '',
        description: '',
        skills: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/company/jobs', {
                ...formData,
                skills: formData.skills.split(',').map(s => s.trim()) // Process skills
            });
            if (onJobPosted) onJobPosted();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to post job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="bg-[#161b22] border-[#30363d] max-w-2xl mx-auto">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                    <Briefcase className="text-[#2EC866]" /> Post New Job
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={onCancel}><X className="size-4" /></Button>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="text-red-500 text-sm mb-2">{error}</div>}
                    <div className="space-y-2">
                        <Label htmlFor="role" className="text-gray-300">Job Role / Title</Label>
                        <Input id="role" value={formData.role} onChange={handleChange} placeholder="e.g. Software Engineer" className="bg-[#0d1117] border-[#30363d] text-white" required />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="location" className="text-gray-300">Location</Label>
                            <Input id="location" value={formData.location} onChange={handleChange} placeholder="e.g. Bangalore" className="bg-[#0d1117] border-[#30363d] text-white" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="type" className="text-gray-300">Employment Type</Label>
                            <select id="type" value={formData.type} onChange={handleChange} className="w-full h-10 px-3 bg-[#0d1117] border border-[#30363d] rounded-md text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2EC866]">
                                <option value="Full Time">Full Time</option>
                                <option value="Internship">Internship</option>
                                <option value="Contract">Contract</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="salary" className="text-gray-300">Salary Range</Label>
                        <Input id="salary" value={formData.salary} onChange={handleChange} placeholder="e.g. 10 - 15 LPA" className="bg-[#0d1117] border-[#30363d] text-white" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="skills" className="text-gray-300">Required Skills (Comma separated)</Label>
                        <Input id="skills" value={formData.skills} onChange={handleChange} placeholder="React, Node.js, Python" className="bg-[#0d1117] border-[#30363d] text-white" />
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="requirements" className="text-gray-300">Key Requirements / Eligibility</Label>
                        <Textarea id="requirements" value={formData.requirements} onChange={handleChange} placeholder="Minimum 7.0 CGPA, etc." className="bg-[#0d1117] border-[#30363d] text-white min-h-[80px]" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-gray-300">Job Description</Label>
                        <Textarea id="description" value={formData.description} onChange={handleChange} placeholder="Describe the role and responsibilities..." className="bg-[#0d1117] border-[#30363d] text-white min-h-[120px]" />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="ghost" onClick={onCancel} className="text-gray-300">Cancel</Button>
                        <Button type="submit" disabled={loading} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                            {loading ? 'Posting...' : 'Post Job'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
