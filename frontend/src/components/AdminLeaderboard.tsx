import { Trophy, Medal, Search, Filter, Download } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useState, useEffect } from 'react';
import api from '../lib/api';

interface StartLeaderboardEntry {
    rank: number;
    name: string;
    dept: string;
    year: string;
    score: number;
    coding: number;
    aptitude: number;
    badges: number;
}

export function AdminLeaderboard() {
  const [filter, setFilter] = useState('overall');
  const [leaderboardData, setLeaderboardData] = useState<StartLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
        try {
            const { data } = await api.get('/admin/leaderboard');
            setLeaderboardData(data);
        } catch (error) {
            console.error("Failed to fetch admin leaderboard", error);
        } finally {
            setLoading(false);
        }
    };
    fetchLeaderboard();
  }, []);

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 2: return 'text-gray-300 bg-gray-500/10 border-gray-500/20';
      case 3: return 'text-amber-600 bg-amber-600/10 border-amber-600/20';
      default: return 'text-gray-400 bg-[#0d1117] border-[#30363d]';
    }
  };

  const getTrophyColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-500';
      case 2: return 'text-gray-300';
      case 3: return 'text-amber-600';
      default: return 'text-gray-500';
    }
  };

  if (loading) {
      return <div className="text-white text-center p-8">Loading Leaderboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-white text-xl font-bold flex items-center gap-2">
             <Trophy className="size-6 text-[#2EC866]" />
             Student Leaderboard
           </h2>
           <p className="text-gray-400 text-sm">Top performing students across all batches</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                <Download className="size-4 mr-2" /> Export CSV
            </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-[#161b22] border-[#30363d] p-4">
        <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input 
                  placeholder="Search student name..." 
                  className="pl-10 bg-[#0d1117] border-[#30363d] text-white"
                />
            </div>
            <div className="flex gap-4">
                <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-[180px] bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                        <SelectItem value="overall">Overall Score</SelectItem>
                        <SelectItem value="coding">Coding Proficiency</SelectItem>
                        <SelectItem value="aptitude">Aptitude Skills</SelectItem>
                    </SelectContent>
                </Select>
                 <Select defaultValue="all">
                    <SelectTrigger className="w-[150px] bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                        <SelectItem value="all">All Depts</SelectItem>
                        <SelectItem value="cse">CSE</SelectItem>
                        <SelectItem value="ece">ECE</SelectItem>
                        <SelectItem value="eee">EEE</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
      </Card>

      {/* Leaderboard Table */}
      <div className="grid gap-4">
        {leaderboardData.length === 0 ? (
            <div className="text-white text-center p-8">No leaderboard data found.</div>
        ) : (
        leaderboardData.map((student) => (
            <Card key={student.rank} className="bg-[#161b22] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors">
                <div className="flex items-center gap-4">
                    <div className={`size-10 rounded-full flex items-center justify-center border ${getRankStyle(student.rank)} font-bold text-lg`}>
                        {student.rank <= 3 ? <Medal className="size-5" /> : student.rank}
                    </div>
                    
                    <div className="flex-1">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-white font-semibold text-lg">{student.name}</h3>
                                <div className="flex gap-3 text-sm text-gray-400">
                                    <span>{student.dept} - {student.year || '4th'} Year</span>
                                    <span>•</span>
                                    <span className="text-[#2EC866]">{student.badges} Badges</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-white">{student.score}</div>
                                <div className="text-xs text-gray-400">Total Points</div>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400">Coding</span>
                                    <span className="text-white">{student.coding}%</span>
                                </div>
                                <div className="h-1.5 bg-[#0d1117] rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-blue-500 rounded-full" 
                                        style={{ width: `${student.coding}%` }}
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400">Aptitude</span>
                                    <span className="text-white">{student.aptitude}%</span>
                                </div>
                                <div className="h-1.5 bg-[#0d1117] rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-purple-500 rounded-full" 
                                        style={{ width: `${student.aptitude}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        )))}
      </div>
    </div>
  );
}
