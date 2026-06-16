import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Sparkles, MessageCircle, HelpCircle, Eye, ChevronDown, CheckCircle, ChevronUp } from 'lucide-react';
import { UserProfile, ChatMessage, Citation } from '../types';

interface AdvisorChatProps {
  profile: UserProfile;
  symptoms: string[];
}

export default function AdvisorChat({ profile, symptoms }: AdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-greeting',
      sender: 'assistant',
      text: `Hello! I am your Pregnancy Nutrition Advisory Co-Pilot, grounded in the NHMRC Australian Dietary Guidelines and RANZCOG Clinical Protocols. 

I can help clarify specific dietary choices, calculate safe supplement quantities, or explain why some foods carry microbiological hazards (like Listeriosis risks in raw cheese). How can I support your prenatal journey today?`,
      timestamp: new Date().toLocaleTimeString(),
      thinkingSteps: ["Initializing Midwife Guideline Knowledge Base...", "Syncing trimester-specific guidelines targets..."]
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<string[]>([]);
  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);
  const [expandedThinkingId, setExpandedThinkingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'patient',
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString()
    };

    const updatedHistory = [...messages, userMessage];
    setMessages(updatedHistory);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/nutritionist-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          profile,
          symptoms
        }),
      });
      const data = await response.json();

      if (response.ok) {
        const assistantMessage: ChatMessage = {
          id: Math.random().toString(36).substr(2, 9),
          sender: 'assistant',
          text: data.text,
          timestamp: new Date().toLocaleTimeString(),
          citations: data.citations,
          thinkingSteps: data.thinkingSteps
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        alert('Failed to retrieve response: ' + data.error);
      }
    } catch (err) {
      console.error('Chat error:', err);
      alert('Network error connecting to midwife advisor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8E4DF] shadow-sm overflow-hidden flex flex-col h-[520px]" id="advisor-chat">
      {/* Header */}
      <div className="p-4 border-b border-[#E8E4DF] flex items-center gap-3 bg-[#FAF7F2]">
        <div className="p-2 rounded-full bg-[#FDF1EE] text-[#A67D71] shrink-0">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-serif text-[#4A5D54] font-medium text-sm">Grounded Advisory Assistant Chat</h3>
          <p className="font-sans text-[11px] text-[#8C8882]">Empathic patient portal grounded in NHMRC guidelines</p>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FCFAF7]">
        {messages.map((msg, index) => {
          const isUser = msg.sender === 'patient';
          const hasCitations = msg.citations && msg.citations.length > 0;
          const hasThinking = msg.thinkingSteps && msg.thinkingSteps.length > 0;
          const isThinkingExpanded = expandedThinkingId === msg.id;

          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[85%] flex gap-2.5 items-start">
                
                {!isUser && (
                  <div className="p-2 rounded-full bg-[#FDF1EE] text-[#A67D71] mt-1 shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}

                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className={`p-4 rounded-2xl text-sm font-sans leading-relaxed ${
                    isUser
                      ? 'bg-[#4A5D54] text-white rounded-tr-none'
                      : 'bg-white border border-[#E8E4DF] text-[#3D3B38] shadow-xs rounded-tl-none'
                  }`}>
                    {/* Render paragraphs cleanly */}
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Trust Accordion Stepper inline for transparency (Slide 16) */}
                    {hasThinking && (
                      <div className="mt-3 pt-2.5 border-t border-[#E8E4DF]">
                        <button
                          onClick={() => setExpandedThinkingId(isThinkingExpanded ? null : msg.id)}
                          className="text-[10px] text-[#8C8882] font-bold uppercase tracking-wide flex items-center gap-1 hover:text-[#3D3B38]"
                        >
                          {isThinkingExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          {isThinkingExpanded ? 'Hide Trust Evaluation Log' : 'Review Guideline Checkoff Logs'}
                        </button>
                        
                        {isThinkingExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-2 space-y-1 pl-1"
                          >
                            {msg.thinkingSteps?.map((step, sIdx) => (
                              <p key={sIdx} className="text-[9px] text-[#8C8882] font-mono flex items-start gap-1">
                                <span className="text-[#8DAA9D]">✓</span> {step}
                              </p>
                            ))}
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Why? Citation Accordion directly underneath bubble (Slide 18 pattern) */}
                  {hasCitations && (
                    <div className="flex flex-col gap-1 pl-1">
                      <div className="flex gap-2 items-center flex-wrap">
                        <span className="text-[10px] font-sans font-semibold text-[#8C8882]">Verify AI Claim:</span>
                        {msg.citations?.map((cit, cIdx) => (
                          <button
                            key={cit.id + cIdx}
                            onClick={() => setExpandedCitationId(expandedCitationId === cit.id ? null : cit.id)}
                            className="px-2 py-0.5 border border-[#F8E3DE] hover:bg-[#FDF1EE] rounded-full font-sans font-bold text-[9px] text-[#A67D71] bg-[#FDF1EE] flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <HelpCircle className="h-2.5 w-2.5" />
                            Why? [Ref {cIdx + 1}]
                          </button>
                        ))}
                      </div>

                      {/* Expanded Citation panel */}
                      <AnimatePresence>
                        {msg.citations?.map((cit, cIdx) => {
                          if (expandedCitationId !== cit.id) return null;
                          return (
                            <motion.div
                              key={'ex-' + cit.id + cIdx}
                              initial={{ opacity: 0, y: -5, height: 0 }}
                              animate={{ opacity: 1, y: 0, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden bg-[#FAF7F2] border border-[#E8E4DF] rounded-2xl p-3 mt-1.5 flex flex-col gap-1.5"
                            >
                              <div className="flex items-center justify-between text-[10px] font-sans font-bold text-[#A67D71] border-b border-[#E8E4DF] pb-1">
                                <span>Guideline: {cit.source}</span>
                                <span className="text-[#8DAA9D] font-mono uppercase tracking-wider">{cit.page}</span>
                              </div>
                              <p className="font-sans text-[11px] text-[#3D3B38] italic">
                                Referenced Fact: "{cit.claim}"
                              </p>
                              <div className="p-2.5 bg-white border border-[#E8E4DF] rounded-xl text-[#3D3B38] font-serif italic text-[10.5px]">
                                "{cit.exactExcerpts}"
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}

                  <span className="text-[9px] font-sans text-[#8C8882] pl-1">
                    {msg.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div className="p-2 rounded-full bg-[#EEF2F1] text-[#4A5D54] mt-1 shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                )}

              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-2 items-center">
              <div className="p-2 rounded-full bg-[#FDF1EE] text-[#A67D71] mt-1 shrink-0 animate-pulse">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="p-3 bg-white border border-[#E8E4DF] rounded-2xl rounded-tl-none font-sans text-sm text-[#8C8882] flex items-center gap-1.5 shadow-xs">
                <div className="flex gap-1">
                  <div className="h-1.5 w-1.5 bg-[#8C8882] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-1.5 w-1.5 bg-[#8C8882] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-1.5 w-1.5 bg-[#8C8882] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                Consulting verified evidence base...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-[#E8E4DF] bg-white flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={loading}
          placeholder="Ask a question (e.g. 'Can I consume coffee?' or 'Explain Folate needs')"
          className="flex-1 px-4 py-2 border border-[#E8E4DF] rounded-xl font-sans text-sm text-[#3D3B38] focus:outline-none focus:ring-1 focus:ring-[#8DAA9D] bg-[#F9F8F6]"
        />
        <button
          type="submit"
          disabled={loading || !inputText.trim()}
          className={`p-2.5 rounded-xl text-white flex items-center justify-center transition-colors cursor-pointer ${
            inputText.trim() && !loading
              ? 'bg-[#A67D71] hover:bg-[#8F665C]'
              : 'bg-[#F9F8F6] text-[#8C8882] border border-[#E8E4DF] cursor-not-allowed'
          }`}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
