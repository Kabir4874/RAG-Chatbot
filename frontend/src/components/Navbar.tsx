import React from 'react';
import { Bot, ExternalLink, Database } from 'lucide-react';
import { BACKEND_URL } from '../config/env';

export const Navbar: React.FC = () => {
  return (
    <header className="glass-panel sticky top-0 z-50 border-b border-slate-200/80 px-6 py-3.5 shadow-sm bg-white/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 shadow-md shadow-indigo-500/20">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-800 bg-clip-text text-lg font-bold tracking-tight text-transparent">
              RAG Chatbot
            </h1>
            <p className="text-xs text-slate-500">Context-Aware AI Document Intelligence</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Swagger Link */}
          <a
            href={`${BACKEND_URL}/api/docs`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-indigo-600"
          >
            <Database className="h-3.5 w-3.5 text-indigo-300" />
            <span>Swagger API</span>
            <ExternalLink className="h-3 w-3 text-slate-300" />
          </a>
        </div>
      </div>
    </header>
  );
};
