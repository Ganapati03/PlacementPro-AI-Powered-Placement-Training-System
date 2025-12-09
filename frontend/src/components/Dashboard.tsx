import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Code, Brain, Target, Trophy, TrendingUp, AlertCircle, BookOpen, Calendar, Bell } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DashboardProps {
  isAdmin: boolean;
}

const weeklyData = [
  { day: "Mon", score: 65 },
  { day: "Tue", score: 72 },
  { day: "Wed", score: 68 },
  { day: "Thu", score: 80 },
  { day: "Fri", score: 85 },
  { day: "Sat", score: 78 },
  { day: "Sun", score: 90 },
];

const topicData = [
  { topic: "Arrays", score: 85 },
  { topic: "DP", score: 60 },
  { topic: "Trees", score: 75 },
  { topic: "Graphs", score: 55 },
];

export function Dashboard({ isAdmin }: DashboardProps) {
  if (isAdmin) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage exams, questions, and student performance</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardDescription>Total Students</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-foreground">1,234</div>
                <Code className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardDescription>Active Exams</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-foreground">12</div>
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardDescription>Questions Created</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-foreground">856</div>
                <Brain className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardDescription>Avg Performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl text-foreground">78%</div>
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-foreground">New exam created: DSA Mock Test 5</p>
                    <p className="text-muted-foreground text-sm">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-foreground">45 students completed Aptitude Test 3</p>
                    <p className="text-muted-foreground text-sm">5 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-foreground">AI generated 20 new coding questions</p>
                    <p className="text-muted-foreground text-sm">1 day ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground">CSE</span>
                    <span className="text-primary">82%</span>
                  </div>
                  <Progress value={82} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground">ECE</span>
                    <span className="text-primary">76%</span>
                  </div>
                  <Progress value={76} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground">EEE</span>
                    <span className="text-primary">71%</span>
                  </div>
                  <Progress value={71} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground">MECH</span>
                    <span className="text-primary">68%</span>
                  </div>
                  <Progress value={68} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-foreground mb-2">Welcome back, Student!</h1>
        <p className="text-muted-foreground">Here&apos;s your learning progress today</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Tests Completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl text-foreground">24</div>
              <Code className="w-8 h-8 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mt-2">+3 this week</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Performance Score</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl text-foreground">78%</div>
              <Target className="w-8 h-8 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mt-2">+5% from last week</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Current Rank</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl text-foreground">#12</div>
              <Trophy className="w-8 h-8 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mt-2">in CSE Dept</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardDescription>Daily Streak</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl text-foreground">7</div>
              <Calendar className="w-8 h-8 text-primary" />
            </div>
            <p className="text-muted-foreground text-sm mt-2">Keep it up!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Weekly Performance */}
        <Card className="border-border lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Performance</CardTitle>
            <CardDescription>Your score trend over the past week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                <XAxis dataKey="day" stroke="#8b949e" />
                <YAxis stroke="#8b949e" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161b22",
                    border: "1px solid #30363d",
                    borderRadius: "8px",
                  }}
                />
                <Line type="monotone" dataKey="score" stroke="#2EC866" strokeWidth={2} dot={{ fill: "#2EC866" }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Upcoming Exams */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Upcoming Exams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-accent">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-foreground">DSA Mock Test</span>
                  <Badge variant="secondary">Tomorrow</Badge>
                </div>
                <p className="text-muted-foreground text-sm">60 mins • 30 questions</p>
              </div>
              <div className="p-3 rounded-lg bg-accent">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-foreground">Aptitude Test</span>
                  <Badge variant="secondary">2 days</Badge>
                </div>
                <p className="text-muted-foreground text-sm">45 mins • 40 questions</p>
              </div>
              <div className="p-3 rounded-lg bg-accent">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-foreground">Full Mock</span>
                  <Badge variant="secondary">5 days</Badge>
                </div>
                <p className="text-muted-foreground text-sm">120 mins • 75 questions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weak Topics */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Weak Topics</CardTitle>
            <CardDescription>Focus areas for improvement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topicData.map((topic) => (
                <div key={topic.topic}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-foreground">{topic.topic}</span>
                    <span className={topic.score < 70 ? "text-destructive" : "text-primary"}>
                      {topic.score}%
                    </span>
                  </div>
                  <Progress value={topic.score} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Mentor Suggestions */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>AI Mentor Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <Brain className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">Practice Dynamic Programming problems</p>
                  <Button variant="link" className="h-auto p-0 text-primary text-sm">
                    Start Practice
                  </Button>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <BookOpen className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">Review Graph Algorithms concepts</p>
                  <Button variant="link" className="h-auto p-0 text-primary text-sm">
                    View Materials
                  </Button>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <Target className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">Take a mock test to improve ranking</p>
                  <Button variant="link" className="h-auto p-0 text-primary text-sm">
                    Start Test
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <Bell className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">New mock test available</p>
                  <p className="text-muted-foreground text-xs">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">Daily quiz reminder</p>
                  <p className="text-muted-foreground text-xs">5 hours ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-accent">
                <Trophy className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-foreground text-sm">You moved up 3 ranks!</p>
                  <p className="text-muted-foreground text-xs">1 day ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
