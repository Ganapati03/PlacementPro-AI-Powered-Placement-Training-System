import { ArrowLeft, Sparkles, Code, Brain, FileQuestion } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { useState } from 'react';

interface AIQuestionGeneratorProps {
  onBack: () => void;
}

export function AIQuestionGenerator({ onBack }: AIQuestionGeneratorProps) {
  const [questionType, setQuestionType] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [generated, setGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setGenerated(true);
      setIsGenerating(false);
    }, 2000);
  };

  const generatedQuestion = {
    title: 'Longest Increasing Subsequence',
    description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
    examples: [
      {
        input: '[10,9,2,5,3,7,101,18]',
        output: '4',
        explanation: 'The longest increasing subsequence is [2,3,7,101], therefore the length is 4.',
      },
    ],
    constraints: [
      '1 <= nums.length <= 2500',
      '-10^4 <= nums[i] <= 10^4',
    ],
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
              <Sparkles className="size-6 text-[#2EC866]" />
              <h1 className="text-white">AI Question Generator</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generator Form */}
          <Card className="lg:col-span-1 bg-[#161b22] border-[#30363d] p-6">
            <h2 className="text-white mb-4">Question Parameters</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="question-type" className="text-gray-300">Question Type</Label>
                <Select value={questionType} onValueChange={setQuestionType}>
                  <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="dsa">DSA / Coding</SelectItem>
                    <SelectItem value="aptitude">Aptitude</SelectItem>
                    <SelectItem value="reasoning">Logical Reasoning</SelectItem>
                    <SelectItem value="technical">Technical MCQ</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty" className="text-gray-300">Difficulty Level</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="topic" className="text-gray-300">Topic (Optional)</Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Select topic" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="array">Arrays</SelectItem>
                    <SelectItem value="string">Strings</SelectItem>
                    <SelectItem value="tree">Trees</SelectItem>
                    <SelectItem value="graph">Graphs</SelectItem>
                    <SelectItem value="dp">Dynamic Programming</SelectItem>
                    <SelectItem value="greedy">Greedy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!questionType || !difficulty || isGenerating}
                className="w-full bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="size-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 mr-2" />
                    Generate Question
                  </>
                )}
              </Button>
            </div>

            <div className="mt-6 pt-6 border-t border-[#30363d]">
              <h3 className="text-white text-sm mb-3">Quick Stats</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Generated Today</span>
                  <span className="text-white">12</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Total Generated</span>
                  <span className="text-white">248</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Used in Exams</span>
                  <span className="text-white">156</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Generated Question Preview */}
          <Card className="lg:col-span-2 bg-[#161b22] border-[#30363d] p-6">
            {!generated ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                <div className="size-20 rounded-full bg-[#2EC866]/10 flex items-center justify-center mb-4">
                  <FileQuestion className="size-10 text-[#2EC866]" />
                </div>
                <h3 className="text-white mb-2">No Question Generated Yet</h3>
                <p className="text-gray-400 max-w-md">
                  Select question parameters and click generate to create AI-powered questions for your exams.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-white mb-2">{generatedQuestion.title}</h2>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="border-orange-500 text-orange-500">
                        {difficulty}
                      </Badge>
                      <Badge variant="outline" className="border-[#2EC866] text-[#2EC866]">
                        {topic || 'General'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-white mb-2">Problem Description</h3>
                  <p className="text-gray-300">{generatedQuestion.description}</p>
                </div>

                <div>
                  <h3 className="text-white mb-3">Example</h3>
                  {generatedQuestion.examples.map((example, index) => (
                    <Card key={index} className="bg-[#0d1117] border-[#30363d] p-4 mb-3">
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-400">Input: </span>
                          <code className="text-[#2EC866]">{example.input}</code>
                        </div>
                        <div>
                          <span className="text-gray-400">Output: </span>
                          <code className="text-[#2EC866]">{example.output}</code>
                        </div>
                        <div>
                          <span className="text-gray-400">Explanation: </span>
                          <span className="text-gray-300">{example.explanation}</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                <div>
                  <h3 className="text-white mb-2">Constraints</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {generatedQuestion.constraints.map((constraint, index) => (
                      <li key={index}>{constraint}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black">
                    Add to Question Bank
                  </Button>
                  <Button
                    variant="outline"
                    className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
                  >
                    Edit Question
                  </Button>
                  <Button
                    onClick={handleGenerate}
                    variant="outline"
                    className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
                  >
                    <Sparkles className="size-4 mr-2" />
                    Regenerate
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
