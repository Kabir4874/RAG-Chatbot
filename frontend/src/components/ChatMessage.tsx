import React, { useState } from 'react';
import { Bot, User, ChevronDown, ChevronUp, FileText, Database } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { Message } from '../types/chat';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const [showSources, setShowSources] = useState(false);

  return (
    <div
      className={`flex gap-3 px-4 py-3.5 transition-colors ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {!isUser && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-md">
          <Bot className="h-4 w-4 text-white" />
        </div>
      )}

      <div
        className={`max-w-[85%] space-y-2 rounded-2xl p-4 shadow-sm ${
          isUser
            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-tr-none'
            : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-none'
        }`}
      >
        {/* Author / Timestamp */}
        <div className="flex items-center justify-between gap-4 text-[11px] opacity-70">
          <span className="font-bold">{isUser ? 'You' : 'RAG Assistant'}</span>
          <span className="font-mono">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        {/* Message Content */}
        <div className={`text-sm leading-relaxed ${isUser ? 'prose-invert' : 'prose-light'} max-w-none`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.text}</p>
          ) : (
            <ReactMarkdown>{message.text}</ReactMarkdown>
          )}
        </div>

        {/* Context Sources Accordion */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{message.sources.length} Retrieved Context Source(s)</span>
              {showSources ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showSources && (
              <div className="mt-2.5 space-y-2 max-h-60 overflow-y-auto pr-1">
                {message.sources.map((src, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1.5 text-indigo-600 font-bold">
                        <FileText className="h-3 w-3" />
                        Chunk #{i + 1}
                      </span>
                      {src.metadata?.source && (
                        <span className="rounded bg-white px-2 py-0.5 text-slate-700 border border-slate-200 font-sans">
                          {String(src.metadata.source)}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/80 whitespace-pre-wrap leading-normal font-sans shadow-2xs">
                      {src.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 border border-slate-300 shadow-sm">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};
