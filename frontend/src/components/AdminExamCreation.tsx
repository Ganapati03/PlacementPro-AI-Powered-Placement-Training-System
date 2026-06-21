import { ArrowLeft, Plus, Calendar, Clock, Users, Trash2, Code, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { useState } from 'react';
import api from '../lib/api';

interface AdminExamCreationProps {
  onBack: () => void;
}

export function AdminExamCreation({ onBack }: AdminExamCreationProps) {
  const [examTitle, setExamTitle] = useState('');
  const [examType, setExamType] = useState('mock');
  const [duration, setDuration] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');

  const [targetSections, setTargetSections] = useState<string[]>([]);
  
  // New State for Exam Content
  interface Question {
     title: string;
     description: string;
     difficulty: string;
     sampleInput: string;
     sampleOutput: string;
  }
  
  interface ExamSection {
      id: number;
      title: string;
      type: 'Coding' | 'Aptitude' | 'Verbal' | 'Logical';
      questions: Question[];
  }

  const [examSections, setExamSections] = useState<ExamSection[]>([
      { id: 1, title: 'Coding Section', type: 'Coding', questions: [] }
  ]);

  // Question Form State
  const [newQuestion, setNewQuestion] = useState<Question>({
      title: '', description: '', difficulty: 'Medium', sampleInput: '', sampleOutput: ''
  });
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTargetSectionToggle = (section: string) => {
    if (targetSections.includes(section)) {
      setTargetSections(targetSections.filter(s => s !== section));
    } else {
      setTargetSections([...targetSections, section]);
    }
  };

  const addSection = () => {
       const newId = examSections.length + 1;
       setExamSections([...examSections, { id: newId, title: `Section ${newId}`, type: 'Coding', questions: [] }]);
  };

  const removeSection = (id: number) => {
      setExamSections(examSections.filter(s => s.id !== id));
  };
  
  const updateSection = (id: number, field: keyof ExamSection, value: any) => {
      setExamSections(examSections.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addQuestionToSection = () => {
      if (activeSectionId === null) return;
      if (!newQuestion.title || !newQuestion.description) return alert("Title and Description required");

      setExamSections(examSections.map(s => {
          if (s.id === activeSectionId) {
              return { ...s, questions: [...s.questions, { ...newQuestion }] };
          }
          return s;
      }));
      setNewQuestion({ title: '', description: '', difficulty: 'Medium', sampleInput: '', sampleOutput: '' });
      setActiveSectionId(null);
  };

  const handleCreateExam = async () => {
      setLoading(true);
      try {
          // Construct payload for /api/mock-tests
          const payload = {
              title: examTitle,
              type: examType === 'mock' ? 'Full' : 'Custom', 
              duration: parseInt(duration) || 60,
              targetAudience: {
                  department: department || 'all',
                  year: year || 'all',
                  sections: targetSections
              },
              sections: examSections.map(s => ({
                  sectionType: s.type,
                  codingQuestions: s.type === 'Coding' ? s.questions : [], // Only sending coding questions for now
                  aptitudeQuestions: [] 
              }))
          };

          await api.post('/mock-tests', payload);
          alert('Exam created successfully!');
          onBack();
      } catch (error) {
          console.error("Failed to create exam", error);
          alert('Failed to create exam');
      } finally {
          setLoading(false);
      }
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
            <h1 className="text-white">Create New Exam</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Exam Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="exam-title" className="text-gray-300">Exam Title</Label>
                  <Input
                    id="exam-title"
                    placeholder="e.g., Mid-Term DSA Assessment"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exam-type" className="text-gray-300">Exam Type</Label>
                  <Select value={examType} onValueChange={setExamType}>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select exam type" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="coding">Coding Only</SelectItem>
                      <SelectItem value="aptitude">Aptitude Only</SelectItem>
                      <SelectItem value="mixed">Mixed (Coding + Aptitude)</SelectItem>
                      <SelectItem value="mock">Mock Placement Test</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-gray-300">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      placeholder="90"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="total-marks" className="text-gray-300">Total Marks</Label>
                    <Input
                      id="total-marks"
                      type="number"
                      placeholder="100"
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exam-date" className="text-gray-300">Exam Date & Time</Label>
                  <Input
                    id="exam-date"
                    type="datetime-local"
                    className="bg-[#0d1117] border-[#30363d] text-white"
                  />
                </div>
              </div>
            </Card>



            {/* Dynamic Exam Sections Builder */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex justify-between items-center mb-4">
                     <h2 className="text-white">Exam Questions & Sections</h2>
                     <Button size="sm" onClick={addSection} className="bg-[#0d1117] border border-[#30363d] text-white hover:bg-[#1f2937]">
                         <Plus className="size-4 mr-2" /> Add Section
                     </Button>
                </div>
                
                <div className="space-y-6">
                    {examSections.map((section, index) => (
                        <div key={section.id} className="p-4 border border-[#30363d] rounded-lg bg-[#0d1117]/50">
                            <div className="flex gap-4 items-start mb-4">
                                <div className="flex-1 space-y-1">
                                    <Label className="text-xs text-gray-500">Section Title</Label>
                                    <Input 
                                        value={section.title} 
                                        onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                                        className="h-9 bg-[#161b22] border-[#30363d] text-white"
                                    />
                                </div>
                                <div className="w-40 space-y-1">
                                    <Label className="text-xs text-gray-500">Type</Label>
                                    <Select 
                                        value={section.type} 
                                        onValueChange={(val: string) => updateSection(section.id, 'type', val)}
                                    >
                                        <SelectTrigger className="h-9 bg-[#161b22] border-[#30363d] text-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                                            <SelectItem value="Coding">Coding (DSA)</SelectItem>
                                            <SelectItem value="Aptitude">Aptitude</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeSection(section.id)}
                                    className="mt-6 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>

                            {/* Questions List */}
                            <div className="space-y-2 mb-4">
                                {section.questions.map((q, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-2 bg-[#161b22] rounded border border-[#30363d]">
                                        <div className="flex items-center gap-2">
                                            <Code className="size-4 text-[#2EC866]" />
                                            <span className="text-sm text-gray-300 truncate w-64">{q.title}</span>
                                            <span className="text-xs text-gray-500 px-2 border-l border-gray-700">{q.difficulty}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Add Question Logic */}
                            {activeSectionId === section.id ? (
                                <div className="p-4 bg-[#161b22] rounded border border-[#2EC866]/50 space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                    <Input 
                                        placeholder="Problem Title" 
                                        value={newQuestion.title}
                                        onChange={(e) => setNewQuestion({...newQuestion, title: e.target.value})}
                                        className="bg-[#0d1117] border-[#30363d] text-white"
                                    />
                                    <textarea 
                                        placeholder="Problem Description"
                                        className="w-full bg-[#0d1117] border border-[#30363d] rounded p-2 text-sm text-white min-h-[80px]"
                                        value={newQuestion.description}
                                        onChange={(e) => setNewQuestion({...newQuestion, description: e.target.value})}
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input 
                                            placeholder="Sample Input" 
                                            value={newQuestion.sampleInput}
                                            onChange={(e) => setNewQuestion({...newQuestion, sampleInput: e.target.value})}
                                            className="bg-[#0d1117] border-[#30363d] text-white text-xs"
                                        />
                                         <Input 
                                            placeholder="Sample Output" 
                                            value={newQuestion.sampleOutput}
                                            onChange={(e) => setNewQuestion({...newQuestion, sampleOutput: e.target.value})}
                                            className="bg-[#0d1117] border-[#30363d] text-white text-xs"
                                        />
                                    </div>
                                    <div className="flex gap-2 justify-end">
                                        <Button size="sm" variant="ghost" onClick={() => setActiveSectionId(null)} className="text-gray-400">Cancel</Button>
                                        <Button size="sm" onClick={addQuestionToSection} className="bg-[#2EC866] text-black hover:bg-[#26a356]">Add Question</Button>
                                    </div>
                                </div>
                            ) : (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="w-full border-dashed border-[#30363d] text-gray-400 hover:text-white"
                                    onClick={() => setActiveSectionId(section.id)}
                                >
                                    <Plus className="size-4 mr-2" /> Add Coding Question
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Target Students</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="department" className="text-gray-300">Department</Label>
                  <Select value={department} onValueChange={setDepartment}>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="CSE">Computer Science</SelectItem>
                      <SelectItem value="ECE">Electronics & Communication</SelectItem>
                      <SelectItem value="EEE">Electrical & Electronics</SelectItem>
                      <SelectItem value="MECH">Mechanical</SelectItem>
                      <SelectItem value="CIVIL">Civil</SelectItem>
                      <SelectItem value="IT">Information Technology</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year" className="text-gray-300">Year</Label>
                  <Select value={year} onValueChange={setYear}>
                    <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-[#30363d]">
                      <SelectItem value="all">All Years</SelectItem>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                      <SelectItem value="4">4th Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300">Sections</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {['A', 'B', 'C'].map((section) => (
                      <div key={section} className="flex items-center space-x-2 bg-[#0d1117] border border-[#30363d] rounded p-3">
                        <Checkbox
                          id={`section-${section}`}
                          checked={targetSections.includes(section)}
                          onCheckedChange={() => handleTargetSectionToggle(section)}
                        />
                        <Label
                          htmlFor={`section-${section}`}
                          className="text-gray-300 cursor-pointer"
                        >
                          Section {section}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Additional Settings</h2>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="proctoring" defaultChecked />
                  <Label htmlFor="proctoring" className="text-gray-300 cursor-pointer">
                    Enable AI Proctoring (Tab switch detection)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="randomize" defaultChecked />
                  <Label htmlFor="randomize" className="text-gray-300 cursor-pointer">
                    Randomize question order
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="show-results" />
                  <Label htmlFor="show-results" className="text-gray-300 cursor-pointer">
                    Show results immediately after exam
                  </Label>
                </div>
              </div>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={onBack}
                disabled={loading}
                className="flex-1 border-[#30363d] text-gray-300 hover:bg-[#0d1117]"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreateExam} 
                disabled={loading}
                className="flex-1 bg-[#2EC866] hover:bg-[#26a356] text-black"
              >
                <Plus className="size-4 mr-2" />
                {loading ? 'Creating...' : 'Create Exam'}
              </Button>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-white mb-4">Exam Summary</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Calendar className="size-5 text-[#2EC866] mt-0.5" />
                  <div>
                    <p className="text-gray-400 text-sm">Date & Time</p>
                    <p className="text-white">Not set</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="size-5 text-[#2EC866] mt-0.5" />
                  <div>
                    <p className="text-gray-400 text-sm">Duration</p>
                    <p className="text-white">{duration || '--'} minutes</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="size-5 text-[#2EC866] mt-0.5" />
                  <div>
                    <p className="text-gray-400 text-sm">Target Students</p>
                    <p className="text-white">
                      {department || 'All'} - Year {year || 'All'}
                      {targetSections.length > 0 && ` - Sections: ${targetSections.join(', ')}`}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h3 className="text-white mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                  <Plus className="size-4 mr-2" />
                  Add Questions
                </Button>
                <Button variant="outline" className="w-full justify-start border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                  Use Question Bank
                </Button>
                <Button variant="outline" className="w-full justify-start border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                  AI Generate Questions
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
