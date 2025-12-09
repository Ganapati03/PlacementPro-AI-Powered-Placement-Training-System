import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { Code, Database, GitBranch, Network, Layers, Hash, Lock, Cpu } from "lucide-react";

const topics = [
  { id: 1, name: "Arrays & Hashing", icon: Hash, total: 45, completed: 32, difficulty: "Easy to Medium", color: "#2EC866" },
  { id: 2, name: "Two Pointers", icon: Code, total: 28, completed: 18, difficulty: "Easy to Medium", color: "#58a6ff" },
  { id: 3, name: "Stack", icon: Layers, total: 35, completed: 22, difficulty: "Medium", color: "#f778ba" },
  { id: 4, name: "Binary Search", icon: Database, total: 30, completed: 15, difficulty: "Medium", color: "#ffa657" },
  { id: 5, name: "Linked List", icon: Network, total: 25, completed: 12, difficulty: "Easy to Hard", color: "#d2a8ff" },
  { id: 6, name: "Trees", icon: GitBranch, total: 42, completed: 25, difficulty: "Medium to Hard", color: "#2EC866" },
  { id: 7, name: "Graphs", icon: Network, total: 38, completed: 10, difficulty: "Medium to Hard", color: "#58a6ff" },
  { id: 8, name: "Dynamic Programming", icon: Cpu, total: 50, completed: 8, difficulty: "Hard", color: "#f778ba" },
  { id: 9, name: "Backtracking", icon: Lock, total: 22, completed: 5, difficulty: "Hard", color: "#ffa657" },
];

export function TopicPractice() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-foreground mb-2">Topic-Wise Practice</h1>
        <p className="text-muted-foreground">Master DSA concepts topic by topic</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-muted-foreground mb-2">Topics Completed</div>
            <div className="flex items-baseline gap-2">
              <span className="text-foreground text-3xl">3</span>
              <span className="text-muted-foreground">/ 9</span>
            </div>
            <Progress value={33} className="mt-3 h-2" />
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-muted-foreground mb-2">Problems Solved</div>
            <div className="flex items-baseline gap-2">
              <span className="text-foreground text-3xl">147</span>
              <span className="text-muted-foreground">/ 315</span>
            </div>
            <Progress value={47} className="mt-3 h-2" />
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="text-muted-foreground mb-2">Average Accuracy</div>
            <div className="text-foreground text-3xl">74%</div>
            <p className="text-primary text-sm mt-1">+5% this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topics.map((topic) => {
          const Icon = topic.icon;
          const progress = (topic.completed / topic.total) * 100;
          const isCompleted = topic.completed === topic.total;

          return (
            <Card
              key={topic.id}
              className={`border-border hover:border-primary cursor-pointer transition-all ${
                isCompleted ? "bg-primary/5" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${topic.color}20` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: topic.color }} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{topic.name}</CardTitle>
                      <p className="text-muted-foreground text-sm mt-1">{topic.difficulty}</p>
                    </div>
                  </div>
                  {isCompleted && (
                    <Badge className="bg-primary text-primary-foreground">
                      ✓ Done
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="text-foreground">
                      {topic.completed} / {topic.total}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
                <Button className="w-full" variant={isCompleted ? "outline" : "default"}>
                  {isCompleted ? "Review" : "Continue"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recommendations */}
      <Card className="border-border mt-8">
        <CardHeader>
          <CardTitle>Recommended Next Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-accent">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <div className="flex-1">
                <p className="text-foreground">Complete Stack topic to unlock Monotonic Stack</p>
                <p className="text-muted-foreground text-sm">13 problems remaining</p>
              </div>
              <Button size="sm">Start</Button>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-lg bg-accent">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <div className="flex-1">
                <p className="text-foreground">Practice more Binary Search problems</p>
                <p className="text-muted-foreground text-sm">Accuracy: 62% (below target)</p>
              </div>
              <Button size="sm">Practice</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
