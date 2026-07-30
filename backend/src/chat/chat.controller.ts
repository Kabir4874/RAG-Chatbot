import { Body, Controller, OnModuleInit, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { IngestBodyDto, IngestResult } from './dto/ingest.dto';

@ApiTags('Chat')
@Controller('chat')
export class ChatController implements OnModuleInit {
  constructor(private readonly chatService: ChatService) {}

  onModuleInit(): void {
    this.chatService.init();
    console.log('Chat Service Initialized');
  }

  @Post('ingest')
  @ApiOperation({
    summary: 'Ingest text documents and PDF files into vector database',
  })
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
}
