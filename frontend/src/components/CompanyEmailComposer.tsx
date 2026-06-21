import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Mail, Send, Loader2, Users, Search, X, Save, Plus } from 'lucide-react';
import api from '../lib/api';
import { Alert, AlertDescription } from './ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';

interface Student {
    _id: string;
    id?: string;
    name: string;
    email: string;
    collegeName?: string;
    department?: string;
    year?: string;
}

interface CompanyEmailComposerProps {
    students: Student[];
    shortlistedStudents?: Student[];
}

export function CompanyEmailComposer({ students, shortlistedStudents = [] }: CompanyEmailComposerProps) {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState<string | boolean>(false);
    const [error, setError] = useState('');
    
    // Recipient State
    const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
    const [recipientType, setRecipientType] = useState('individual'); // 'all', 'individual'
    const [searchQuery, setSearchQuery] = useState('');

    // Template State
    const [templates, setTemplates] = useState<any[]>([]);
    const [loadingTemplates, setLoadingTemplates] = useState(false);
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('custom');
    
    // Save Template State
    const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
    const [newTemplateName, setNewTemplateName] = useState('');
    const [savingTemplate, setSavingTemplate] = useState(false);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            setLoadingTemplates(true);
            const res = await api.get('/templates');
            setTemplates(res.data || []);
        } catch (err) {
            console.error("Failed to fetch templates", err);
        } finally {
            setLoadingTemplates(false);
        }
    };

    const handleTemplateSelect = (templateId: string) => {
        setSelectedTemplateId(templateId);
        if (templateId === 'custom') {
            setSubject('');
            setMessage('');
            return;
        }
        const template = templates.find(t => t._id === templateId);
        if (template) {
            setSubject(template.subject);
            setMessage(template.body);
        }
    };

    // Filter students for selection
    const filteredStudents = students.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleStudent = (id: string) => {
        const newSet = new Set(selectedStudentIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedStudentIds(newSet);
    };

    const handleSelectAll = () => {
        if (selectedStudentIds.size === filteredStudents.length) {
            setSelectedStudentIds(new Set());
        } else {
            const newSet = new Set(selectedStudentIds);
            filteredStudents.forEach(s => newSet.add(s._id || s.id || ''));
            setSelectedStudentIds(newSet);
        }
    };



    const getSelectedRecipients = () => {
        if (recipientType === 'all') {
            return students.map(s => ({
                email: s.email,
                name: s.name,
                department: s.department,
                batch: '' 
            }));
        }
        if (recipientType === 'shortlisted') {
            return shortlistedStudents.map(s => ({
                email: s.email,
                name: s.name,
                department: s.department,
                batch: ''
            }));
        }
        return students
            .filter(s => selectedStudentIds.has(s._id || s.id || ''))
            .map(s => ({
                email: s.email,
                name: s.name,
                department: s.department,
                batch: ''
            }));
    };

    const handleSend = async () => {
        const recipients = getSelectedRecipients();
        
        if (recipients.length === 0) {
            setError('Please select at least one recipient');
            return;
        }
        if (!subject || !message) {
            setError('Subject and message are required');
            return;
        }

        setSending(true);
        setError('');
        setSuccess(false);

        try {
            await api.post('/company/email', { // Assuming same endpoint as bulk
                recipients,
                subject,
                message,
                type: 'custom'
            });
            setSuccess(`Email sent successfully to ${recipients.length} recipients!`);
            // Reset form
            setSubject('');
            setMessage('');
            setSelectedStudentIds(new Set());
            setSelectedTemplateId('custom');
        } catch (err: any) {
            console.error('Email Send Error:', err);
            setError(err.response?.data?.message || 'Failed to send emails');
        } finally {
            setSending(false);
        }

    };

    const handleSaveTemplate = async () => {
        if (!newTemplateName.trim()) {
            alert('Please enter a template name');
            return;
        }
        if (!subject || !message) {
            alert('Subject and body are required to save a template');
            return;
        }

        setSavingTemplate(true);
        try {
            const res = await api.post('/templates', {
                name: newTemplateName,
                subject: subject,
                body: message
            });
            // Update local template list
            setTemplates([...templates, res.data]);
            setSelectedTemplateId(res.data._id); // Select newly created template
            setShowSaveTemplateModal(false);
            setNewTemplateName('');
            setSuccess('Template saved successfully!');
        } catch (err: any) {
            console.error('Save Template Error:', err);
            setError(err.response?.data?.message || 'Failed to save template');
        } finally {
            setSavingTemplate(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recipient Selection */}
            <div className="lg:col-span-1 space-y-4">
                <Card className="bg-[#161b22] border-[#30363d] h-full">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <Users className="size-5 text-[#2EC866]" />
                            Select Recipients
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="text-gray-300 mb-2 block">Send To</Label>
                            <Select value={recipientType} onValueChange={setRecipientType}>
                                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                                    <SelectItem value="individual">Select Specific Students</SelectItem>
                                    <SelectItem value="all">All Students ({students.length})</SelectItem>
                                    <SelectItem value="shortlisted">Shortlisted Candidates ({shortlistedStudents.length})</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {recipientType === 'individual' && (
                            <>
                                <div className="relative">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search students..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-8 bg-[#0d1117] border-[#30363d] text-white"
                                    />
                                </div>
                                
                                <div className="flex justify-between items-center text-sm text-gray-400">
                                    <span>{selectedStudentIds.size} selected</span>
                                    <Button variant="ghost" size="sm" onClick={handleSelectAll} className="text-[#2EC866] hover:text-[#26a356]">
                                        {selectedStudentIds.size === filteredStudents.length ? 'Deselect All' : 'Select All'}
                                    </Button>
                                </div>

                                <div className="border border-[#30363d] rounded-md h-[500px] overflow-y-auto p-2 space-y-1 bg-[#0d1117] custom-scrollbar">
                                    {filteredStudents.length > 0 ? (
                                        filteredStudents.map(student => {
                                            const id = student._id || student.id || '';
                                            const isSelected = selectedStudentIds.has(id);
                                            return (
                                                <div 
                                                    key={id}
                                                    onClick={() => toggleStudent(id)}
                                                    className={`p-2 rounded cursor-pointer flex items-center justify-between group transition-colors ${isSelected ? 'bg-[#2EC866]/10 border border-[#2EC866]/30' : 'hover:bg-[#161b22]'}`}
                                                >
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-sm font-medium truncate ${isSelected ? 'text-[#2EC866]' : 'text-gray-300'}`}>{student.name}</p>
                                                        <p className="text-xs text-gray-500 truncate">{student.email}</p>
                                                    </div>
                                                    {isSelected && <div className="h-2 w-2 rounded-full bg-[#2EC866]" />}
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="text-center py-8 text-gray-500 text-sm">No students found</div>
                                    )}
                                </div>
                            </>
                        )}
                        
                         {recipientType === 'all' && (
                            <Alert className="bg-blue-500/10 border-blue-500/50">
                                <AlertDescription className="text-blue-400 text-sm">
                                    You are about to send an email to all <b>{students.length}</b> students.
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>

                </Card>
            </div>

            {/* Composer */}
            <div className="lg:col-span-2">
                <Card className="bg-[#161b22] border-[#30363d] h-[600px] flex flex-col">
                     <CardHeader className="flex-none">
                        <CardTitle className="text-white flex items-center gap-2">
                            <Mail className="size-5 text-[#2EC866]" />
                            Compose Email
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto space-y-4 pr-4 custom-scrollbar">
                        {/* Template Selection */}
                         <div className="space-y-2">
                            <Label className="text-gray-300">Load Template (Optional)</Label>
                            <Select value={selectedTemplateId} onValueChange={handleTemplateSelect}>
                                <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                    <SelectValue placeholder="Select a template" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#161b22] border-[#30363d] text-white">
                                    <SelectItem value="custom">-- Custom Email --</SelectItem>
                                    {templates.map(t => (
                                        <SelectItem key={t._id} value={t._id}>{t.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-gray-300">Subject</Label>
                            <Input
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="Email Subject"
                                className="bg-[#0d1117] border-[#30363d] text-white"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-gray-300">Message</Label>
                            <Textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Type your email message here..."
                                rows={12}
                                className="bg-[#0d1117] border-[#30363d] text-white font-mono text-sm resize-none"
                            />
                             <p className="text-xs text-gray-500">
                                Supported placeholders: [Name], [Department], [Date]
                            </p>
                        </div>

                        {error && (
                            <Alert className="bg-red-500/10 border-red-500/50">
                                <AlertDescription className="text-red-500">{error}</AlertDescription>
                            </Alert>
                        )}
                        {success && (
                            <Alert className="bg-green-500/10 border-green-500/50">
                                <AlertDescription className="text-green-500">{success}</AlertDescription>
                            </Alert>
                        )}
                        
                        <div className="pt-4 flex justify-between items-center">
                             <Button
                                variant="outline"
                                onClick={() => setShowSaveTemplateModal(true)}
                                className="border-[#30363d] text-gray-400 hover:text-white"
                                disabled={!subject || !message}
                            >
                                <Save className="mr-2 h-4 w-4" />
                                Save as Template
                            </Button>

                            <Button
                                onClick={handleSend}
                                disabled={sending || (recipientType === 'individual' && selectedStudentIds.size === 0)}
                                className="bg-[#2EC866] text-black hover:bg-[#26a356] min-w-[150px]"
                            >
                                {sending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="mr-2 h-4 w-4" />
                                        Send Email ({recipientType === 'all' ? students.length : selectedStudentIds.size})
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Save Template Modal */}
            <Dialog open={showSaveTemplateModal} onOpenChange={setShowSaveTemplateModal}>
                <DialogContent className="bg-[#161b22] border-[#30363d] text-white">
                    <DialogHeader>
                        <DialogTitle>Save as New Template</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Template Name</Label>
                            <Input 
                                value={newTemplateName}
                                onChange={(e) => setNewTemplateName(e.target.value)}
                                placeholder="e.g., Internship Offer"
                                className="bg-[#0d1117] border-[#30363d] text-white"
                            />
                        </div>
                        <p className="text-sm text-gray-400">
                            Current subject and message content will be saved.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowSaveTemplateModal(false)} className="text-gray-400">Cancel</Button>
                        <Button onClick={handleSaveTemplate} disabled={savingTemplate} className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                            {savingTemplate ? 'Saving...' : 'Save Template'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
