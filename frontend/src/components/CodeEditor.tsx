import { ArrowLeft, Play, Send, Bookmark, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useState } from 'react';

interface CodeEditorProps {
  problem: any;
  onBack: () => void;
}

export function CodeEditor({ problem, onBack }: CodeEditorProps) {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(`def twoSum(nums, target):
    # Write your code here
    pass`);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const testCases = [
    { input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', passed: null },
    { input: 'nums = [3,2,4], target = 6', output: '[1,2]', passed: null },
    { input: 'nums = [3,3], target = 6', output: '[0,1]', passed: null },
  ];

  const handleRun = () => {
    setIsRunning(true);
    setTimeout(() => {
      setOutput('Test Case 1: Passed ✓\nTest Case 2: Passed ✓\nTest Case 3: Passed ✓\n\nAll test cases passed!');
      setIsRunning(false);
    }, 1500);
  };

  const handleSubmit = () => {
    setIsRunning(true);
    setTimeout(() => {
      setOutput('Submission Result:\n✓ All test cases passed\n✓ Runtime: 52ms (beats 87.3%)\n✓ Memory: 14.8MB (beats 91.2%)\n\nAccepted!');
      setIsRunning(false);
    }, 2000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return 'text-[#2EC866] border-[#2EC866]';
      case 'medium':
        return 'text-orange-500 border-orange-500';
      case 'hard':
        return 'text-red-500 border-red-500';
      default:
        return 'text-gray-400 border-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] px-4 py-3">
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
            <div>
              <h1 className="text-white">{problem?.title || 'Problem Title'}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={getDifficultyColor(problem?.difficulty)}>
                  {problem?.difficulty}
                </Badge>
                <span className="text-gray-400 text-sm">Acceptance: {problem?.acceptance}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-gray-300 hover:text-white">
              <Bookmark className="size-5" />
            </Button>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-32 bg-[#0d1117] border-[#30363d] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#161b22] border-[#30363d]">
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
                <SelectItem value="csharp">C#</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Problem Description */}
        <div className="w-full lg:w-1/2 border-r border-[#30363d] overflow-y-auto">
          <div className="p-6">
            <Tabs defaultValue="description">
              <TabsList className="bg-[#161b22] border border-[#30363d]">
                <TabsTrigger value="description" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Description
                </TabsTrigger>
                <TabsTrigger value="editorial" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Editorial
                </TabsTrigger>
                <TabsTrigger value="solutions" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
                  Solutions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-4 space-y-4">
                <div>
                  <h2 className="text-white mb-2">Problem Statement</h2>
                  <div className="text-gray-300 whitespace-pre-wrap">
                    {problem?.problemStatement || 'No description available.'}
                  </div>
                </div>

                {problem?.inputFormat && (
                  <div>
                    <h3 className="text-white mb-2 font-semibold">Input Format:</h3>
                    <p className="text-gray-300 whitespace-pre-wrap">{problem.inputFormat}</p>
                  </div>
                )}

                {problem?.outputFormat && (
                  <div>
                    <h3 className="text-white mb-2 font-semibold">Output Format:</h3>
                    <p className="text-gray-300 whitespace-pre-wrap">{problem.outputFormat}</p>
                  </div>
                )}

                {(problem?.sampleInput || problem?.sampleOutput) && (
                  <div>
                    <h3 className="text-white mb-2">Example:</h3>
                    <Card className="bg-[#161b22] border-[#30363d] p-4">
                      <pre className="text-gray-300 text-sm whitespace-pre-wrap">
                        <code>
{`Input:
${problem.sampleInput || ''}

Output:
${problem.sampleOutput || ''}`}
                        </code>
                      </pre>
                    </Card>
                  </div>
                )}

                {problem?.constraints && (
                  <div>
                    <h3 className="text-white mb-2">Constraints:</h3>
                    <pre className="text-gray-300 font-sans whitespace-pre-wrap">
                       {problem.constraints}
                    </pre>
                  </div>
                )}

                <div>
                  <h3 className="text-white mb-2">Topics:</h3>
                  <div className="flex flex-wrap gap-2">
                    {problem?.topics?.map((topic: string) => (
                      <Badge key={topic} variant="outline" className="border-[#30363d] text-gray-300">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="editorial" className="mt-4">
                <p className="text-gray-400">Editorial will be available after submission</p>
              </TabsContent>

              <TabsContent value="solutions" className="mt-4">
                <p className="text-gray-400">Community solutions will appear here</p>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Code Editor & Output */}
        <div className="w-full lg:w-1/2 flex flex-col">
          {/* Code Editor */}
          <div className="flex-1 flex flex-col">
            <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-2">
              <p className="text-gray-300 text-sm">Code Editor</p>
            </div>
            <div className="flex-1 bg-[#0d1117] p-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full bg-transparent text-gray-300 font-mono text-sm resize-none outline-none"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Test Cases & Output */}
          <div className="h-64 border-t border-[#30363d]">
            <Tabs defaultValue="testcases" className="h-full flex flex-col">
              <div className="bg-[#161b22] border-b border-[#30363d] px-4">
                <TabsList className="bg-transparent border-0 h-auto p-0">
                  <TabsTrigger
                    value="testcases"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-[#2EC866] data-[state=active]:border-b-2 data-[state=active]:border-[#2EC866] rounded-none"
                  >
                    Test Cases
                  </TabsTrigger>
                  <TabsTrigger
                    value="output"
                    className="data-[state=active]:bg-transparent data-[state=active]:text-[#2EC866] data-[state=active]:border-b-2 data-[state=active]:border-[#2EC866] rounded-none"
                  >
                    Output
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="testcases" className="flex-1 overflow-y-auto p-4 m-0">
                <div className="space-y-3">
                  {testCases.map((testCase, index) => (
                    <Card key={index} className="bg-[#161b22] border-[#30363d] p-3">
                      <div className="flex items-start justify-between mb-2">
                        <p className="text-gray-400 text-sm">Case {index + 1}</p>
                        {testCase.passed !== null && (
                          <Badge className={testCase.passed ? 'bg-[#2EC866] text-black' : 'bg-red-500 text-white'}>
                            {testCase.passed ? 'Passed' : 'Failed'}
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-300 text-sm"><span className="text-gray-500">Input:</span> {testCase.input}</p>
                        <p className="text-gray-300 text-sm"><span className="text-gray-500">Expected:</span> {testCase.output}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="output" className="flex-1 overflow-y-auto p-4 m-0">
                {output ? (
                  <pre className="text-gray-300 text-sm font-mono whitespace-pre-wrap">{output}</pre>
                ) : (
                  <p className="text-gray-400 text-sm">Run your code to see the output</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Action Buttons */}
          <div className="bg-[#161b22] border-t border-[#30363d] px-4 py-3 flex items-center justify-between">
            <div className="text-gray-400 text-sm">
              {isRunning && 'Running...'}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleRun}
                disabled={isRunning}
                variant="outline"
                className="border-[#30363d] text-white hover:bg-[#0d1117]"
              >
                <Play className="size-4 mr-2" />
                Run Code
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isRunning}
                className="bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                <Send className="size-4 mr-2" />
                Submit
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}