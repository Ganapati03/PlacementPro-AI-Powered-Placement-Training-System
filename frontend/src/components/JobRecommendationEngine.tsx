import { ArrowLeft, Briefcase, MapPin, Building2, TrendingUp, Search, Filter, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Progress } from './ui/progress';
import { useState } from 'react';

interface JobRecommendationEngineProps {
  onBack: () => void;
}

import api from '../lib/api';
// import { dataManager } from '../lib/dataManager';
import { useEffect } from 'react';

export function JobRecommendationEngine({ onBack }: JobRecommendationEngineProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);

  useEffect(() => {
    loadJobs();
    window.addEventListener('dataUpdate', loadJobs);
    return () => window.removeEventListener('dataUpdate', loadJobs);
  }, []);

  const loadJobs = async () => {
    try {
        const res = await api.get('/jobs');
        const jobs = res.data.map((job: any) => ({
             id: job._id,
             role: job.role,
             company: job.company,
             location: job.location,
             type: job.type,
             posted: new Date(job.posted).toLocaleDateString(),
             skills: job.skills || [],
             matchScore: job.matchScore || 85, // Mock if missing
             logo: job.logo || 'C',
             color: job.color || 'bg-blue-500'
        }));
        setRecommendedJobs(jobs);
    } catch (e) {
        console.error(e);
    }
  };

  const handleApply = async (jobId: string) => {
      try {
          await api.post(`/jobs/${jobId}/apply`);
          alert('Application Submitted Successfully!');
      } catch (e: any) {
          alert(e.response?.data?.message || 'Failed to apply');
      }
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Briefcase className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Job & Internship Recommendations</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Profile Summary */}
        <Card className="bg-[#161b22] border-[#30363d] p-6 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-white text-xl mb-2">Based on your profile</h2>
              <p className="text-gray-400 max-w-2xl">
                We've analyzed your skills (Java, Spring Boot, React), mock test scores (85% avg), and resume to find these opportunities for you.
              </p>
            </div>
            <div className="flex items-center gap-4 bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
              <div className="text-right">
                <p className="text-gray-400 text-xs">Profile Strength</p>
                <p className="text-[#2EC866] font-bold">Excellent</p>
              </div>
              <div className="size-12 rounded-full border-4 border-[#2EC866] flex items-center justify-center text-white font-bold">
                92%
              </div>
            </div>
          </div>
        </Card>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search roles, companies, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#161b22] border-[#30363d] text-white placeholder:text-gray-500"
            />
          </div>
          <Button variant="outline" className="border-[#30363d] text-gray-300 hover:bg-[#161b22]">
            <Filter className="size-4 mr-2" />
            Filters
          </Button>
        </div>

        {/* Job List */}
        <div className="grid grid-cols-1 gap-4">
          {recommendedJobs.map((job) => (
            <Card key={job.id} className="bg-[#161b22] border-[#30363d] p-6 hover:border-[#2EC866] transition-all group">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Logo */}
                <div className={`size-16 rounded-lg ${job.color} flex items-center justify-center text-white font-bold text-xl flex-shrink-0`}>
                  {job.logo}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-2">
                    <div>
                      <h3 className="text-white text-lg font-semibold group-hover:text-[#2EC866] transition-colors">
                        {job.role}
                      </h3>
                      <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
                        <Building2 className="size-4" />
                        <span>{job.company}</span>
                        <span className="mx-1">•</span>
                        <MapPin className="size-4" />
                        <span>{job.location}</span>
                        <span className="mx-1">•</span>
                        <span>{job.posted}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className="bg-[#2EC866]/10 text-[#2EC866] hover:bg-[#2EC866]/20 border-none">
                        {job.matchScore}% Match
                      </Badge>
                      <Badge variant="outline" className="border-[#30363d] text-gray-400">
                        {job.type}
                      </Badge>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    {job.skills.map((skill: string) => (
                      <Badge key={skill} variant="secondary" className="bg-[#0d1117] text-gray-300 hover:bg-[#202630]">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Action */}
                <div className="flex flex-col justify-center gap-2 md:border-l border-[#30363d] md:pl-6">
                  <Button onClick={() => handleApply(job.id)} className="bg-[#2EC866] hover:bg-[#26a356] text-black w-full md:w-auto">
                    Apply Now
                  </Button>
                  <Button variant="ghost" className="text-gray-400 hover:text-white w-full md:w-auto">
                    <Star className="size-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>
              
              {/* Match Reason */}
              <div className="mt-4 pt-4 border-t border-[#30363d] flex items-center gap-2">
                <TrendingUp className="size-4 text-[#2EC866]" />
                <p className="text-sm text-gray-400">
                  <span className="text-[#2EC866]">Why this matches:</span> Your Java and Spring Boot skills are a perfect fit for this role.
                </p>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
