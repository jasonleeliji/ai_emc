// ai_emc/backend/src/apps/api/modules/file/dto/confirm-upload.dto.ts
import { IsDate, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class ConfirmUploadDto {
  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  // Optional fields to link the file to a specific entity
  @IsString()
  @IsOptional()
  referenceType?: 'device' | 'survey' | 'drawing' | 'other';

  @IsUUID()
  @IsOptional()
  referenceId?: string;

  @IsDate()
  @IsOptional()
  @Type(() => Date)
  capturedAt?: Date;
  
  // The client should get these from the file object before uploading
  @IsString()
  @IsOptional()
  fileName?: string;
  
  @IsString()
  @IsOptional()
  fileType?: string;
}