import { useState, useEffect, useRef } from 'react';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Mail, Send, X, Loader2 } from 'lucide-react';
import api from '../lib/api';
import { Alert, AlertDescription } from './ui/alert';

interface Recipient {
  email: string;
  name?: string;
  department?: string;
  batch?: string;
}

interface EmailComposerProps {
  open: boolean;
  onClose: () => void;
  recipients: string[] | Recipient[]; // Can be email strings or objects with personalization data
  recipientNames?: string[];
  initialTemplateName?: string;
  initialIsCustom?: boolean;
  apiEndpoint?: string; // Optional custom endpoint (e.g. for company email)
}

export function EmailComposer({ open, onClose, recipients, recipientNames = [], initialTemplateName, initialIsCustom = false, apiEndpoint }: EmailComposerProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [useCustomTemplate, setUseCustomTemplate] = useState(false);

  // Email templates state
  const [templates, setTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // Track previous open state to prevent unwanted resets
  const prevOpenRef = useRef(open);

  useEffect(() => {
    // Only reset if opening (false -> true)
    if (open && !prevOpenRef.current) {
      console.log("🔄 Opening Email Composer - Resetting Form");
      // Reset form state when dialog opens
      setSubject('');
      setMessage('');
      setSelectedTemplateId(null);
      setUseCustomTemplate(initialIsCustom);
      setSuccess(false);
      setError('');
      fetchTemplates();
    } else if (open && prevOpenRef.current && initialIsCustom !== useCustomTemplate && initialIsCustom) {
        // If already open but initialIsCustom forced to true (edge case)
        setUseCustomTemplate(true);
    }
    prevOpenRef.current = open;
  }, [open]);
  
  // Effect to pre-select template when templates are loaded and initialTemplateName is provided
  useEffect(() => {
    if (initialTemplateName && templates.length > 0 && !selectedTemplateId) {
        console.log(`Trying to match template: "${initialTemplateName}" against ${templates.length} templates`);
        const matchingTemplate = templates.find(t => t.name.toLowerCase().trim() === initialTemplateName.toLowerCase().trim());
        if (matchingTemplate) {
            console.log("Found matching template:", matchingTemplate);
            handleTemplateSelect(matchingTemplate);
        } else {
            console.warn("No matching template found for:", initialTemplateName);
        }
    }
  }, [templates, initialTemplateName, open]);

  const fetchTemplates = async () => {
    try {
        setLoadingTemplates(true);
        setError(''); // Clear previous errors
        console.log('📧 Fetching email templates from /api/templates...');
        
        const res = await api.get('/templates');
        console.log('✅ Templates API response received:', res);
        console.log('📋 Response data:', res.data);
        console.log('📋 Response data type:', typeof res.data);
        console.log('📋 Is array?', Array.isArray(res.data));
        
        if (res.data && Array.isArray(res.data)) {
            if (res.data.length > 0) {
                console.log(`✅ Loaded ${res.data.length} template(s):`, res.data.map(t => ({ id: t._id, name: t.name })));
                setTemplates(res.data);
                setError(''); // Clear any errors
            } else {
                console.log('⚠️ No templates found in response. Default templates should be created automatically.');
                setTemplates([]);
                setError('No templates found. Please create templates in the Email Templates section.');
            }
        } else {
            console.warn('❌ Invalid templates response format:', res.data);
            console.warn('Expected array, got:', typeof res.data);
            setTemplates([]);
            setError('Invalid response format from server. Please check backend logs.');
        }
    } catch (err: any) {
        console.error("❌ Failed to fetch templates from API:", err);
        console.error("Error details:", {
            message: err.message,
            status: err.response?.status,
            statusText: err.response?.statusText,
            data: err.response?.data,
            url: err.config?.url,
            method: err.config?.method
        });
        setTemplates([]);
        
        if (err.response?.status === 401) {
            setError('Authentication required. Please log in again.');
        } else if (err.response?.status === 403) {
            setError('You do not have permission to access email templates. Make sure you are logged in as admin or college_admin.');
        } else if (err.response?.status === 404) {
            setError('Templates endpoint not found. Please check backend routes.');
        } else if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
            setError('Network error. Please check if backend server is running.');
        } else {
            setError(`Failed to load email templates: ${err.response?.data?.message || err.message || 'Unknown error'}`);
        }
    } finally {
        setLoadingTemplates(false);
    }
  };

  const handleTemplateSelect = (template: any) => {
    if (template && template.subject && template.body) {
      setSelectedTemplateId(template._id);
      setSubject(template.subject);
      setMessage(template.body);
      setUseCustomTemplate(false);
      setError(''); // Clear any previous errors
    }
  };

  const handleUseCustomTemplate = () => {
    setUseCustomTemplate(true);
    setSelectedTemplateId(null);
    setSubject('');
    setMessage('');
    setError('');
  };

  const handleSend = async () => {
    console.log("🟢 SEND BUTTON CLICKED - STARTING PROCESS");
    
    // Validation: Require template selection or custom content
    if (!useCustomTemplate && !selectedTemplateId) {
      console.log("❌ Validation Failed: No template selected");
      alert("Validation Failed: Please select an email template or choose 'Write Custom Email'.");
      setError('Please select an email template before sending');
      return;
    }

    if (!subject || !message) {
      console.log("❌ Validation Failed: Missing subject or message");
      alert("Validation Failed: Subject and Message are required.");
      setError('Please fill in both subject and message');
      return;
    }

    if (!recipients || recipients.length === 0) {
        console.log("❌ Validation Failed: No recipients");
        alert("Validation Failed: No recipients selected.");
        setError('No valid recipients found. Cannot send.');
        return;
    }
    
    // Alert user that sending is starting (debug request)
    alert(`Starting to send email to ${recipients.length} recipient(s)...`);

    setSending(true);
    setError('');
    setSuccess(false);

    try {
      // Normalize recipients - convert string emails to objects if needed
      const normalizedRecipients = recipients.map(recipient => {
        if (typeof recipient === 'string') {
          return recipient; // Just email string
        } else {
          // Object with email and personalization data
          return {
            email: recipient.email,
            name: recipient.name || '',
            department: recipient.department || '',
            batch: recipient.batch || ''
          };
        }
      });

      console.log('Sending email to:', normalizedRecipients.length, 'recipients');
      
      // Send email to each recipient with personalization support
      const endpoint = apiEndpoint || '/notify/send-bulk';
      console.log('Sending via endpoint:', endpoint);
      
      const res = await api.post(endpoint, {
        recipients: normalizedRecipients,
        subject,
        message,
        type: 'custom'
      });
      console.log('Email response:', res.data);

      // Show success message with details
      const successMsg = res.data?.message || `Email sent successfully to ${normalizedRecipients.length} recipient(s)`;
      alert(`✅ Success: ${successMsg}`);
      setSuccess(true);
      setError(''); // Clear any previous errors
      
      // Show detailed success info
      if (res.data?.details) {
        console.log('Email sending results:', res.data.details);
        if (res.data.details.failCount > 0) {
          setError(`Warning: ${res.data.details.failCount} email(s) failed to send. Check backend logs for details.`);
        }
      }
      
      setTimeout(() => {
        resetForm();
        onClose();
      }, 3000); // Give user time to see success message
    } catch (err: any) {
      console.error('Email Send Error:', err);
      let errorMsg = err.response?.data?.message || err.message || 'Failed to send emails';
      
      // Provide more helpful error messages
      if (errorMsg.includes('Authentication') || errorMsg.includes('EAUTH')) {
        errorMsg = 'Email authentication failed. Please check email service configuration.';
      } else if (errorMsg.includes('Connection') || errorMsg.includes('ECONNECTION')) {
        errorMsg = 'Email service connection failed. Please check your internet connection.';
      } else if (errorMsg.includes('timeout') || errorMsg.includes('ETIMEDOUT')) {
        errorMsg = 'Email service timeout. Please try again later.';
      } else if (errorMsg.includes('not configured')) {
        errorMsg = 'Email service not configured. Please configure email settings in backend.';
      }
      
      console.error('Email Send Error:', errorMsg);
      alert(`❌ Error: ${errorMsg}`);
      setError(errorMsg);
      setSuccess(false);
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setSubject('');
    setMessage('');
    setSelectedTemplateId(null);
    setUseCustomTemplate(false);
    setSuccess(false);
    setError('');
    // Don't reset templates - keep them loaded for next use
  };
  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Debug: Monitor state responsible for enabling/disabling the Send button
  useEffect(() => {
      if (!open) return; // Don't log when closed to avoid confusion

      const reasons = [];
      if (sending) reasons.push("sending");
      if (!subject.trim()) reasons.push("missing subject");
      if (!message.trim()) reasons.push("missing message");
      if (recipients.length === 0) reasons.push("no recipients");
      if (!useCustomTemplate && !selectedTemplateId) reasons.push("no template selected");

      console.log(`[EmailComposer Debug] Open: ${open}, Recipients: ${recipients.length}, IsCustom: ${useCustomTemplate}, Sending: ${sending}`);
      if (reasons.length > 0) {
          console.log(`[EmailComposer Debug] Validation WOULD fail due to: ${reasons.join(", ")}`);
      } else {
          console.log(`[EmailComposer Debug] Ready to send!`);
      }
  }, [open, recipients, subject, message, selectedTemplateId, useCustomTemplate, sending]);

  // WORKAROUND: Keyboard shortcut to send email (Ctrl+Enter or Cmd+Enter)
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Enter or Cmd+Enter to send
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        console.log('🎹 KEYBOARD SHORTCUT DETECTED: Ctrl+Enter');
        alert('Keyboard shortcut detected! Attempting to send email...');
        handleSend();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, subject, message, selectedTemplateId, useCustomTemplate, recipients, sending]);

  return (
    <>
      {/* DIAGNOSTIC: Test button outside dialog */}
      {open && (
        <div style={{ position: 'fixed', top: '10px', right: '10px', zIndex: 99999 }}>
          <button
            onClick={() => {
              alert("TEST BUTTON WORKS! Dialog might be blocking the send button.");
              console.log("🔴 TEST BUTTON CLICKED - This proves onClick works");
            }}
            style={{
              background: 'red',
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            TEST CLICK
          </button>
        </div>
      )}
      
      {/* CUSTOM MODAL - Replacing Radix Dialog to fix click blocking */}
      {open && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ pointerEvents: 'auto' }}
        >
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50"
            style={{ pointerEvents: 'none' }}
          />
          
          {/* Modal Content */}
          <div 
            className="bg-[#161b22] border-[#30363d] border text-white max-w-2xl w-full max-h-[90vh] flex flex-col p-0 gap-0 rounded-lg relative z-10"
            style={{ pointerEvents: 'auto' }}
          >
            {/* Header */}
            <div className="p-6 pb-2">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Mail className="size-5 text-[#2EC866]" />
                Compose Email
              </h2>
              <p className="text-gray-400 mt-2">
            {recipients.length > 0 ? (
               <span>
                 Sending to <span className="text-[#2EC866] font-bold">{recipients.length}</span> recipient(s)
                 {recipientNames.length > 0 && recipientNames.length <= 3 && (
                   <span className="ml-2 text-sm">({recipientNames.join(', ')})</span>
                 )}
                 {recipientNames.length === 0 && recipients.length > 0 && typeof recipients[0] === 'object' && (
                   <span className="ml-2 text-sm text-gray-500">
                     ({recipients.slice(0, 3).map((r: any) => r.name || r.email).join(', ')}{recipients.length > 3 ? '...' : ''})
                   </span>
                 )}
               </span>
            ) : (
               <span className="text-red-400 font-bold">No valid recipients selected!</span>
            )}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-6">
            {recipients.length === 0 && (
                <Alert className="bg-red-500/10 border-red-500/50 mb-4">
                    <AlertDescription className="text-red-500">
                        Warning: No valid email addresses found for the selected students. You cannot send an email.
                    </AlertDescription>
                </Alert>
            )}

          {/* Template Selection - Prominent Section */}
          <div className="space-y-4 bg-[#0d1117] border border-[#30363d] rounded-lg p-5">
            <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <Mail className="size-5 text-[#2EC866]" />
                    <Label className="text-white font-semibold text-base">Select Email Template</Label>
                    <span className="text-xs text-red-400">*</span>
                 </div>
                 <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{templates.length} {templates.length === 1 ? 'template' : 'templates'} available</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={fetchTemplates}
                        disabled={loadingTemplates}
                        className="text-xs text-gray-400 hover:text-[#2EC866]"
                        title="Refresh templates"
                    >
                        {loadingTemplates ? 'Loading...' : '🔄 Refresh'}
                    </Button>
                 </div>
            </div>
            
            {error && !loadingTemplates && (
                <Alert className="bg-yellow-500/10 border-yellow-500/50">
                    <AlertDescription className="text-yellow-500 text-sm">
                        {error}
                    </AlertDescription>
                </Alert>
            )}
            
            {loadingTemplates ? (
                <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#2EC866]"></div>
                    <p className="text-gray-400 text-sm mt-2">Loading templates...</p>
                </div>
            ) : templates.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                        {templates.map((template) => {
                            const isSelected = selectedTemplateId === template._id;
                            return (
                                <button
                                    key={template._id || template.id}
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        console.log('Template selected:', template.name);
                                        handleTemplateSelect(template);
                                    }}
                                    className={`
                                        flex flex-col items-start p-4 rounded-lg border-2 text-left transition-all duration-200 cursor-pointer
                                        ${isSelected
                                            ? 'bg-[#2EC866]/20 border-[#2EC866] ring-2 ring-[#2EC866]/50 shadow-lg shadow-[#2EC866]/20 scale-[1.02]' 
                                            : 'bg-[#161b22] border-[#30363d] hover:border-[#2EC866]/70 hover:bg-[#1c2128]'}
                                    `}
                                    title={`Select ${template.name} template`}
                                >
                                    <div className="flex items-center justify-between w-full mb-2">
                                        <span className={`text-sm font-semibold ${isSelected ? 'text-[#2EC866]' : 'text-gray-200'}`}>
                                            {template.name}
                                        </span>
                                        {isSelected && (
                                            <div className="size-5 rounded-full bg-[#2EC866] flex items-center justify-center">
                                                <span className="text-black text-xs font-bold">✓</span>
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs text-gray-400 line-clamp-2 w-full mb-1">
                                        {template.subject}
                                    </span>
                                    {template.isDefault && (
                                        <span className="text-xs text-blue-400 font-medium">Default Template</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    
                    {/* Option to use custom template */}
                    <div className="pt-3 border-t border-[#30363d]">
                        <button
                            type="button"
                            onClick={handleUseCustomTemplate}
                            className={`
                                w-full p-3 rounded-lg border-2 text-left transition-all duration-200
                                ${useCustomTemplate
                                    ? 'bg-[#2EC866]/20 border-[#2EC866] ring-2 ring-[#2EC866]/50'
                                    : 'bg-[#161b22] border-[#30363d] hover:border-[#2EC866]/50 hover:bg-[#1c2128]'}
                            `}
                        >
                            <div className="flex items-center gap-2">
                                <span className={`text-sm font-medium ${useCustomTemplate ? 'text-[#2EC866]' : 'text-gray-300'}`}>
                                    ✏️ Write Custom Email (No Template)
                                </span>
                                {useCustomTemplate && (
                                    <span className="text-[#2EC866] text-xs ml-auto">✓ Selected</span>
                                )}
                            </div>
                        </button>
                    </div>
                </>
            ) : (
                <div className="text-center py-8 bg-[#161b22] border border-[#30363d] border-dashed rounded-lg">
                    <Mail className="size-10 text-gray-600 mx-auto mb-3 opacity-50" />
                    <p className="text-gray-400 text-sm font-medium">No templates found.</p>
                    <p className="text-gray-600 text-xs mt-2">
                        {error ? error : 'Create templates in the Email Templates section first, or write a custom email.'}
                    </p>
                    {error && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchTemplates}
                            className="mt-3 border-[#30363d] text-gray-300 hover:bg-[#2EC866]/10 hover:border-[#2EC866]"
                        >
                            Retry Loading Templates
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleUseCustomTemplate}
                        className="mt-4 border-[#30363d] text-gray-300 hover:bg-[#2EC866]/10 hover:border-[#2EC866]"
                    >
                        Write Custom Email Instead
                    </Button>
                </div>
            )}
            
            {/* Warning if no template selected */}
            {!useCustomTemplate && !selectedTemplateId && templates.length > 0 && (
                <Alert className="bg-yellow-500/10 border-yellow-500/50">
                    <AlertDescription className="text-yellow-500 text-sm">
                        ⚠️ Please select a template above or choose to write a custom email before proceeding.
                    </AlertDescription>
                </Alert>
            )}
          </div>

          {/* Email Content - Only show if template selected or custom mode */}
          {(selectedTemplateId || useCustomTemplate) && (
            <div className="grid gap-4 bg-[#0d1117] border border-[#30363d] rounded-lg p-5">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="size-4 text-[#2EC866]" />
                <Label className="text-white font-semibold">Email Content</Label>
                {selectedTemplateId && (
                  <span className="text-xs text-[#2EC866] bg-[#2EC866]/10 px-2 py-1 rounded">
                    From Template
                  </span>
                )}
                {useCustomTemplate && (
                  <span className="text-xs text-blue-400 bg-blue-400/10 px-2 py-1 rounded">
                    Custom
                  </span>
                )}
              </div>

              {/* Subject */}
              <div className="space-y-2">
                  <Label htmlFor="subject" className="text-gray-300">Subject Line</Label>
                  <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={selectedTemplateId ? "Subject from template (you can edit)" : "e.g. Important Update Regarding Exams"}
                  className="bg-[#161b22] border-[#30363d] text-white focus:border-[#2EC866] focus:ring-[#2EC866]/50 h-11"
                  />
              </div>

              {/* Message */}
              <div className="space-y-2">
                  <Label htmlFor="message" className="text-gray-300">Email Body</Label>
                  <div className="relative">
                      <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={selectedTemplateId ? "Body content from template (you can edit)" : "Type your message here..."}
                      rows={10}
                      className="bg-[#161b22] border-[#30363d] text-white focus:border-[#2EC866] focus:ring-[#2EC866]/50 resize-none p-4 leading-relaxed"
                      />
                      <div className="absolute bottom-3 right-3 text-xs text-gray-600 bg-[#161b22]/90 px-2 py-1 rounded">
                          Markdown Supported
                      </div>
                  </div>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2EC866]"></span>
                      Tip: Use <code className="bg-[#30363d] px-1 rounded text-white">[Name]</code> to insert student's name automatically.
                  </p>
              </div>
            </div>
          )}

          {/* Placeholder when no template selected */}
          {!selectedTemplateId && !useCustomTemplate && templates.length > 0 && (
            <div className="bg-[#0d1117] border-2 border-dashed border-[#30363d] rounded-lg p-8 text-center">
              <Mail className="size-12 text-gray-600 mx-auto mb-3 opacity-50" />
              <p className="text-gray-400 font-medium">Select a template above to continue</p>
              <p className="text-gray-600 text-sm mt-1">Choose an email template or write a custom email to proceed</p>
            </div>
          )}

          {/* Status Messages */}
          {success && (
            <Alert className="bg-green-500/10 border-green-500/50 text-green-500 animate-in fade-in slide-in-from-bottom-2">
              <AlertDescription className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-green-500 flex items-center justify-center text-black font-bold">✓</div>
                Successfully scheduled emails for delivery!
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="bg-red-500/10 border-red-500/50 text-red-500 animate-in fade-in slide-in-from-bottom-2">
              <AlertDescription className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-red-500 flex items-center justify-center text-white font-bold">!</div>
                {error}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Footer Actions - Stuck to bottom - FORCED Z-INDEX */}
        <div className="flex justify-between items-center p-6 border-t border-[#30363d] bg-[#161b22] sticky bottom-0" style={{ zIndex: 9999, pointerEvents: 'auto' }}>
            <Button
              variant="ghost"
              onClick={onClose}
              type="button"
              className="text-gray-400 hover:text-white hover:bg-white/5"
            >
              Discard
            </Button>
            <button
              type="button"
              onClick={(e) => {
                  alert("DEBUG: Click detected!"); // Immediate visual feedback
                  console.log("🟠 BUTTON CLICK DETECTED VIA INLINE HANDLER");
                  e.preventDefault();
                  e.stopPropagation();
                  handleSend();
              }}
              style={{ cursor: 'pointer', zIndex: 10000, position: 'relative' }}
              className={`
                 flex items-center justify-center rounded-md text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                 bg-[#2EC866] text-black hover:bg-[#26a356] h-10 px-8 transition-all
                 ${sending ? 'opacity-50' : ''}
              `}
            >
              {sending ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="size-4 mr-2" />
                  Send Email ({recipients.length})
                </>
              )}
            </button>
        </div>
          </div>
        </div>
      )}
    </>
  );
}
