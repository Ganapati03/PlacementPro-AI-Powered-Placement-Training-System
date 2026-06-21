import { ArrowLeft, TrendingUp, Target, Award, Calendar } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Legend
} from 'recharts';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useState, useEffect } from 'react';
import api from '../lib/api';

interface PerformanceAnalyticsProps {
  onBack: () => void;
}

export function PerformanceAnalytics({ onBack }: PerformanceAnalyticsProps) {
  const [weeklyData, setWeeklyData] = useState<{week: string, score: number}[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyProgress, setMonthlyProgress] = useState<any[]>([]);
  const [skillBreakdown, setSkillBreakdown] = useState<any[]>([]);
  const [prsData, setPrsData] = useState<any>({ score: 0, stats: { dsa: 0, aptitude: 0, resume: 0, communication: 0 } });
  const [metrics, setMetrics] = useState<any>({ testsTaken: 0, avgScore: 0, bestRank: 'NA', streak: '0 days' });

  useEffect(() => {
    const fetchPerformance = async () => {
        try {
            const { data } = await api.get('/student/performance');
            if (data.weeklyTrend) setWeeklyData(data.weeklyTrend);
            if (data.monthlyProgress) setMonthlyProgress(data.monthlyProgress);
            if (data.skillBreakdown) setSkillBreakdown(data.skillBreakdown);
            
            setPrsData({
                score: data.prs || 0,
                stats: data.detailedStats || { dsa: 0, aptitude: 0, resume: 0, communication: 0 }
            });
            
            if (data.keyMetrics) setMetrics(data.keyMetrics);

        } catch (error) {
            console.error("Failed to fetch performance data", error);
        } finally {
            setLoading(false);
        }
    };
    fetchPerformance();
  }, []);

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
              <TrendingUp className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Performance Analytics</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Placement Readiness Score (PRS) */}
        <Card className="bg-gradient-to-r from-[#161b22] to-[#0d1117] border-[#30363d] p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Target className="size-64 text-[#2EC866]" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Badge className="bg-[#2EC866] text-black hover:bg-[#26a356]">New</Badge>
                <h2 className="text-white text-2xl font-bold">Placement Readiness Score (PRS)</h2>
              </div>
              <p className="text-gray-400 mb-6 max-w-xl">
                Your 360° evaluation based on DSA, Aptitude, Resume strength, and Mock Interviews. 
                Colleges use this score to track your placement journey.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">DSA</p>
                  <p className="text-[#2EC866] font-bold">{prsData.stats.dsa}/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Aptitude</p>
                  <p className="text-blue-500 font-bold">{prsData.stats.aptitude}/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Resume</p>
                  <p className="text-purple-500 font-bold">{prsData.stats.resume}/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Communication</p>
                  <p className="text-orange-500 font-bold">{prsData.stats.communication}/100</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="relative size-40">
                <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[#30363d]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className="text-[#2EC866]"
                    strokeDasharray={`${prsData.score}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-white">{prsData.score}</span>
                  <span className="text-xs text-gray-400">OUT OF 100</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Tests Taken</p>
                <p className="text-white mt-1">{metrics.testsTaken}</p>
              </div>
              <Target className="size-8 text-[#2EC866]" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Average Score</p>
                <p className="text-white mt-1">{metrics.avgScore}%</p>
              </div>
              <TrendingUp className="size-8 text-[#2EC866]" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Best Rank</p>
                <p className="text-white mt-1">{metrics.bestRank}</p>
              </div>
              <Award className="size-8 text-yellow-500" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Study Streak</p>
                <p className="text-white mt-1">{metrics.streak}</p>
              </div>
              <Calendar className="size-8 text-orange-500" />
            </div>
          </Card>
        </div>

        <Tabs defaultValue="progress" className="space-y-6">
          <TabsList className="bg-[#161b22] border border-[#30363d]">
            <TabsTrigger value="progress" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Progress
            </TabsTrigger>
            <TabsTrigger value="strengths" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Strengths & Weaknesses
            </TabsTrigger>
            <TabsTrigger value="comparison" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Peer Comparison
            </TabsTrigger>
          </TabsList>

          <TabsContent value="progress" className="space-y-6">
            {/* Weekly Improvement */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Weekly Improvement Trend</h2>
              <div className="h-64 w-full">
                {weeklyData.length > 0 ? (
                   <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2EC866" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#2EC866" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="week" stroke="#8b949e" />
                        <YAxis stroke="#8b949e" />
                        <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', color: '#fff' }}
                            itemStyle={{ color: '#2EC866' }}
                        />
                        <Area type="monotone" dataKey="score" stroke="#2EC866" fillOpacity={1} fill="url(#colorScore)" />
                      </AreaChart>
                   </ResponsiveContainer>
                ) : (
                   <div className="flex items-center justify-center w-full h-full text-gray-400">
                      {loading ? 'Loading...' : 'No performance data unavailable'}
                   </div>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-3">
                <span className="text-gray-300 text-sm">Overall improvement</span>
                <Badge className="bg-[#2EC866] text-black">
                    {weeklyData.length > 0 ? `+${(weeklyData[weeklyData.length - 1].score - weeklyData[0].score).toFixed(0)}%` : '0%'}
                </Badge>
              </div>
            </Card>

            {/* Monthly Activity */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Monthly Activity & Average Score</h2>
              <div className="space-y-4">
                {monthlyProgress.length > 0 ? monthlyProgress.map((month) => (
                  <div key={month.month}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-white w-12">{month.month}</span>
                        <Badge variant="outline" className="border-[#30363d] text-gray-400">
                          {month.tests} tests
                        </Badge>
                      </div>
                      <span className="text-[#2EC866]">{month.avg}%</span>
                    </div>
                    <div className="h-2 bg-[#0d1117] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2EC866] rounded-full transition-all"
                        style={{ width: `${month.avg}%` }}
                      />
                    </div>
                  </div>
                )) : (
                    <div className="text-gray-400 text-center py-4">No monthly activity yet.</div>
                )}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="strengths" className="space-y-6">
            {/* Skill Breakdown */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Skill Level Breakdown</h2>
              <div className="space-y-4">
                {skillBreakdown.map((skill) => (
                  <div key={skill.skill}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-300">{skill.skill}</span>
                      <span className="text-white">{skill.level}%</span>
                    </div>
                    <div className="h-3 bg-[#0d1117] rounded-full overflow-hidden">
                      <div
                        className={`h-full ${skill.color} rounded-full transition-all`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
            </Card>

            {/* Strengths & Weaknesses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <h2 className="text-white mb-4">Top Strengths</h2>
                <div className="space-y-3">
                  {['Problem Solving', 'Data Structures', 'Arrays & Strings'].map((strength, index) => (
                    <div key={index} className="bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="size-4 text-[#2EC866]" />
                        <span className="text-[#2EC866]">{strength}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <h2 className="text-white mb-4">Areas to Improve</h2>
                <div className="space-y-3">
                  {['Code Optimization', 'Time Management', 'Graph Algorithms'].map((weakness, index) => (
                    <div key={index} className="bg-red-500/10 border border-red-500/30 rounded p-3">
                      <div className="flex items-center gap-2">
                        <Target className="size-4 text-red-500" />
                        <span className="text-red-500">{weakness}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Department Comparison</h2>
              <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        layout="vertical"
                        data={[
                            { name: 'College Avg', score: 68, fill: '#6b7280' },
                            { name: 'Dept Avg', score: 74, fill: '#3b82f6' },
                            { name: 'You', score: 87, fill: '#2EC866' },
                        ]}
                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#30363d" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} stroke="#8b949e" />
                        <YAxis dataKey="name" type="category" stroke="#8b949e" />
                        <Tooltip 
                            cursor={{fill: 'transparent'}}
                            contentStyle={{ backgroundColor: '#161b22', borderColor: '#30363d', color: '#fff' }}
                        />
                         <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={30}>
                            {/* Individual cell fills handled by data payload if mapped, but here hardcoded in data is easier if we used Cell. 
                                Actually, simple data mapping:
                            */}
                         </Bar>
                    </BarChart>
                  </ResponsiveContainer>
              </div>

                <div className="bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-4 mt-4">
                  <p className="text-[#2EC866]">
                    🎉 You are performing 13% better than the department average!
                  </p>
                </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
