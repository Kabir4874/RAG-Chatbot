import { RecursiveCharacterTextSplitter } from '@langchain/classic/text_splitter';
import { MemoryVectorStore } from '@langchain/classic/vectorstores/memory';
import { Document } from '@langchain/core/documents';
import { OllamaEmbeddings } from '@langchain/ollama';
import { ChatOpenAI } from '@langchain/openai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IngestBodyDto, IngestResult } from './dto/ingest.dto';
import { loadPdfAsDocuments } from './helper/pdf.loader';

@Injectable()
export class ChatService {
  private llm!: ChatOpenAI;
  private embeddings!: OllamaEmbeddings;
  private vectorStore!: MemoryVectorStore;
  constructor(private readonly configService: ConfigService) {}
  init(): void {
    this.llm = new ChatOpenAI({
      model: 'deepseek/deepseek-r1:free',
      apiKey: this.configService.get<string>('OPENROUTER_API_KEY'),
      configuration: { baseURL: 'https://openrouter.ai/api/v1' },
      temperature: 0,
    });

    //embeddings via ollama
    this.embeddings = new OllamaEmbeddings({
      model: 'mxbai-embed-large',
      baseUrl: 'http://127.0.0.1:11434',
    });

    //vector store (non-blocking so server startup is instant)
    MemoryVectorStore.fromTexts(
      ['Welcome to RAG Chatbot service!'],
      [{ id: 1 }],
      this.embeddings,
    )
      .then((vs) => {
        this.vectorStore = vs;
      })
      .catch((err) => {
        console.warn(
          'Warning: Vector store initialization deferred (Ollama embedding service offline):',
          (err as Error).message,
        );
      });
  }

  async ingest(body: IngestBodyDto): Promise<IngestResult> {
    const textDocs: Document[] = (body?.docs || []).map((d) => {
      const meta: Record<string, unknown> = d.meta ? { ...d.meta } : {};
      meta.source = typeof meta.source === 'string' ? meta.source : 'inline';
      return new Document({
        pageContent: d.content,
        metadata: meta,
      });
    });

    const pdfDocs: Document[] = [];
    for (const p of body?.pdfPaths || []) {
      const docs = await loadPdfAsDocuments(p);
      pdfDocs.push(...docs);
    }

    const allDocs = [...textDocs, ...pdfDocs];

    if (allDocs.length === 0) {
      return {
        success: false,
        message: 'No documents provided',
        chunksAdded: 0,
      };
    }

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 150,
      separators: ['\n\n', '\n', ' ', ''],
    });

    const splitDocs = await splitter.splitDocuments(allDocs);

    await this.vectorStore.addDocuments(splitDocs);

    return {
      success: true,
      message: 'Documents ingested',
      chunksAdded: splitDocs.length,
      documentsProcessed: allDocs.length,
      pdfsProcessed: (body?.pdfPaths || []).length,
    };
  }
}
