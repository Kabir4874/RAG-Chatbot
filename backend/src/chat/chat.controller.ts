import {
  Body,
  Controller,
  OnModuleInit,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ChatService } from './chat.service';
import { IngestBodyDto, IngestResult } from './dto/ingest.dto';
import { QueryBodyDto, QueryResult } from './dto/query.dto';

@ApiTags('Chat')
@Controller('chat')
export class ChatController implements OnModuleInit {
  constructor(private readonly chatService: ChatService) {}

  onModuleInit(): void {
    this.chatService.init();
    console.log('Chat Service Initialized');
  }

  @Post('query')
  @ApiOperation({
    summary: 'Query vector store with RAG chatbot',
    description:
      'Queries the vector store using RAG retrieval chain and generates an answer using LLM based on retrieved context.',
  })
  @ApiBody({ type: QueryBodyDto })
  @ApiResponse({
    status: 200,
    description: 'Query answered successfully with relevant sources.',
  })
  @ApiResponse({
    status: 400,
    description: 'Empty question or invalid parameters provided.',
  })
  async query(@Body() body: QueryBodyDto): Promise<QueryResult> {
    return this.chatService.query(body.question);
  }

  @Post('ingest')
  @ApiOperation({
    summary: 'Ingest text documents and PDF files into vector database',
    description:
      'Ingests raw text content and/or local PDF file paths into the memory vector store.',
  })
  @ApiBody({ type: IngestBodyDto })
  @ApiResponse({
    status: 201,
    description: 'Documents successfully processed and stored in vector store.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid body parameters provided.',
  })
  async ingest(@Body() body: IngestBodyDto): Promise<IngestResult> {
    return this.chatService.ingest(body);
  }

  @Post('upload')
  @ApiOperation({
    summary: 'Upload PDF files and ingest them into vector store',
    description:
      'Accepts single or multiple PDF files via multipart/form-data upload and ingests their content into the vector store.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'PDF documents to upload and ingest',
        },
      },
      required: ['files'],
    },
  })
  @ApiResponse({
    status: 201,
    description:
      'PDF files successfully uploaded and ingested into vector store.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid file format or no files uploaded.',
  })
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (file.mimetype === 'application/pdf') {
          callback(null, true);
        } else {
          callback(new Error('Only pdf files are allowed'), false);
        }
      },
    }),
  )
  async uploadAnIngest(@UploadedFiles() files: Express.Multer.File[]) {
    return this.chatService.handleFileUpload(files);
  }

  @Post()
  @ApiOperation({
    summary: 'Ask question to RAG chatbot',
    description:
      'Queries the vector store using RAG retrieval chain and returns AI-generated answer with context sources.',
  })
  @ApiBody({ type: QueryBodyDto })
  @ApiResponse({
    status: 201,
    description: 'Question successfully answered with context sources.',
  })
  @ApiResponse({
    status: 400,
    description: 'Empty question or invalid request body.',
  })
  async ask(@Body() body: QueryBodyDto): Promise<QueryResult> {
    return this.chatService.query(body.question);
  }
}
