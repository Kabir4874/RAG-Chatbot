import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileCheck,
  Plus,
  Layers,
} from 'lucide-react';
import type { IngestResponse } from '../types/chat';

interface IngestPanelProps {
  onIngestSuccess?: (res: IngestResponse) => void;
}

export const IngestPanel: React.FC<IngestPanelProps> = ({ onIngestSuccess }) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'text'>('pdf');
  const [isUploading, setIsUploading] = useState(false);
  const [ingestStatus, setIngestStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // PDF upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Text ingest state
  const [textContent, setTextContent] = useState('');
  const [docSource, setDocSource] = useState('');

  // Stats tracking
  const [stats, setStats] = useState({
    totalChunks: 1, // seeded default
    filesIngested: [] as string[],
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).filter(
        (f) => f.type === 'application/pdf' || f.name.endsWith('.pdf')
      );
      setSelectedFiles(filesArray);
      setIngestStatus(null);
    }
  };

  const handlePdfSubmit = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setIngestStatus(null);

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/chat/upload', {
        method: 'POST',
        body: formData,
      });

      const data: IngestResponse = await res.json();

      if (res.ok && data.success) {
        setIngestStatus({
          type: 'success',
          message: `Ingested ${data.chunksAdded} chunks from ${selectedFiles.length} file(s)`,
        });
        setStats((prev) => ({
          totalChunks: prev.totalChunks + data.chunksAdded,
          filesIngested: [
            ...prev.filesIngested,
            ...selectedFiles.map((f) => f.name),
          ],
        }));
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (onIngestSuccess) onIngestSuccess(data);
      } else {
        setIngestStatus({
          type: 'error',
          message: data.message || 'Failed to process PDF upload.',
        });
      }
    } catch (err: any) {
      setIngestStatus({
        type: 'error',
        message: err.message || 'Error uploading files to server.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleTextSubmit = async () => {
    if (!textContent.trim()) return;

    setIsUploading(true);
    setIngestStatus(null);

    try {
      const res = await fetch('/api/chat/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docs: [
            {
              content: textContent,
              meta: docSource.trim() ? { source: docSource.trim() } : undefined,
            },
          ],
        }),
      });

      const data: IngestResponse = await res.json();

      if (res.ok && data.success) {
        setIngestStatus({
          type: 'success',
          message: `Ingested ${data.chunksAdded} chunks into knowledge base`,
        });
        setStats((prev) => ({
          totalChunks: prev.totalChunks + data.chunksAdded,
          filesIngested: [
            ...prev.filesIngested,
            docSource.trim() ? `Text: ${docSource}` : 'Inline Text Note',
          ],
        }));
        setTextContent('');
        setDocSource('');
        if (onIngestSuccess) onIngestSuccess(data);
      } else {
        setIngestStatus({
          type: 'error',
          message: data.message || 'Text ingestion failed.',
        });
      }
    } catch (err: any) {
      setIngestStatus({
        type: 'error',
        message: err.message || 'Error connecting to backend.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" />
            Knowledge Base Manager
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add documents to vector store for RAG indexing
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs border border-slate-200">
          <span className="text-slate-500 font-medium">Chunks:</span>
          <span className="font-bold text-indigo-600">{stats.totalChunks}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 my-4 rounded-xl bg-slate-100 p-1 border border-slate-200">
        <button
          onClick={() => setActiveTab('pdf')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'pdf'
              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          PDF Upload
        </button>
        <button
          onClick={() => setActiveTab('text')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'text'
              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <FileCode className="h-3.5 w-3.5" />
          Raw Text
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 flex flex-col justify-between space-y-4">
        {activeTab === 'pdf' ? (
          <div className="space-y-3">
            {/* Drag & Drop Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition-all hover:border-indigo-500 hover:bg-slate-50 cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 group-hover:scale-110 transition-transform">
                <Upload className="h-6 w-6" />
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-800">
                Click to browse or drop PDF files here
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Only .pdf documents are supported</p>
            </div>

            {/* Selected File list */}
            {selectedFiles.length > 0 && (
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {selectedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs border border-slate-200"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCheck className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                      <span className="truncate font-medium text-slate-700">{file.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handlePdfSubmit}
              disabled={selectedFiles.length === 0 || isUploading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing PDF...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Ingest {selectedFiles.length} File(s)
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Optional Source / Metadata Tag
              </label>
              <input
                type="text"
                value={docSource}
                onChange={(e) => setDocSource(e.target.value)}
                placeholder="e.g. system-architecture-v1"
                className="w-full glass-input rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Document Content
              </label>
              <textarea
                rows={5}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste text notes, documentation, or code snippets here..."
                className="w-full glass-input rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={handleTextSubmit}
              disabled={!textContent.trim() || isUploading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Embedding Text...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Ingest Text Document
                </>
              )}
            </button>
          </div>
        )}

        {/* Status Alert Banner */}
        {ingestStatus && (
          <div
            className={`flex items-center gap-2 rounded-xl p-3 text-xs border ${
              ingestStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {ingestStatus.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
            )}
            <span className="font-medium">{ingestStatus.message}</span>
          </div>
        )}

        {/* Ingested History List */}
        {stats.filesIngested.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-500 mb-2">
              Ingested Sources ({stats.filesIngested.length})
            </p>
            <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
              {stats.filesIngested.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200"
                >
                  <FileText className="h-3 w-3 text-indigo-600" />
                  <span className="truncate font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
