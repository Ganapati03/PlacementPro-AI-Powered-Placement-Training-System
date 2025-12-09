import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { dataManager } from '../lib/dataManager';
import { aiGenerator } from '../lib/aiGenerator';

export function AdminContentManager() {
  const [activeSection, setActiveSection] = useState<'coding' | 'aptitude' | 'jobs' | 'dailyQuiz'>('coding');
  const [codingProblems, setCodingProblems] = useState<any[]>([]);
  const [aptitudeCategories, setAptitudeCategories] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [dailyQuizzes, setDailyQuizzes] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    loadData();
    window.addEventListener('dataUpdate', loadData);
    return () => window.removeEventListener('dataUpdate', loadData);
  }, []);

  const loadData = async () => {
    setCodingProblems(await dataManager.getCodingProblems());
    setAptitudeCategories(await dataManager.getAptitudeCategories());
    setJobs(await dataManager.getJobs());
    setDailyQuizzes(await dataManager.getDailyQuizzes());
  };

  const handleGenerateCoding = async () => {
    setIsGenerating(true);
    try {
        const generated = await aiGenerator.generateCodingQuestion('Arrays', 'Medium');
        // Map backend 'description' to frontend 'problemStatement'
        const mapped = {
            ...generated,
            problemStatement: (generated as any).description, 
            description: (generated as any).description 
        };
        setEditItem({ ...editItem, ...(mapped as any) });
    } catch (e: any) {
        alert(e.message || "AI Generation Failed");
    }
    setIsGenerating(false);
  };

  const handleGenerateDailyQuiz = async () => {
      setIsGenerating(true);
      try {
        const generated = await aiGenerator.generateDailyQuizQuestion(editItem.topic || 'General', editItem.difficulty || 'Medium');
        setEditItem({ ...editItem, ...(generated as any) });
      } catch (e: any) {
        alert(e.message || "AI Generation Failed");
      }
      setIsGenerating(false);
  };

  const handleGenerateAptitude = async () => {
    setIsGenerating(true);
    try {
        const generated = await aiGenerator.generateAptitudeQuestion('Time & Distance', 'Medium');
        // Handle array or single object
        const content = Array.isArray(generated) ? generated[0] : generated;
        setEditItem({ ...editItem, description: content.explanation, title: "Time & Distance Master" });
    } catch (e: any) {
        alert(e.message || "AI Generation Failed");
    }
    setIsGenerating(false);
  };

  const handleGenerateJob = async () => {
      setIsGenerating(true);
      try {
        const generated = await aiGenerator.generateJobDescription(editItem.role || 'Software Engineer', editItem.company || 'Tech Corp');
        setEditItem({ ...editItem, ...(generated as any) });
      } catch (e: any) {
        alert(e.message || "AI Generation Failed");
      }
      setIsGenerating(false);
  };

  const handleSaveCoding = async (problem: any) => {
    try {
        if (problem.id && !String(problem.id).startsWith('temp')) {
            // Update existing
            await dataManager.updateCodingQuestion(problem.id, problem);
        } else {
            // Create new
            await dataManager.createCodingQuestion(problem);
        }
        loadData(); // Reload from backend
        setIsEditing(false);
        setEditItem(null);
    } catch (e) {
        alert("Failed to save coding problem");
    }
  };

  const handleSaveDailyQuiz = async (quiz: any) => {
      try {
          // Since we only have create
          await dataManager.createDailyQuiz(quiz);
          loadData();
          setIsEditing(false);
          setEditItem(null);
      } catch(e) {
          alert('Failed to save daily quiz');
      }
  }

  const handleDeleteDailyQuiz = async (id: string) => {
      if(confirm("Are you sure?")) {
          await dataManager.deleteDailyQuiz(id);
          loadData();
      }
  }

  const handleDeleteCoding = async (id: number) => {
    if (confirm("Are you sure?")) {
        await dataManager.deleteCodingQuestion(String(id));
        loadData();
    }
  };

  const handleSaveAptitude = (category: any) => {
      // Backend doesn't support Aptitude Category management yet
      alert("Saving Aptitude Categories is not yet supported by the backend.");
      // let newCategories;
      // if (category.id) {
      //     newCategories = aptitudeCategories.map(c => c.id === category.id ? category : c);
      // } else {
      //     newCategories = [...aptitudeCategories, { ...category, id: category.title.toLowerCase().replace(' ', '-'), topics: 5, questions: 20, color: 'text-blue-500', bgColor: 'bg-blue-500/10' }];
      // }
      // setAptitudeCategories(newCategories);
      // dataManager.setAptitudeCategories(newCategories);
      setIsEditing(false);
      setEditItem(null);
  }

  const handleDeleteAptitude = (id: string) => {
      alert("Deleting Aptitude Categories is not yet supported by the backend.");
  }

  const handleSaveJob = async (job: any) => {
    try {
        if (job.id && !String(job.id).startsWith('temp')) {
             // Update
             // await dataManager.updateJob(job.id, job); // Not implemented
             alert("Updating jobs not supported yet");
        } else {
            // Create
            await dataManager.createJob(job);
        }
        loadData();
        setIsEditing(false);
        setEditItem(null);
    } catch (e) {
        alert("Failed to save job");
    }
  }

  const handleDeleteJob = async (id: number) => {
      if (confirm("Are you sure?")) {
          await dataManager.deleteJob(String(id)); // Not implemented fully
          loadData();
      }
  }

  const renderCodingList = () => (
    <div className="space-y-4">
       <div className="flex justify-between items-center">
        <h3 className="text-white text-lg font-semibold">Coding Problems</h3>
        <Button onClick={() => { setEditItem({}); setIsEditing(true); }} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
          <Plus className="size-4 mr-2" /> Add Problem
        </Button>
      </div>
      {codingProblems.map((p: any) => (
        <Card key={p.id} className="bg-[#161b22] border-[#30363d] p-4 flex justify-between items-center">
          <div>
            <h4 className="text-white font-medium">{p.title}</h4>
            <p className="text-sm text-gray-400">{p.difficulty} • {p.topics?.join(', ')}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setEditItem(p); setIsEditing(true); }}>Edit</Button>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => handleDeleteCoding(p.id)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );

  const renderAptitudeList = () => (
      <div className="space-y-4">
       <div className="flex justify-between items-center">
        <h3 className="text-white text-lg font-semibold">Aptitude Categories</h3>
        <Button onClick={() => { setEditItem({}); setIsEditing(true); }} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
          <Plus className="size-4 mr-2" /> Add Category
        </Button>
      </div>
      {aptitudeCategories.map((c: any) => (
        <Card key={c.id} className="bg-[#161b22] border-[#30363d] p-4 flex justify-between items-center">
          <div>
            <h4 className="text-white font-medium">{c.title}</h4>
            <p className="text-sm text-gray-400">{c.description}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setEditItem(c); setIsEditing(true); }}>Edit</Button>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => handleDeleteAptitude(c.id)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );

  const renderJobsList = () => (
      <div className="space-y-4">
       <div className="flex justify-between items-center">
        <h3 className="text-white text-lg font-semibold">Jobs</h3>
        <Button onClick={() => { setEditItem({}); setIsEditing(true); }} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
          <Plus className="size-4 mr-2" /> Add Job
        </Button>
      </div>
      {jobs.map((j: any) => (
        <Card key={j.id} className="bg-[#161b22] border-[#30363d] p-4 flex justify-between items-center">
          <div>
            <h4 className="text-white font-medium">{j.role}</h4>
            <p className="text-sm text-gray-400">{j.company} • {j.location}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setEditItem(j); setIsEditing(true); }}>Edit</Button>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => handleDeleteJob(j.id)}>
              <Trash2 className="size-4" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );

  const renderDailyQuizList = () => (
    <div className="space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-white text-lg font-semibold">Daily Quiz Questions</h3>
            <Button onClick={() => { setEditItem({ options: ['', '', '', ''], correctAnswer: 0 }); setIsEditing(true); }} className="bg-[#2EC866] text-black hover:bg-[#26a356]">
                <Plus className="size-4 mr-2" /> Add Question
            </Button>
        </div>
        {dailyQuizzes.map((q: any, index: number) => (
            <Card key={q._id || q.id || index} className="bg-[#161b22] border-[#30363d] p-4 flex justify-between items-center">
               <div>
                   <h4 className="text-white font-medium text-lg mb-1">{q.question}</h4>
                   <p className="text-sm text-gray-400">
                       Topic: {q.topic} • Difficulty: {q.difficulty}
                   </p>
                   <p className="text-xs text-gray-500 mt-1">Answer: {q.options?.[q.correctAnswer]}</p>
               </div>
               <div className="flex gap-2">
                   {/* Editing not fully supported for Daily Quiz in this iteration, using delete/re-create */}
                   <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => handleDeleteDailyQuiz(q._id || q.id)}>
                       <Trash2 className="size-4" />
                   </Button>
               </div>
            </Card>
        ))}
    </div>
  );

  const renderEditor = () => {
    if (activeSection === 'coding') {
       return (
         <Card className="bg-[#161b22] border-[#30363d] p-6 space-y-4">
           <div className="flex justify-between items-center">
             <h3 className="text-white text-lg font-semibold">{editItem.id ? 'Edit Problem' : 'New Problem'}</h3>
             <Button variant="outline" onClick={handleGenerateCoding} disabled={isGenerating} className="border-[#2EC866] text-[#2EC866] hover:bg-[#2EC866]/10">
               {isGenerating ? 'Generating...' : '✨ Generate with AI'}
             </Button>
           </div>
           
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Title</label>
             <Input 
               value={editItem.title || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, title: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
           {/* ... existing fields ... */}
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Difficulty</label>
             <select 
               className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2"
               value={editItem.difficulty || 'Easy'}
               onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditItem({...editItem, difficulty: e.target.value})}
             >
               <option>Easy</option>
               <option>Medium</option>
               <option>Hard</option>
             </select>
           </div>
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Topics (comma separated)</label>
             <Input 
               value={Array.isArray(editItem.topics) ? editItem.topics.join(', ') : editItem.topics || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, topics: e.target.value.split(',').map((s: string) => s.trim())})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Acceptance Rate</label>
             <Input 
               value={editItem.acceptance || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, acceptance: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
               placeholder="e.g. 45%"
             />
           </div>
           
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Problem Statement</label>
             <textarea 
               value={editItem.problemStatement || ''}
               onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, problemStatement: e.target.value})}
               className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 min-h-[100px]" 
             />
           </div>

           <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Input Format</label>
               <textarea 
                 value={editItem.inputFormat || ''}
                 onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, inputFormat: e.target.value})}
                 className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-24" 
               />
             </div>
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Output Format</label>
               <textarea 
                 value={editItem.outputFormat || ''}
                 onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, outputFormat: e.target.value})}
                 className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-24" 
               />
             </div>
           </div>

           <div className="space-y-2">
             <label className="text-sm text-gray-400">Constraints</label>
             <textarea 
               value={editItem.constraints || ''}
               onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, constraints: e.target.value})}
               className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-20 font-mono text-sm" 
             />
           </div>

           <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Sample Input</label>
               <textarea 
                 value={editItem.sampleInput || ''}
                 onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, sampleInput: e.target.value})}
                 className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-24 font-mono text-sm" 
               />
             </div>
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Sample Output</label>
               <textarea 
                 value={editItem.sampleOutput || ''}
                 onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, sampleOutput: e.target.value})}
                 className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-24 font-mono text-sm" 
               />
             </div>
           </div>

           <div className="flex justify-end gap-2 mt-4">
             <Button variant="ghost" onClick={() => { setIsEditing(false); setEditItem(null); }}>Cancel</Button>
             <Button onClick={() => handleSaveCoding(editItem)} className="bg-[#2EC866] text-black">Save</Button>
           </div>
         </Card>
       );
    } else if (activeSection === 'aptitude') {
        return (
          <Card className="bg-[#161b22] border-[#30363d] p-6 space-y-4">
             <div className="flex justify-between items-center">
                <h3 className="text-white text-lg font-semibold">{editItem.id ? 'Edit Category' : 'New Category'}</h3>
                <Button variant="outline" onClick={handleGenerateAptitude} disabled={isGenerating} className="border-[#2EC866] text-[#2EC866] hover:bg-[#2EC866]/10">
                   {isGenerating ? 'Generating...' : '✨ Generate with AI'}
                </Button>
             </div>
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Title</label>
               <Input 
                 value={editItem.title || ''} 
                 onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, title: e.target.value})}
                 className="bg-[#0d1117] border-[#30363d] text-white"
               />
             </div>
             <div className="space-y-2">
               <label className="text-sm text-gray-400">Description</label>
               <Input 
                 value={editItem.description || ''} 
                 onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, description: e.target.value})}
                 className="bg-[#0d1117] border-[#30363d] text-white"
               />
             </div>
             <div className="flex justify-end gap-2 mt-4">
               <Button variant="ghost" onClick={() => { setIsEditing(false); setEditItem(null); }}>Cancel</Button>
               <Button onClick={() => handleSaveAptitude(editItem)} className="bg-[#2EC866] text-black">Save</Button>
             </div>
          </Card>
        );
    } else if (activeSection === 'jobs') {
        return (
         <Card className="bg-[#161b22] border-[#30363d] p-6 space-y-4">
           <div className="flex justify-between items-center">
             <h3 className="text-white text-lg font-semibold">{editItem.id ? 'Edit Job' : 'New Job'}</h3>
             <Button variant="outline" onClick={handleGenerateJob} disabled={isGenerating} className="border-[#2EC866] text-[#2EC866] hover:bg-[#2EC866]/10">
               {isGenerating ? 'Generating...' : '✨ Generate with AI'}
             </Button>
           </div>
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Role</label>
             <Input 
               value={editItem.role || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, role: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Company</label>
             <Input 
               value={editItem.company || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, company: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
           <div className="space-y-2">
             <label className="text-sm text-gray-400">Location</label>
             <Input 
               value={editItem.location || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, location: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
            <div className="space-y-2">
             <label className="text-sm text-gray-400">Type</label>
             <Input 
               value={editItem.type || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, type: e.target.value})}
               className="bg-[#0d1117] border-[#30363d] text-white"
               placeholder="Internship / Full Time"
             />
           </div>
            <div className="space-y-2">
             <label className="text-sm text-gray-400">Skills (comma separated)</label>
             <Input 
               value={Array.isArray(editItem.skills) ? editItem.skills.join(', ') : editItem.skills || ''} 
               onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, skills: e.target.value.split(',').map((s: string) => s.trim())})}
               className="bg-[#0d1117] border-[#30363d] text-white"
             />
           </div>
           <div className="flex justify-end gap-2 mt-4">
             <Button variant="ghost" onClick={() => { setIsEditing(false); setEditItem(null); }}>Cancel</Button>
             <Button onClick={() => handleSaveJob(editItem)} className="bg-[#2EC866] text-black">Save</Button>
           </div>
         </Card>
        );
    } else if (activeSection === 'dailyQuiz') {
        return (
            <Card className="bg-[#161b22] border-[#30363d] p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-white text-lg font-semibold">New Daily Quiz Question</h3>
                    <Button variant="outline" onClick={handleGenerateDailyQuiz} disabled={isGenerating} className="border-[#2EC866] text-[#2EC866] hover:bg-[#2EC866]/10">
                        {isGenerating ? 'Generating...' : '✨ Generate with AI'}
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Topic</label>
                        <Input 
                            value={editItem.topic || ''} 
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditItem({...editItem, topic: e.target.value})}
                            className="bg-[#0d1117] border-[#30363d] text-white"
                            placeholder="e.g. JavaScript, Logic"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Difficulty</label>
                        <select 
                           className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2"
                           value={editItem.difficulty || 'Medium'}
                           onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditItem({...editItem, difficulty: e.target.value})}
                        >
                           <option>Easy</option>
                           <option>Medium</option>
                           <option>Hard</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Question</label>
                    <textarea 
                        value={editItem.question || ''}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, question: e.target.value})}
                        className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-20"
                        placeholder="Enter the question here..."
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Options</label>
                    <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-2 items-center">
                                <input 
                                    type="radio"
                                    name="correctAnswer"
                                    checked={editItem.correctAnswer === i}
                                    onChange={() => setEditItem({...editItem, correctAnswer: i})}
                                    className="accent-[#2EC866]"
                                />
                                <Input 
                                    value={editItem.options?.[i] || ''}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                        const newOptions = [...(editItem.options || ['', '', '', ''])];
                                        newOptions[i] = e.target.value;
                                        setEditItem({...editItem, options: newOptions});
                                    }}
                                    className="bg-[#0d1117] border-[#30363d] text-white"
                                    placeholder={`Option ${i + 1}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                   <label className="text-sm text-gray-400">Explanation</label>
                   <textarea
                     value={editItem.explanation || ''}
                     onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditItem({...editItem, explanation: e.target.value})}
                     className="w-full bg-[#0d1117] border border-[#30363d] text-white rounded-md p-2 h-20"
                     placeholder="Explain why the answer is correct..."
                   />
                </div>

                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="ghost" onClick={() => { setIsEditing(false); setEditItem(null); }}>Cancel</Button>
                    <Button onClick={() => handleSaveDailyQuiz(editItem)} className="bg-[#2EC866] text-black">Save</Button>
                </div>
            </Card>
        );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b border-[#30363d] pb-4">
        <Button 
          variant={activeSection === 'coding' ? 'secondary' : 'ghost'} 
          onClick={() => { setActiveSection('coding'); setIsEditing(false); }}
          className={activeSection === 'coding' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400'}
        >
          Coding Problems
        </Button>
        <Button 
          variant={activeSection === 'aptitude' ? 'secondary' : 'ghost'}
          onClick={() => { setActiveSection('aptitude'); setIsEditing(false); }}
          className={activeSection === 'aptitude' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400'}
        >
          Aptitude Categories
        </Button>
         <Button 
          variant={activeSection === 'jobs' ? 'secondary' : 'ghost'}
          onClick={() => { setActiveSection('jobs'); setIsEditing(false); }}
          className={activeSection === 'jobs' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400'}
        >
          Jobs
        </Button>
         <Button 
          variant={activeSection === 'dailyQuiz' ? 'secondary' : 'ghost'}
          onClick={() => { setActiveSection('dailyQuiz'); setIsEditing(false); }}
          className={activeSection === 'dailyQuiz' ? 'bg-[#2EC866]/10 text-[#2EC866]' : 'text-gray-400'}
        >
          Daily Quiz
        </Button>
      </div>

      {isEditing ? renderEditor() : (
        <>
          {activeSection === 'coding' && renderCodingList()}
          {activeSection === 'aptitude' && renderAptitudeList()}

          {activeSection === 'jobs' && renderJobsList()}
          {activeSection === 'dailyQuiz' && renderDailyQuizList()}
        </>
      )}
    </div>
  );
}
