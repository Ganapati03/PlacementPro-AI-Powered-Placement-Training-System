import { ArrowLeft, Trophy, TrendingUp, TrendingDown, Download, Share2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

interface ResultsPageProps {
  onBack: () => void;
}

export function ResultsPage({ onBack }: ResultsPageProps) {
  const result = {
    score: 87,
    totalMarks: 100,
    rank: 12,
    departmentRank: 3,
    accuracy: 87,
    timeTaken: '52 minutes',
    correctAnswers: 35,
    totalQuestions: 40,
  };

  const topicWisePerformance = [
    { topic: 'Arrays', score: 95, total: 100, status: 'strong' },
    { topic: 'Dynamic Programming', score: 65, total: 100, status: 'weak' },
    { topic: 'Trees', score: 85, total: 100, status: 'strong' },
    { topic: 'Graphs', score: 70, total: 100, status: 'average' },
    { topic: 'Aptitude', score: 92, total: 100, status: 'strong' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'strong':
        return 'text-[#2EC866]';
      case 'weak':
        return 'text-red-500';
      default:
        return 'text-orange-500';
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <h1 className="text-white">Test Results</h1>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                <Share2 className="size-4 mr-2" />
                Share
              </Button>
              <Button className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                <Download className="size-4 mr-2" />
                Download Certificate
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Overall Score */}
        <Card className="bg-[#161b22] border-[#30363d] p-8 mb-6">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center size-32 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] mb-4">
              <div className="text-center">
                <div className="text-[#2EC866]">{result.score}</div>
                <div className="text-gray-400 text-sm">/ {result.totalMarks}</div>
              </div>
            </div>
            <h2 className="text-white mb-2">Excellent Performance!</h2>
            <p className="text-gray-400">You scored better than 76% of test takers</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
              <Trophy className="size-6 text-yellow-500 mx-auto mb-2" />
              <div className="text-white mb-1">#{result.rank}</div>
              <div className="text-gray-400 text-sm">Overall Rank</div>
            </div>
            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
              <Trophy className="size-6 text-[#2EC866] mx-auto mb-2" />
              <div className="text-white mb-1">#{result.departmentRank}</div>
              <div className="text-gray-400 text-sm">Dept. Rank</div>
            </div>
            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
              <TrendingUp className="size-6 text-[#2EC866] mx-auto mb-2" />
              <div className="text-white mb-1">{result.accuracy}%</div>
              <div className="text-gray-400 text-sm">Accuracy</div>
            </div>
            <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
              <div className="text-white mb-1">{result.correctAnswers}/{result.totalQuestions}</div>
              <div className="text-gray-400 text-sm">Correct Answers</div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Topic-wise Performance */}
          <Card className="bg-[#161b22] border-[#30363d] p-6">
            <h2 className="text-white mb-4">Topic-wise Performance</h2>
            <div className="space-y-4">
              {topicWisePerformance.map((topic) => (
                <div key={topic.topic}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-300">{topic.topic}</span>
                      {topic.status === 'strong' && <TrendingUp className="size-4 text-[#2EC866]" />}
                      {topic.status === 'weak' && <TrendingDown className="size-4 text-red-500" />}
                    </div>
                    <span className={getStatusColor(topic.status)}>
                      {topic.score}/{topic.total}
                    </span>
                  </div>
                  <Progress value={topic.score} className="h-2" />
                </div>
              ))}
            </div>
          </Card>

          {/* Strengths & Weaknesses */}
          <Card className="bg-[#161b22] border-[#30363d] p-6">
            <h2 className="text-white mb-4">Analysis</h2>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="size-5 text-[#2EC866]" />
                  <h3 className="text-white">Strengths</h3>
                </div>
                <div className="space-y-2">
                  {topicWisePerformance
                    .filter(t => t.status === 'strong')
                    .map(topic => (
                      <div key={topic.topic} className="bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-3">
                        <p className="text-[#2EC866]">{topic.topic}</p>
                        <p className="text-gray-400 text-sm">Keep up the great work!</p>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingDown className="size-5 text-red-500" />
                  <h3 className="text-white">Areas to Improve</h3>
                </div>
                <div className="space-y-2">
                  {topicWisePerformance
                    .filter(t => t.status === 'weak')
                    .map(topic => (
                      <div key={topic.topic} className="bg-red-500/10 border border-red-500/30 rounded p-3">
                        <p className="text-red-500">{topic.topic}</p>
                        <p className="text-gray-400 text-sm">Focus on this topic for better results</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Recommendations */}
        <Card className="bg-[#161b22] border-[#30363d] p-6 mt-6">
          <h2 className="text-white mb-4">AI Recommendations</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
              <h3 className="text-white mb-2">Practice More</h3>
              <p className="text-gray-400 text-sm mb-3">Solve 20 Dynamic Programming problems</p>
              <Button variant="outline" size="sm" className="w-full border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                Start Practice
              </Button>
            </div>
            <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
              <h3 className="text-white mb-2">Study Material</h3>
              <p className="text-gray-400 text-sm mb-3">Review DP concepts and patterns</p>
              <Button variant="outline" size="sm" className="w-full border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                View Resources
              </Button>
            </div>
            <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
              <h3 className="text-white mb-2">Take Mock Test</h3>
              <p className="text-gray-400 text-sm mb-3">Test your improvement with a new mock</p>
              <Button variant="outline" size="sm" className="w-full border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                Start Test
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
