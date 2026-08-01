import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class QueryBodyDto {
  @ApiProperty({
    description: 'Question to query the vector store / RAG chatbot with',
    example: 'What is NestJS?',
  })
  @IsString()
  @IsNotEmpty()
  question: string;
}

export interface QueryResult {
  success: boolean;
  message: string;
  answer: string;
  sources: Array<{
    content: string;
    metadata: Record<string, any>;
  }>;
}
