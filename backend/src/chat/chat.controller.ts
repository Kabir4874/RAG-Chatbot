import { Controller, OnModuleInit } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController implements OnModuleInit {
  constructor(private readonly chatService: ChatService) {}

  async onModuleInit(): Promise<void> {
    await this.chatService.init();
    console.log('Chat Service Initialized');
  }
}
