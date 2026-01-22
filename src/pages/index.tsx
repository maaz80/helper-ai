'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Send, Bot, User, CircleDot, Sparkles } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import ReactMarkdown from 'react-markdown';
import { Poppins } from 'next/font/google';
import CodeBlock from '@/components/CodeBlock';
import MessageCopyButton from '@/components/MessageCopyButton';

const poppins = Poppins({ weight: ['400', '600'], subsets: ['latin'] });


export default function Home() {
  const { messages, input, setInput, sendMessage, isLoading, isTyping, isConnected } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const isLocked = isLoading || isTyping; //Input lock conditions
  const [isAutoScrollEnabled, setIsAutoScrollEnabled] = useState(true);

  const forceScrollToBottom = () => {
    setIsAutoScrollEnabled(true); 
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100); // Some delay for DOM update
  };

  const handleSendMessage = () => {
    if (!input.trim() || isLocked || !isConnected) return;
    sendMessage(); 
    forceScrollToBottom(); //Scroll to bottom when new message sent
  };

  // Manual Scroll Detection
  const handleScroll = () => {
    const container = chatContainerRef.current;
    if (container) {
      const { scrollHeight, scrollTop, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop <= clientHeight + 10;

      if (!isAtBottom) {
        setIsAutoScrollEnabled(false);
      } else {
        setIsAutoScrollEnabled(true);
      }
    }
  };

  // Auto-Scroll 
  useEffect(() => {
    if (isAutoScrollEnabled && (isLoading || isTyping)) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [messages, isLoading, isTyping, isAutoScrollEnabled]);

  // Enter button Logic 
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
      forceScrollToBottom();
    }
  };

  
  return (
    <div className={`flex flex-col h-screen bg-[#09090b] text-zinc-100 ${poppins.className}`}>

      {/* HEADER */}
      <header className="px-3 md:px-6 py-4 bg-[#09090b]/80 backdrop-blur-xl border-b border-zinc-800/50 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-zinc-800 p-2 rounded-xl ring-1 ring-white/10 shadow-lg"><Bot size={20} /></div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight">Helper AI</h1>
            <p className="text-[10px] text-zinc-500 font-medium tracking-widest uppercase">Powered by Google AI</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-medium border ${isConnected ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
          <CircleDot size={6} fill="currentColor" className={isConnected ? "animate-pulse" : ""} />
          {isConnected ? "ONLINE" : "OFFLINE"}
        </div>
      </header>
      
      {/* CHAT AREA */}
      <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 md:p-10 space-y-5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-4">
            <Sparkles className="w-10 h-10 opacity-20" />
            <p className="text-sm">Start a conversation...</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`flex flex-col gap-2 w-full max-w-208 mx-auto ${msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ring-1 ring-white/10 bg-zinc-800 shadow-xl">
              {msg.role === 'user' ? (
                <User size={18} className="text-zinc-400" />
              ) : (
                <Bot size={18} className="text-zinc-100" />
              )}
            </div>

            {/* Message Bubble */}
            <div className={`
              px-2 md:px-6 py-2 md:py-4 rounded-2xl shadow-2xl transition-all 
              w-fit max-w-[92%] md:max-w-[80%] overflow-hidden 
              ${msg.role === 'user'
                ? 'bg-zinc-800/50 text-zinc-200 border text-sm md:text-base border-zinc-700/50 ml-auto'
              : 'bg-zinc-900/40 border min-w-60 border-zinc-800/50 text-sm md:text-base text-zinc-300 mr-auto'
              }
            `}>

              {msg.role === 'ai' && !msg.content ? (
                <div className="space-y-3 py-2">
                  <div className="h-2 w-full bg-zinc-800 rounded-full animate-pulse"></div>
                  <div className="h-2 w-3/4 bg-zinc-800 rounded-full animate-pulse"></div>
                </div>
              ) : (
                <div className="prose prose-invert prose-zinc max-w-none wrap-break-word ">
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline ? (
                          <CodeBlock language={match ? match[1] : 'js'}>{String(children).replace(/\n$/, '')}</CodeBlock>
                        ) : (
                          <code className="bg-zinc-800 px-1.5 py-0.5 rounded text-blue-400 font-mono text-xs" {...props}>{children}</code>
                        );
                      }
                    }}
                  >
                    {msg.role === 'ai' ? (msg.displayedContent || '') : msg.content}
                  </ReactMarkdown>
                </div>
              )}
              {/* Copy user message */}
              <div className={`mt-1 md:mt-2 flex items-center gap-2 ${msg?.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
                <span className="text-[10px] opacity-30 font-mono tracking-tighter uppercase">{msg.timestamp}</span>
                {msg.role === 'user' && <MessageCopyButton content={msg.content} />}
              </div>
              
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} className="h-10" />
      </div>

      {/* INPUT AREA */}
      <div className="p-3 md:p-6 bg-[#09090b] border-t border-zinc-800/50 rounded-t-2xl">
        <div className="max-w-4xl mx-auto relative flex items-end gap-2 p-1 md:p-3 bg-zinc-900/30 border border-zinc-800/50 rounded-lg md:rounded-3xl focus-within:border-zinc-700 transition-all shadow-2xl shadow-blue-500/5">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="How can I help you?"
            disabled={!isConnected || isLocked}
            className="flex-1 bg-transparent border-none px-4 py-3 hide-scrollbar text-sm focus:ring-0 outline-none text-zinc-100 placeholder:text-zinc-600 resize-none max-h-40 leading-relaxed"
          />
          <button
            onClick={handleSendMessage}
            disabled={!isConnected || isLocked || !input.trim()}
            className="bg-zinc-100 cursor-pointer hover:bg-white disabled:bg-zinc-800/50 disabled:text-zinc-700 text-zinc-950 p-3 rounded-lg md:rounded-2xl transition-all mb-1 mr-1 shadow-md active:scale-90"
          >
            <Send size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}