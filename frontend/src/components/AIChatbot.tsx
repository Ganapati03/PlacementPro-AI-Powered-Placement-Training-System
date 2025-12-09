import { ArrowLeft, Send, Bot, User, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { useState, useRef, useEffect } from 'react';
import api from '../lib/api';

interface AIChatbotProps {
  onBack: () => void;
}

interface Message {
  id: number;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export function AIChatbot({ onBack }: AIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I\'m your AI Study Assistant. I can help you with doubts, suggest study materials, and analyze your performance. How can I help you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      // Determine mode based on keywords
      let mode = 'chat';
      const lowercaseText = textToSend.toLowerCase();
      if (lowercaseText.includes('weak') || lowercaseText.includes('performance') || lowercaseText.includes('stats')) {
          mode = 'performance_analysis';
      } else if (lowercaseText.includes('plan') || lowercaseText.includes('guide')) {
          mode = 'mentorship';
      }

      const res = await api.post('/ai/generate', {
        mode: mode,
        userPrompt: textToSend,
        context: messages.slice(-3).map(m => `${m.sender}: ${m.text}`).join('\n') // Send recent history context
      });

      const botResponse = res.data.result.explanation || res.data.result; // Handle if object or string returned
      // The controller returns { result: ... }. If result is object (from JSON parse), we prefer string for chat, 
      // but 'chat' mode returns raw text usually unless it's strictly JSON. 
      // In updated controller, 'chat' returns raw text.

      const botMessage: Message = {
        id: messages.length + 2,
        sender: 'bot',
        text: typeof botResponse === 'string' ? botResponse : JSON.stringify(botResponse, null, 2),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: messages.length + 2,
        sender: 'bot',
        text: "I'm having trouble connecting to the server. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    'Explain Binary Search',
    'Show weak topics',
    'Analyze my performance',
    'Recommend study plan',
  ];

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      <header className="bg-[#161b22] border-b border-[#30363d]">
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
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-[#2EC866] flex items-center justify-center">
                <Bot className="size-6 text-black" />
              </div>
              <div>
                <h1 className="text-white">AI Study Assistant</h1>
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full bg-[#2EC866]" />
                  <span className="text-gray-400 text-sm">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Alert className="mx-4 mt-4 bg-orange-500/10 border-orange-500">
        <AlertCircle className="size-4 text-orange-500" />
        <AlertDescription className="text-orange-500">
          Note: AI Chatbot is disabled during exams to maintain exam integrity.
        </AlertDescription>
      </Alert>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 flex flex-col h-[calc(100vh-140px)]">
        {/* Messages Container */}
        <Card className="flex-1 bg-[#161b22] border-[#30363d] p-6 overflow-y-auto mb-4 custom-scrollbar">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.sender === 'bot' ? 'bg-[#2EC866]' : 'bg-blue-500'
                }`}>
                  {message.sender === 'bot' ? (
                    <Bot className="size-5 text-black" />
                  ) : (
                    <User className="size-5 text-white" />
                  )}
                </div>
                <div className={`flex-1 ${message.sender === 'user' ? 'flex justify-end' : ''}`}>
                  <div className={`max-w-[80%] ${
                    message.sender === 'bot'
                      ? 'bg-[#0d1117] border border-[#30363d]'
                      : 'bg-[#2EC866] text-black'
                  } rounded-lg p-4`}>
                    <p className={`whitespace-pre-wrap ${
                      message.sender === 'bot' ? 'text-gray-300' : 'text-black'
                    }`}>
                      {message.text}
                    </p>
                    <p className={`text-xs mt-2 ${
                      message.sender === 'bot' ? 'text-gray-500' : 'text-black/70'
                    }`}>
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3">
                <div className="size-8 rounded-full bg-[#2EC866] flex items-center justify-center">
                  <Bot className="size-5 text-black" />
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
                  <div className="flex gap-1">
                    <div className="size-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="size-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="size-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="mb-4">
          <p className="text-gray-400 text-sm mb-2">Quick Actions:</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleSend(action)}
                className="border-[#30363d] text-gray-300 hover:bg-[#161b22] hover:border-[#2EC866]"
              >
                {action}
              </Button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="flex gap-2">
          <Input
            placeholder="Type your message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="bg-[#161b22] border-[#30363d] text-white placeholder:text-gray-500"
          />
          <Button
            onClick={() => handleSend()}
            disabled={!inputText.trim() && !isTyping}
            className="bg-[#2EC866] hover:bg-[#26a356] text-black"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}
