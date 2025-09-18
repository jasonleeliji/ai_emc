// ai_emc/backend/src/modules/file/dto/create-upload-credentials.dto.ts
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateUploadCredentialsDto {
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @IsUUID()
  @IsNotEmpty()
  projectId: string;
}