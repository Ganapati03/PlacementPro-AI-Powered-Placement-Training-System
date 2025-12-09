import { ArrowLeft, Users, Code, MessageSquare, BookOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface InterviewPrepProps {
  onBack: () => void;
}

const hrQuestions = [
  { id: 1, question: 'Tell me about yourself', category: 'Introduction' },
  { id: 2, question: 'What are your strengths and weaknesses?', category: 'Self-awareness' },
  { id: 3, question: 'Why do you want to work here?', category: 'Company fit' },
  { id: 4, question: 'Where do you see yourself in 5 years?', category: 'Career goals' },
  { id: 5, question: 'Describe a challenging situation and how you handled it', category: 'Behavioral' },
];

const technicalTopics = [
  { topic: 'DBMS', questions: 45, difficulty: 'Medium' },
  { topic: 'OOP Concepts', questions: 38, difficulty: 'Easy' },
  { topic: 'Operating Systems', questions: 42, difficulty: 'Medium' },
  { topic: 'Computer Networks', questions: 35, difficulty: 'Hard' },
  { topic: 'System Design', questions: 28, difficulty: 'Hard' },
];

export function InterviewPrep({ onBack }: InterviewPrepProps) {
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
              <Users className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Interview Preparation</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="hr" className="space-y-6">
          <TabsList className="bg-[#161b22] border border-[#30363d]">
            <TabsTrigger value="hr" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <MessageSquare className="size-4 mr-2" />
              HR Questions
            </TabsTrigger>
            <TabsTrigger value="technical" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              <Code className="size-4 mr-2" />
              Technical MCQs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hr" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Common HR Interview Questions</h2>
              <p className="text-gray-400 mb-6">Prepare answers for these frequently asked questions</p>
              <div className="space-y-3">
                {hrQuestions.map((item) => (
                  <Card
                    key={item.id}
                    className="bg-[#0d1117] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-white mb-2">{item.question}</h3>
                        <Badge variant="outline" className="border-[#30363d] text-gray-400">
                          {item.category}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="sm" className="text-[#2EC866] hover:text-[#26a356]">
                        View Answer
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Interview Tips</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
                  <h3 className="text-white mb-2">Body Language</h3>
                  <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
                    <li>Maintain eye contact</li>
                    <li>Sit upright</li>
                    <li>Smile naturally</li>
                    <li>Use hand gestures appropriately</li>
                  </ul>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
                  <h3 className="text-white mb-2">Communication</h3>
                  <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
                    <li>Speak clearly and confidently</li>
                    <li>Use STAR method for behavioral questions</li>
                    <li>Ask relevant questions</li>
                    <li>Be honest and authentic</li>
                  </ul>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
                  <h3 className="text-white mb-2">Preparation</h3>
                  <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
                    <li>Research the company</li>
                    <li>Know your resume</li>
                    <li>Prepare questions to ask</li>
                    <li>Practice common questions</li>
                  </ul>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded p-4">
                  <h3 className="text-white mb-2">Follow-up</h3>
                  <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
                    <li>Send thank you email</li>
                    <li>Reiterate interest</li>
                    <li>Address concerns raised</li>
                    <li>Stay professional</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="technical" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Technical Topics</h2>
              <p className="text-gray-400 mb-6">Master these technical subjects for placement interviews</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {technicalTopics.map((item, index) => (
                  <Card
                    key={index}
                    className="bg-[#0d1117] border-[#30363d] p-4 hover:border-[#2EC866] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="p-2 rounded bg-[#2EC866]/10">
                        <BookOpen className="size-5 text-[#2EC866]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-white mb-1">{item.topic}</h3>
                        <p className="text-gray-400 text-sm">{item.questions} questions</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={`${
                          item.difficulty === 'Easy'
                            ? 'border-[#2EC866] text-[#2EC866]'
                            : item.difficulty === 'Medium'
                            ? 'border-orange-500 text-orange-500'
                            : 'border-red-500 text-red-500'
                        }`}
                      >
                        {item.difficulty}
                      </Badge>
                      <Button variant="ghost" size="sm" className="text-[#2EC866] hover:text-[#26a356]">
                        Start Practice
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Sample Technical Questions</h2>
              <div className="space-y-3">
                {[
                  { question: 'What is normalization in DBMS?', subject: 'DBMS' },
                  { question: 'Explain the four pillars of OOP', subject: 'OOP' },
                  { question: 'Difference between process and thread', subject: 'OS' },
                  { question: 'What is the OSI model?', subject: 'Networks' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between bg-[#0d1117] border border-[#30363d] rounded p-4">
                    <div>
                      <p className="text-white mb-1">{item.question}</p>
                      <Badge variant="outline" className="border-[#30363d] text-gray-400 text-xs">
                        {item.subject}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white">
                      View Answer
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
