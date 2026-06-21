import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import api from '../lib/api';
import { Alert, AlertDescription } from './ui/alert';

interface Template {
    _id: string;
    name: string;
    subject: string;
    body: string;
    isDefault: boolean;
}

export function EmailTemplateManager() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    
    // Form state
    const [name, setName] = useState('');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await api.get('/templates');
            setTemplates(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Failed to fetch templates", err);
            setLoading(false);
        }
    };

    const handleCreateOrUpdate = async () => {
        if (!name || !subject || !body) {
            setError('All fields are required');
            return;
        }

        try {
            if (editId) {
                // Update
                const res = await api.put(`/templates/${editId}`, { name, subject, body });
                setTemplates(templates.map(t => t._id === editId ? res.data : t));
                setSuccess('Template updated successfully');
            } else {
                // Create
                const res = await api.post('/templates', { name, subject, body });
                setTemplates([...templates, res.data]);
                setSuccess('Template created successfully');
            }
            resetForm();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this template?')) return;
        try {
            await api.delete(`/templates/${id}`);
            setTemplates(templates.filter(t => t._id !== id));
        } catch (err) {
            console.error("Failed to delete", err);
        }
    };

    const handleEdit = (template: Template) => {
        setEditId(template._id);
        setName(template.name);
        setSubject(template.subject);
        setBody(template.body);
        setIsEditing(true);
        setError('');
        setSuccess('');
    };

    const resetForm = () => {
        setIsEditing(false);
        setEditId(null);
        setName('');
        setSubject('');
        setBody('');
        setError('');
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List of Templates */}
            <div className="lg:col-span-1 space-y-4">
                <Button 
                    className="w-full bg-[#2EC866] text-black hover:bg-[#26a356]"
                    onClick={() => { resetForm(); setIsEditing(true); }}
                >
                    <Plus className="size-4 mr-2" />
                    Create New Template
                </Button>

                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                    {loading ? <p className="text-gray-400 text-center">Loading...</p> : 
                     templates.map(template => (
                        <Card 
                            key={template._id} 
                            className={`bg-[#161b22] border-[#30363d] cursor-pointer hover:border-gray-500 transition-colors ${editId === template._id ? 'border-[#2EC866]' : ''}`}
                            onClick={() => handleEdit(template)}
                        >
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-semibold text-white">{template.name}</h3>
                                    {!template.isDefault && (
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 text-red-400 hover:text-red-300 hover:bg-red-900/20"
                                            onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleDelete(template._id); }}
                                        >
                                            <Trash2 className="size-3" />
                                        </Button>
                                    )}
                                </div>
                                <p className="text-sm text-gray-400 truncate">{template.subject}</p>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Editor */}
            <div className="lg:col-span-2">
                <Card className="bg-[#161b22] border-[#30363d] h-full">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-white">
                            {isEditing ? (editId ? 'Edit Template' : 'New Template') : 'Select a Template'}
                        </CardTitle>
                        {isEditing && (
                            <Button variant="ghost" onClick={resetForm} className="text-gray-400">
                                <X className="size-4 mr-2" /> Cancel
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        {!isEditing ? (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                                <Edit2 className="size-12 mb-4 opacity-20" />
                                <p>Select a template to edit or create a new one.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <Label className="text-gray-300">Template Name</Label>
                                    <Input 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Internship Offer"
                                        className="bg-[#0d1117] border-[#30363d] text-white mt-1"
                                    />
                                </div>
                                <div>
                                    <Label className="text-gray-300">Subject Line</Label>
                                    <Input 
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="Email Subject"
                                        className="bg-[#0d1117] border-[#30363d] text-white mt-1"
                                    />
                                </div>
                                <div>
                                    <Label className="text-gray-300">Body Content</Label>
                                    <Textarea 
                                        value={body}
                                        onChange={(e) => setBody(e.target.value)}
                                        placeholder="Email body content..."
                                        rows={12}
                                        className="bg-[#0d1117] border-[#30363d] text-white mt-1 resize-none font-mono text-sm"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Supported placeholders: [Subject Name], [Date], [Time], [Company Name], etc.
                                    </p>
                                </div>

                                {error && <p className="text-red-500 text-sm">{error}</p>}
                                {success && (
                                    <Alert className="bg-green-500/10 border-green-500/50 py-2">
                                        <AlertDescription className="text-green-500">{success}</AlertDescription>
                                    </Alert>
                                )}

                                <div className="flex justify-end pt-4">
                                    <Button 
                                        onClick={handleCreateOrUpdate}
                                        className="bg-[#2EC866] text-black hover:bg-[#26a356]"
                                    >
                                        <Save className="size-4 mr-2" />
                                        Save Template
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
