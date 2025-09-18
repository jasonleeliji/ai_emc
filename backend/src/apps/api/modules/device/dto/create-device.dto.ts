// ai_emc/backend/src/apps/api/modules/device/dto/create-device.dto.ts
import { Type } from 'class-transformer';
import { IsArray, IsDate, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import type { Point } from 'geojson';

class AttachmentDto {
  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @IsString()
  @IsNotEmpty()
  type: string;
}

export class CreateDeviceDto {
  @IsUUID()
  @IsNotEmpty()
  deviceTypeId: string;

  @IsUUID()
  @IsOptional()
  roomId?: string;

  @IsObject()
  @IsOptional()
  position?: Point; // GeoJSON Point

  @IsString()
  @IsOptional()
  serialNo?: string;

  @IsString()
  @IsOptional()
  model?: string;

  @IsString()
  @IsOptional()
  vendor?: string;

  @IsObject()
  @IsOptional()
  params?: any;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}