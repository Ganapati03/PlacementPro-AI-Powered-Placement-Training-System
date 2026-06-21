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
  const [deptFilter, setDeptFilter] = useState('all');
  const [leaderboardData, setLeaderboardData] = useState<StartLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedStudent, setSelectedStudent] = useState<StartLeaderboardEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleStudentClick = (student: StartLeaderboardEntry) => {
      setSelectedStudent(student);
      setIsModalOpen(true);
  };


  useEffect(() => {
    const fetchLeaderboard = async () => {
        try {
            const queryParams = new URLSearchParams();
            if (filter !== 'overall') queryParams.append('category', filter);
            if (deptFilter !== 'all') queryParams.append('dept', deptFilter);
            
            const { data } = await api.get(`/admin/leaderboard?${queryParams.toString()}`);
            setLeaderboardData(data);
        } catch (error) {
            console.error("Failed to fetch admin leaderboard", error);
        } finally {
            setLoading(false);
        }
    };
    fetchLeaderboard();
  }, [filter, deptFilter]);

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
                <Select defaultValue="all" value={deptFilter} onValueChange={setDeptFilter}>
                    <SelectTrigger className="w-[150px] bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                        <SelectItem value="all">All Depts</SelectItem>
                        <SelectItem value="CSE">CSE</SelectItem>
                        <SelectItem value="ECE">ECE</SelectItem>
                        <SelectItem value="EEE">EEE</SelectItem>
                        <SelectItem value="MECH">MECH</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
      </Card>

      {/* Top 3 Podium */}
      {leaderboardData.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 items-end">
              {/* 2nd Place */}
              <Card 
                  onClick={() => handleStudentClick(leaderboardData[1])}
                  className="bg-[#161b22] border-[#30363d] p-6 flex flex-col items-center relative order-2 md:order-1 h-fit cursor-pointer hover:border-slate-400 transition-all hover:scale-105"
              >
                  <div className="size-16 rounded-full border-2 border-slate-400 bg-slate-400/10 flex items-center justify-center text-xl font-bold text-slate-400 mb-2">
                      2
                  </div>
                  <h3 className="text-white font-bold text-lg text-center truncate w-full">{leaderboardData[1].name}</h3>
                  <p className="text-slate-400 text-sm mb-4">{leaderboardData[1].dept}</p>
                  <div className="text-2xl font-bold text-[#2EC866]">{leaderboardData[1].score}</div>
                  <div className="absolute -top-3">
                      <Medal className="size-6 text-slate-400" />
                  </div>
              </Card>

              {/* 1st Place - Taller */}
              <Card 
                  onClick={() => handleStudentClick(leaderboardData[0])}
                  className="bg-[#161b22] border-[#2EC866] p-8 flex flex-col items-center relative order-1 md:order-2 shadow-[0_0_20px_rgba(46,200,102,0.1)] cursor-pointer hover:scale-110 transition-transform"
              >
                  <div className="absolute -top-6">
                      <Trophy className="size-12 text-yellow-500 drop-shadow-lg" />
                  </div>
                  <div className="size-20 rounded-full border-2 border-yellow-500 bg-yellow-500/10 flex items-center justify-center text-2xl font-bold text-yellow-500 mb-2 mt-4">
                      1
                  </div>
                  <h3 className="text-white font-bold text-xl text-center truncate w-full">{leaderboardData[0].name}</h3>
                  <p className="text-yellow-500/80 text-sm mb-4 font-medium">Top Performer</p>
                  <div className="text-3xl font-bold text-[#2EC866]">{leaderboardData[0].score}</div>
              </Card>

              {/* 3rd Place */}
              <Card 
                  onClick={() => handleStudentClick(leaderboardData[2])}
                  className="bg-[#161b22] border-[#30363d] p-6 flex flex-col items-center relative order-3 h-fit cursor-pointer hover:border-amber-700 transition-all hover:scale-105"
              >
                  <div className="size-16 rounded-full border-2 border-amber-700 bg-amber-700/10 flex items-center justify-center text-xl font-bold text-amber-700 mb-2">
                        3
                  </div>
                  <h3 className="text-white font-bold text-lg text-center truncate w-full">{leaderboardData[2].name}</h3>
                  <p className="text-amber-700 text-sm mb-4">{leaderboardData[2].dept}</p>
                  <div className="text-2xl font-bold text-[#2EC866]">{leaderboardData[2].score}</div>
                  <div className="absolute -top-3">
                      <Medal className="size-6 text-amber-700" />
                  </div>
              </Card>
          </div>
      )}

      {/* Leaderboard Table */}
      <div className="grid gap-4">
        {leaderboardData.length === 0 ? (
            <div className="text-white text-center p-8">No leaderboard data found.</div>
        ) : (
        leaderboardData.map((student) => (
            <Card 
                key={student.rank} 
                onClick={() => handleStudentClick(student)}
                className="bg-[#161b22] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors cursor-pointer group"
            >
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

      {/* Student Details Dialog */}
      {selectedStudent && (
          <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity ${isModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6 w-full max-w-2xl transform transition-transform scale-100 shadow-2xl">
                  <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                          <div className={`size-16 rounded-full flex items-center justify-center border-2 ${getRankStyle(selectedStudent.rank)} text-2xl font-bold`}>
                              #{selectedStudent.rank}
                          </div>
                          <div>
                              <h2 className="text-2xl font-bold text-white">{selectedStudent.name}</h2>
                              <div className="flex items-center gap-2 text-gray-400 mt-1">
                                  <span>{selectedStudent.dept}</span>
                                  <span>•</span>
                                  <span>Year {selectedStudent.year}</span>
                                  <span>•</span>
                                  <span className="text-[#2EC866] font-medium">{selectedStudent.score} Points</span>
                              </div>
                          </div>
                      </div>
                      <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                          ✕
                      </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                       <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
                            <h4 className="text-gray-400 text-sm mb-2">Coding Proficiency</h4>
                            <div className="text-3xl font-bold text-blue-400 mb-2">{selectedStudent.coding}%</div>
                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${selectedStudent.coding}%` }} />
                            </div>
                       </div>
                       <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
                            <h4 className="text-gray-400 text-sm mb-2">Aptitude Score</h4>
                            <div className="text-3xl font-bold text-purple-400 mb-2">{selectedStudent.aptitude}%</div>
                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div className="h-full bg-purple-500" style={{ width: `${selectedStudent.aptitude}%` }} />
                            </div>
                       </div>
                  </div>

                  {/* Weekly Performance Graph */}
                  <div className="bg-[#0d1117] p-4 rounded border border-[#30363d] mb-6">
                      <h4 className="text-white text-sm mb-4 font-semibold">Weekly Performance Trend</h4>
                      <div className="flex items-end justify-between gap-2 h-32">
                          {[
                              { label: 'Week 1', val: Math.max(40, selectedStudent.score - 30) },
                              { label: 'Week 2', val: Math.max(45, selectedStudent.score - 20) },
                              { label: 'Week 3', val: Math.max(50, selectedStudent.score - 15) },
                              { label: 'Week 4', val: Math.max(60, selectedStudent.score - 5) },
                              { label: 'Current', val: selectedStudent.score }
                          ].map((point, i) => (
                              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                                  <div className="relative w-full flex-1 flex items-end bg-[#161b22] rounded-t overflow-hidden">
                                      <div 
                                          className="w-full bg-[#2EC866] hover:bg-[#26a356] transition-all duration-500 ease-out"
                                          style={{ height: `${point.val}%` }}
                                      >
                                          {/* Tooltip */}
                                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded whitespace-nowrap z-10 pointer-events-none transition-opacity">
                                              {point.val}%
                                          </div>
                                      </div>
                                  </div>
                                  <span className="text-[10px] text-gray-500">{point.label}</span>
                              </div>
                          ))}
                      </div>
                  </div>

                  <div className="space-y-4">
                      <h3 className="text-white font-semibold">Performance Insights</h3>
                      <div className="grid grid-cols-3 gap-4">
                          <div className="bg-[#0d1117] p-3 rounded border border-[#30363d] text-center">
                               <div className="text-2xl font-bold text-white mb-1">{selectedStudent.badges}</div>
                               <div className="text-xs text-gray-400">Badges Earned</div>
                          </div>
                          <div className="bg-[#0d1117] p-3 rounded border border-[#30363d] text-center">
                               <div className="text-2xl font-bold text-white mb-1">Top 5%</div>
                               <div className="text-xs text-gray-400">Class Rank</div>
                          </div>
                          <div className="bg-[#0d1117] p-3 rounded border border-[#30363d] text-center">
                               <div className="text-2xl font-bold text-green-400 mb-1">Consistent</div>
                               <div className="text-xs text-gray-400">Study Streak</div>
                          </div>
                      </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6">
                      <Button variant="outline" className="border-[#30363d] text-gray-300 hover:text-white" onClick={() => setIsModalOpen(false)}>Close</Button>
                      <Button className="bg-[#2EC866] text-black hover:bg-[#26a356]">View Full Profile</Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
