import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useState } from 'react';

interface ManualQuestionEntryProps {
  onBack: () => void;
}

export function ManualQuestionEntry({ onBack }: ManualQuestionEntryProps) {
  const [testCases, setTestCases] = useState([{ input: '', output: '' }]);
  const [options, setOptions] = useState(['', '', '', '']);

  const addTestCase = () => {
    setTestCases([...testCases, { input: '', output: '' }]);
  };

  const removeTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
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
            <h1 className="text-white">Manual Question Entry</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <Tabs defaultValue="coding" className="space-y-6">
          <TabsList className="bg-[#161b22] border border-[#30363d]">
            <TabsTrigger value="coding" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Coding Problem
            </TabsTrigger>
            <TabsTrigger value="mcq" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              MCQ
            </TabsTrigger>
            <TabsTrigger value="technical" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Technical MCQ
            </TabsTrigger>
          </TabsList>

          {/* Coding Problem Tab */}
          <TabsContent value="coding" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Problem Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="problem-title" className="text-gray-300">Problem Title</Label>
                  <Input
                    id="problem-title"
                    placeholder="e.g., Two Sum"
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="difficulty" className="text-gray-300">Difficulty</Label>
                    <Select>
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
                    <Label htmlFor="topic" className="text-gray-300">Topic</Label>
                    <Select>
                      <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Select topic" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#161b22] border-[#30363d]">
                        <SelectItem value="array">Arrays</SelectItem>
                        <SelectItem value="string">Strings</SelectItem>
                        <SelectItem value="tree">Trees</SelectItem>
                        <SelectItem value="graph">Graphs</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-gray-300">Problem Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Enter problem description..."
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500 min-h-32"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="constraints" className="text-gray-300">Constraints</Label>
                  <Textarea
                    id="constraints"
                    placeholder="e.g., 1 <= n <= 10^4"
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white">Test Cases</h2>
                <Button onClick={addTestCase} variant="outline" size="sm" className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                  <Plus className="size-4 mr-2" />
                  Add Test Case
                </Button>
              </div>
              <div className="space-y-4">
                {testCases.map((testCase, index) => (
                  <div key={index} className="bg-[#0d1117] border border-[#30363d] rounded p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white text-sm">Test Case {index + 1}</h3>
                      {testCases.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTestCase(index)}
                          className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-300">Input</Label>
                        <Textarea
                          placeholder="Test input"
                          className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300">Expected Output</Label>
                        <Textarea
                          placeholder="Expected output"
                          className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={onBack} className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                Cancel
              </Button>
              <Button className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black">
                Save Question
              </Button>
            </div>
          </TabsContent>

          {/* MCQ Tab */}
          <TabsContent value="mcq" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">MCQ Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mcq-question" className="text-gray-300">Question</Label>
                  <Textarea
                    id="mcq-question"
                    placeholder="Enter question..."
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300">Category</Label>
                    <Select>
                      <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#161b22] border-[#30363d]">
                        <SelectItem value="quantitative">Quantitative</SelectItem>
                        <SelectItem value="logical">Logical Reasoning</SelectItem>
                        <SelectItem value="verbal">Verbal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-300">Difficulty</Label>
                    <Select>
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
                </div>

                <div className="space-y-3">
                  <Label className="text-gray-300">Options</Label>
                  {options.map((_, index) => (
                    <Input
                      key={index}
                      placeholder={`Option ${index + 1}`}
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  ))}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300">Correct Answer</Label>
                  <Select>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select correct option" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="0">Option 1</SelectItem>
                      <SelectItem value="1">Option 2</SelectItem>
                      <SelectItem value="2">Option 3</SelectItem>
                      <SelectItem value="3">Option 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300">Explanation (Optional)</Label>
                  <Textarea
                    placeholder="Explain the correct answer..."
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={onBack} className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                Cancel
              </Button>
              <Button className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black">
                Save Question
              </Button>
            </div>
          </TabsContent>

          {/* Technical MCQ Tab */}
          <TabsContent value="technical" className="space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Technical MCQ Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Subject</Label>
                  <Select>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="dbms">DBMS</SelectItem>
                      <SelectItem value="oop">OOP</SelectItem>
                      <SelectItem value="os">Operating Systems</SelectItem>
                      <SelectItem value="cn">Computer Networks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tech-question" className="text-gray-300">Question</Label>
                  <Textarea
                    id="tech-question"
                    placeholder="Enter technical question..."
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-gray-300">Options</Label>
                  {[0, 1, 2, 3].map((index) => (
                    <Input
                      key={index}
                      placeholder={`Option ${index + 1}`}
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  ))}
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300">Correct Answer</Label>
                  <Select>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select correct option" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="0">Option 1</SelectItem>
                      <SelectItem value="1">Option 2</SelectItem>
                      <SelectItem value="2">Option 3</SelectItem>
                      <SelectItem value="3">Option 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={onBack} className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                Cancel
              </Button>
              <Button className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black">
                Save Question
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
