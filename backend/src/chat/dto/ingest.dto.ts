import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class IngestDocDto {
  @ApiProperty({
    description: 'Raw text content of the document to ingest',
    example:
      'NestJS is a progressive Node.js framework for building efficient server-side applications.',
  })
  @IsString()
  content: string;

  @ApiPropertyOptional({
    description: 'Optional key-value metadata associated with the document',
    example: { source: 'documentation', author: 'NestJS' },
  })
  @IsOptional()
  @IsObject()
  meta?: Record<string, any>;
}

export class IngestBodyDto {
  @ApiPropertyOptional({
    description: 'Array of text documents to ingest into the vector store',
    type: [IngestDocDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IngestDocDto)
  docs?: IngestDocDto[];

  @ApiPropertyOptional({
    description: 'Array of local PDF file paths to load and ingest',
    type: [String],
    example: ['/path/to/document.pdf'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  pdfPaths?: string[];
}

export interface IngestResult {
  success: boolean;
  message: string;
  chunksAdded: number;
  documentsProcessed?: number;
  pdfsProcessed?: number;
}
