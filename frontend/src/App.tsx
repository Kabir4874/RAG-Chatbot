import React, { useState, useRef, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { IngestPanel } from './components/IngestPanel';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import type { Message } from './types/chat';
import { Bot, Sparkles, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Hello! I am your RAG Knowledge Chatbot. Upload your PDF files or add text documents to get started!',
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (question: string) => {
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: question,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: data.answer || 'No answer generated.',
          timestamp: new Date(),
          sources: data.sources || [],
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const errorMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `⚠️ **Error**: ${data.message || 'Failed to fetch answer from backend.'}`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      }
    } catch (err: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: `⚠️ **Network Error**: Unable to reach backend server (${err.message}).`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'assistant',
        text: 'Chat history cleared. How can I assist you with your knowledge base today?',
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Knowledge Base & Ingestion */}
        <aside className="lg:col-span-4 w-full h-[calc(100vh-6.5rem)] sticky top-24">
          <IngestPanel />
        </aside>

        {/* Right Main Pane: Interactive Chat Conversation */}
        <section className="lg:col-span-8 w-full flex flex-col h-[calc(100vh-6.5rem)] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Chat Pane Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 border border-indigo-200">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Assistant Conversation
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                    Active RAG Chain
                  </span>
                </h2>
                <p className="text-[11px] text-slate-500">
                  Retrieves context from in-memory vector store
                </p>
              </div>
            </div>

            <button
              onClick={handleClearChat}
              className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 border border-slate-200 shadow-2xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {isLoading && (
              <div className="flex items-center gap-3 px-4 py-3 text-xs text-indigo-600 font-semibold animate-pulse">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 border border-indigo-200">
                  <Sparkles className="h-3.5 w-3.5 animate-spin" />
                </div>
                <span>Retrieving context & generating answer...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </section>
      </main>
    </div>
  );
};

export default App;
