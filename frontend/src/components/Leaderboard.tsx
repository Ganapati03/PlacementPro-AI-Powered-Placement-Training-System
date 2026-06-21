import { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Medal, Award } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import api from '../lib/api';

interface LeaderboardProps {
  onBack: () => void;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  branch?: string;
  section?: string;
  score: number;
  tests: number;
  avatar: string;
}

export function Leaderboard({ onBack }: LeaderboardProps) {
  const [overallLeaderboard, setOverallLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [departmentLeaderboard, setDepartmentLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get('/student/leaderboard');
        setOverallLeaderboard(data.overall);
        setDepartmentLeaderboard(data.department);
      } catch (error) {
        console.error("Failed to fetch leaderboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="size-5 text-yellow-500" />;
      case 2:
        return <Medal className="size-5 text-gray-400" />;
      case 3:
        return <Award className="size-5 text-orange-600" />;
      default:
        return null;
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-500/10 border-yellow-500 text-yellow-500';
      case 2:
        return 'bg-gray-400/10 border-gray-400 text-gray-400';
      case 3:
        return 'bg-orange-600/10 border-orange-600 text-orange-600';
      default:
        return 'bg-[#30363d] border-[#30363d] text-gray-400';
    }
  };

  if (loading) {
      return <div className="min-h-screen bg-[#0d1117] flex items-center justify-center text-white">Loading Leaderboard...</div>;
  }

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
              <Trophy className="size-6 text-[#2EC866]" />
              <div>
                <h1 className="text-white">College Leaderboard</h1>
                <p className="text-gray-400 text-xs">Rankings within your college</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Top 3 Podium */}
        {overallLeaderboard.length >= 3 && (
        <Card className="bg-[#161b22] border-[#30363d] p-8 mb-6">
          <h2 className="text-white text-center mb-8">Top Performers</h2>
          <div className="flex items-end justify-center gap-4 max-w-3xl mx-auto">
            {/* 2nd Place */}
            <div className="flex-1 text-center">
              <div className="bg-gradient-to-b from-gray-400/20 to-transparent border-2 border-gray-400 rounded-lg p-6 mb-3">
                <div className="size-16 rounded-full bg-gray-400 flex items-center justify-center text-white mx-auto mb-3">
                  {overallLeaderboard[1].avatar}
                </div>
                <Medal className="size-8 text-gray-400 mx-auto mb-2" />
                <h3 className="text-white mb-1">{overallLeaderboard[1].name}</h3>
                <p className="text-gray-400 text-sm mb-2">{overallLeaderboard[1].branch || 'N/A'}</p>
                <Badge className="bg-gray-400 text-black">{overallLeaderboard[1].score} pts</Badge>
              </div>
              <div className="h-24 bg-gradient-to-b from-gray-400/20 to-gray-400/5 rounded-t-lg flex items-center justify-center">
                <span className="text-gray-400">#2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex-1 text-center">
              <div className="bg-gradient-to-b from-yellow-500/20 to-transparent border-2 border-yellow-500 rounded-lg p-6 mb-3">
                <div className="size-20 rounded-full bg-yellow-500 flex items-center justify-center text-black mx-auto mb-3">
                  {overallLeaderboard[0].avatar}
                </div>
                <Trophy className="size-10 text-yellow-500 mx-auto mb-2" />
                <h3 className="text-white mb-1">{overallLeaderboard[0].name}</h3>
                <p className="text-gray-400 text-sm mb-2">{overallLeaderboard[0].branch || 'N/A'}</p>
                <Badge className="bg-yellow-500 text-black">{overallLeaderboard[0].score} pts</Badge>
              </div>
              <div className="h-32 bg-gradient-to-b from-yellow-500/20 to-yellow-500/5 rounded-t-lg flex items-center justify-center">
                <span className="text-yellow-500">#1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex-1 text-center">
              <div className="bg-gradient-to-b from-orange-600/20 to-transparent border-2 border-orange-600 rounded-lg p-6 mb-3">
                <div className="size-16 rounded-full bg-orange-600 flex items-center justify-center text-white mx-auto mb-3">
                  {overallLeaderboard[2].avatar}
                </div>
                <Award className="size-8 text-orange-600 mx-auto mb-2" />
                <h3 className="text-white mb-1">{overallLeaderboard[2].name}</h3>
                <p className="text-gray-400 text-sm mb-2">{overallLeaderboard[2].branch || 'N/A'}</p>
                <Badge className="bg-orange-600 text-white">{overallLeaderboard[2].score} pts</Badge>
              </div>
              <div className="h-20 bg-gradient-to-b from-orange-600/20 to-orange-600/5 rounded-t-lg flex items-center justify-center">
                <span className="text-orange-600">#3</span>
              </div>
            </div>
          </div>
        </Card>
        )}

        {overallLeaderboard.length < 3 && overallLeaderboard.length > 0 && (
             <div className="text-white text-center mb-6">Not enough data for podium display.</div>
        )}
        {overallLeaderboard.length === 0 && (
             <div className="text-white text-center mb-6">No leaderboard data available.</div>
        )}

        <Tabs defaultValue="overall" className="space-y-6">
          <TabsList className="bg-[#161b22] border border-[#30363d]">
            <TabsTrigger value="overall" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              College-wide Rankings
            </TabsTrigger>
            <TabsTrigger value="department" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              My Department
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overall">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#30363d]">
                      <th className="text-left text-gray-400 py-3 px-4">Rank</th>
                      <th className="text-left text-gray-400 py-3 px-4">Student</th>
                      <th className="text-left text-gray-400 py-3 px-4">Branch</th>
                      <th className="text-left text-gray-400 py-3 px-4">Tests</th>
                      <th className="text-left text-gray-400 py-3 px-4">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overallLeaderboard.map((student) => (
                      <tr key={student.rank} className="border-b border-[#30363d] hover:bg-[#0d1117] transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {getRankIcon(student.rank)}
                            <Badge variant="outline" className={getRankBadge(student.rank)}>
                              #{student.rank}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-[#2EC866] flex items-center justify-center text-black">
                              {student.avatar}
                            </div>
                            <span className="text-white">{student.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="outline" className="border-[#30363d] text-gray-300">
                            {student.branch || 'N/A'}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-gray-300">{student.tests}</td>
                        <td className="py-4 px-4">
                          <span className="text-[#2EC866]">{student.score}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="department">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="mb-4">
                <h2 className="text-white mb-2">Department</h2>
                <p className="text-gray-400 text-sm">Top performers</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#30363d]">
                      <th className="text-left text-gray-400 py-3 px-4">Rank</th>
                      <th className="text-left text-gray-400 py-3 px-4">Student</th>
                      <th className="text-left text-gray-400 py-3 px-4">Section</th>
                      <th className="text-left text-gray-400 py-3 px-4">Tests</th>
                      <th className="text-left text-gray-400 py-3 px-4">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentLeaderboard.map((student) => {
                      if (!student.section) student.section = 'A'; // Default section if missing
                      return (
                      <tr key={student.rank} className="border-b border-[#30363d] hover:bg-[#0d1117] transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {getRankIcon(student.rank)}
                            <Badge variant="outline" className={getRankBadge(student.rank)}>
                              #{student.rank}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-full bg-[#2EC866] flex items-center justify-center text-black">
                              {student.avatar}
                            </div>
                            <span className="text-white">{student.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="outline" className="border-[#30363d] text-gray-300">
                            Section {student.section}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-gray-300">{student.tests}</td>
                        <td className="py-4 px-4">
                          <span className="text-[#2EC866]">{student.score}</span>
                        </td>
                      </tr>
                    )})}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
