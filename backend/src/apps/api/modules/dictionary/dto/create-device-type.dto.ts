// ai_emc/backend/src/apps/api/modules/dictionary/dto/create-device-type.dto.ts
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateDeviceTypeDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  displayName: string;

  @IsObject()
  @IsOptional()
  schema?: any;
}