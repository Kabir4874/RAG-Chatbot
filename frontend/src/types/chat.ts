export interface Source {
  content: string;
  metadata: Record<string, any>;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  sources?: Source[];
  status?: 'sending' | 'error' | 'sent';
}

export interface IngestResponse {
  success: boolean;
  message: string;
  chunksAdded: number;
  documentsProcessed?: number;
  pdfsProcessed?: number;
  uploadedFiles?: string[];
}

export interface IngestTextDoc {
  content: string;
  meta?: Record<string, any>;
}
