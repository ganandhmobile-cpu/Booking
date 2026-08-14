import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Phone, 
  MapPin, 
  Clock, 
  Bot, 
  User, 
  Maximize2, 
  Minimize2, 
  Check, 
  Copy, 
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { ChatMessage } from '../types';
import { HOTEL_CONTACT } from '../data/hotelData';

interface GuestSupportChatProps {
  isOpen: boolean;
  onToggle: () => void;
  onOpenBooking: () => void;
}

export const GuestSupportChat: React.FC<GuestSupportChatProps> = ({
  isOpen,
  onToggle,
  onOpenBooking
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'concierge',
      text: 'Vanakkam & Welcome to Hotel Natanya, Thanjavur! 🪔 I am Natanya AI Concierge. How may I assist you today with room availability, Brihadeeswara Temple timings, or dining at Aura Restaurant?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickActions: [
        'How far is Big Temple?',
        'What are the check-in timings?',
        'Do you have Temple View suites?',
        'Airport transfer from Trichy',
        'Recommend dining at Aura'
      ]
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    try {
      // Send chat history for context
      const chatHistory = messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text
      }));

      const res = await fetch('/api/concierge/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: chatHistory
        })
      });

      const data = await res.json();
      if (data.success) {
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'concierge',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          quickActions: data.suggestedActions
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        throw new Error(data.message || 'Error communicating with concierge.');
      }
    } catch (e: any) {
      const fallbackMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'concierge',
        text: `Our front desk team is also available 24/7. You can reach our manager directly at ${HOTEL_CONTACT.phones[0]} or email ${HOTEL_CONTACT.emails.primary}. How else may I assist you with your booking?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        quickActions: ['Book Room Online', 'Call Front Desk']
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* Floating Chat Trigger Button (When Closed) */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-[#5A5A40] hover:bg-[#4E4E38] text-[#FAF9F6] font-bold text-sm rounded-full shadow-2xl border border-[#D4A373]/40 transition-all transform hover:scale-105 active:scale-95 group"
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#D4A373] border-2 border-[#2D2D22] rounded-full animate-ping"></span>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#D4A373] border-2 border-[#2D2D22] rounded-full"></span>
          </div>
          <span className="hidden sm:inline">24/7 Guest Concierge AI</span>
          <span className="sm:hidden">Concierge</span>
        </button>
      )}

      {/* Interactive Chat Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-full sm:w-[420px] max-w-[calc(100vw-32px)] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-[#E5E2D9] flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-[#38382A] text-[#FAF9F6] px-5 py-4 border-b border-[#5A5A40] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-[#FAF9F6] border border-[#D4A373]/40 flex items-center justify-center font-bold font-serif shadow-sm">
                  N
                </div>
                <span className="w-2.5 h-2.5 bg-[#D4A373] border-2 border-[#38382A] rounded-full absolute -bottom-0.5 -right-0.5"></span>
              </div>
              <div>
                <h4 className="font-serif text-sm font-bold text-[#FAF9F6] flex items-center gap-1.5">
                  <span>Natanya Guest Concierge</span>
                  <span className="text-[9px] bg-[#5A5A40] text-[#D4A373] border border-[#D4A373]/40 px-1.5 py-0.2 rounded font-sans uppercase">
                    AI Active
                  </span>
                </h4>
                <p className="text-[11px] text-[#E5E2D9]/80">Live assistance for stay, temple & dining</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={onToggle}
                className="p-1.5 text-[#E5E2D9] hover:text-white hover:bg-[#5A5A40] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Contact Bar */}
          <div className="bg-[#2D2D22] px-4 py-2 flex items-center justify-between text-[11px] text-[#E5E2D9] border-b border-[#3D3D30]">
            <div className="flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-[#D4A373]" />
              <span>Desk: {HOTEL_CONTACT.phones[0]}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-[#D4A373]" />
              <span>2.5km to Big Temple</span>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed relative group shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#5A5A40] text-[#FAF9F6] rounded-br-none'
                      : 'bg-white text-[#2D2D2A] border border-[#E5E2D9] rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  <div className="flex items-center justify-between gap-2 mt-1.5 pt-1 border-t border-[#E5E2D9]/40 text-[10px] text-[#7A7A72]">
                    <span className={msg.sender === 'user' ? 'text-[#FAF9F6]/80' : 'text-[#7A7A72]'}>{msg.timestamp}</span>
                    {msg.sender === 'concierge' && (
                      <button
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        className="opacity-0 group-hover:opacity-100 text-[#7A7A72] hover:text-[#5A5A40] transition-opacity"
                        title="Copy answer"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-[#5A5A40]" /> : <Copy className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Action Suggestions from Bot */}
                {msg.quickActions && msg.quickActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                    {msg.quickActions.map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (action.includes('Book') || action.includes('Reserve')) {
                            onOpenBooking();
                          } else {
                            handleSendMessage(action);
                          }
                        }}
                        className="px-2.5 py-1 bg-white hover:bg-[#F5F2ED] text-[#2D2D2A] hover:text-[#5A5A40] border border-[#E5E2D9] hover:border-[#5A5A40] rounded-full text-[11px] font-medium transition-colors shadow-sm"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-[#7A7A72] bg-white p-3 rounded-2xl rounded-bl-none border border-[#E5E2D9] w-28 shadow-sm">
                <span className="w-2 h-2 bg-[#5A5A40] rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-[#5A5A40] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-[#5A5A40] rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 bg-white border-t border-[#E5E2D9]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about rooms, temple tours, check-in..."
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2D9] rounded-xl text-xs text-[#2D2D2A] focus:outline-none focus:border-[#5A5A40] font-medium"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isTyping}
                className="p-2.5 bg-[#D4A373] hover:bg-[#C39262] disabled:opacity-40 text-white rounded-xl font-bold transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
