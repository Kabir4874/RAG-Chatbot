import { createStuffDocumentsChain } from '@langchain/classic/chains/combine_documents';
import { createRetrievalChain } from '@langchain/classic/chains/retrieval';
import { RecursiveCharacterTextSplitter } from '@langchain/classic/text_splitter';
import { MemoryVectorStore } from '@langchain/classic/vectorstores/memory';
import { Document } from '@langchain/core/documents';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { OllamaEmbeddings } from '@langchain/ollama';
import { ChatOpenAI } from '@langchain/openai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IngestBodyDto, IngestResult } from './dto/ingest.dto';
import { QueryResult } from './dto/query.dto';
import { loadPdfAsDocuments } from './helper/pdf.loader';

@Injectable()
export class ChatService {
  private llm!: ChatOpenAI;
  private embeddings!: OllamaEmbeddings;
  private vectorStore!: MemoryVectorStore;
  constructor(private readonly configService: ConfigService) {}

  init(): void {
    this.llm = new ChatOpenAI({
      model: 'deepseek/deepseek-r1',
      apiKey: this.configService.get<string>('OPENROUTER_API_KEY'),
      configuration: { baseURL: 'https://openrouter.ai/api/v1' },
      temperature: 0,
    });

    this.embeddings = new OllamaEmbeddings({
      model: 'mxbai-embed-large',
      baseUrl: 'http://127.0.0.1:11434',
    });

    this.vectorStore = new MemoryVectorStore(this.embeddings);
  }

  private getVectorStore(): MemoryVectorStore {
    if (!this.vectorStore) {
      if (!this.embeddings) {
        this.embeddings = new OllamaEmbeddings({
          model: 'mxbai-embed-large',
          baseUrl: 'http://127.0.0.1:11434',
        });
      }
      this.vectorStore = new MemoryVectorStore(this.embeddings);
    }
    return this.vectorStore;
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

    await this.getVectorStore().addDocuments(splitDocs);

    return {
      success: true,
      message: 'Documents ingested',
      chunksAdded: splitDocs.length,
      documentsProcessed: allDocs.length,
      pdfsProcessed: (body?.pdfPaths || []).length,
    };
  }

  async handleFileUpload(files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      return {
        success: false,
        message: 'No files uploaded',
        chunksAdded: 0,
      };
    }

    const filePaths = files.map((file) => file.path);

    const result = await this.ingest({ pdfPaths: filePaths });
    return {
      ...result,
      uploadedFiles: files.map((f) => f.originalname),
    };
  }

  async query(question: string): Promise<QueryResult> {
    if (!question?.trim()) {
      return {
        success: false,
        message: 'Question cannot be empty',
        answer: '',
        sources: [],
      };
    }

    const retriever = this.getVectorStore().asRetriever({
      k: 4,
      searchType: 'similarity',
    });

    const prompt = ChatPromptTemplate.fromTemplate(`
Answer the user's question using only the context provided below. If you do not know the answer based on the context, state clearly that the answer is not present in the provided context.

<context>
{context}
</context>

Question: {input}
Answer:
`);

    const combineDocsChain = await createStuffDocumentsChain({
      llm: this.llm,
      prompt,
    });

    const ragChain = await createRetrievalChain({
      retriever,
      combineDocsChain,
    });

    const response = await ragChain.invoke({ input: question });

    const sources = (response.context || []).map((doc) => ({
      content: doc.pageContent,
      metadata: doc.metadata,
    }));

    return {
      success: true,
      message: 'Query executed successfully',
      answer: response.answer,
      sources,
    };
  }
}
