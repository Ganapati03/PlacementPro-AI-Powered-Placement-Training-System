import { ArrowLeft, TrendingUp, Target, Award, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface PerformanceAnalyticsProps {
  onBack: () => void;
}

export function PerformanceAnalytics({ onBack }: PerformanceAnalyticsProps) {
  const weeklyData = [
    { week: 'Week 1', score: 65 },
    { week: 'Week 2', score: 70 },
    { week: 'Week 3', score: 75 },
    { week: 'Week 4', score: 82 },
    { week: 'Week 5', score: 87 },
  ];

  const monthlyProgress = [
    { month: 'Aug', tests: 8, avg: 72 },
    { month: 'Sep', tests: 12, avg: 78 },
    { month: 'Oct', tests: 15, avg: 83 },
    { month: 'Nov', tests: 18, avg: 87 },
    { month: 'Dec', tests: 6, avg: 89 },
  ];

  const skillBreakdown = [
    { skill: 'Data Structures', level: 85, color: 'bg-[#2EC866]' },
    { skill: 'Algorithms', level: 78, color: 'bg-blue-500' },
    { skill: 'Problem Solving', level: 90, color: 'bg-purple-500' },
    { skill: 'Time Management', level: 72, color: 'bg-orange-500' },
    { skill: 'Code Optimization', level: 68, color: 'bg-yellow-500' },
  ];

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
                  <p className="text-[#2EC866] font-bold">85/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Aptitude</p>
                  <p className="text-blue-500 font-bold">78/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Resume</p>
                  <p className="text-purple-500 font-bold">92/100</p>
                </div>
                <div className="bg-[#0d1117]/50 p-3 rounded border border-[#30363d]">
                  <p className="text-gray-400 text-xs">Communication</p>
                  <p className="text-orange-500 font-bold">88/100</p>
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
                    strokeDasharray="86, 100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-white">86</span>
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
                <p className="text-white mt-1">59</p>
              </div>
              <Target className="size-8 text-[#2EC866]" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Average Score</p>
                <p className="text-white mt-1">84.5%</p>
              </div>
              <TrendingUp className="size-8 text-[#2EC866]" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Best Rank</p>
                <p className="text-white mt-1">#3</p>
              </div>
              <Award className="size-8 text-yellow-500" />
            </div>
          </Card>
          <Card className="bg-[#161b22] border-[#30363d] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Study Streak</p>
                <p className="text-white mt-1">15 days</p>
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
              <div className="flex items-end justify-between gap-2 h-64">
                {weeklyData.map((week) => (
                  <div key={week.week} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-[#2EC866] text-sm">{week.score}%</span>
                    <div className="flex-1 w-full flex items-end">
                      <div
                        className="w-full bg-gradient-to-t from-[#2EC866] to-[#2EC866]/50 rounded-t"
                        style={{ height: `${week.score}%` }}
                      />
                    </div>
                    <p className="text-gray-400 text-xs">{week.week}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-3">
                <span className="text-gray-300 text-sm">Overall improvement</span>
                <Badge className="bg-[#2EC866] text-black">+22% since start</Badge>
              </div>
            </Card>

            {/* Monthly Activity */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Monthly Activity & Average Score</h2>
              <div className="space-y-4">
                {monthlyProgress.map((month) => (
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
                ))}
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
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">You</span>
                    <span className="text-[#2EC866]">87%</span>
                  </div>
                  <div className="h-8 bg-[#0d1117] rounded-full overflow-hidden">
                    <div className="h-full bg-[#2EC866] rounded-full" style={{ width: '87%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">Department Average</span>
                    <span className="text-blue-500">74%</span>
                  </div>
                  <div className="h-8 bg-[#0d1117] rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '74%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">College Average</span>
                    <span className="text-gray-500">68%</span>
                  </div>
                  <div className="h-8 bg-[#0d1117] rounded-full overflow-hidden">
                    <div className="h-full bg-gray-500 rounded-full" style={{ width: '68%' }} />
                  </div>
                </div>

                <div className="bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-4 mt-4">
                  <p className="text-[#2EC866]">
                    🎉 You are performing 13% better than the department average!
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
