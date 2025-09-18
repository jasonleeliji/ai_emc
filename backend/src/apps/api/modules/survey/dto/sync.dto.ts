// ai_emc/backend/src/apps/api/modules/survey/dto/sync.dto.ts
import { Type } from 'class-transformer';
import { IsArray, IsDate, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { CreateDeviceDto } from '../../device/dto/create-device.dto';

class SyncRecordDto {
  @IsUUID()
  @IsNotEmpty()
  clientRecordId: string;

  @IsUUID()
  @IsNotEmpty()
  taskId: string;

  @IsUUID()
  @IsNotEmpty()
  projectId: string; // Required for routing and validation

  @IsUUID()
  @IsOptional()
  roomId?: string;

  @IsUUID()
  @IsOptional()
  deviceId?: string; // The client MUST provide a deviceId now.

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateDeviceDto)
  deviceCreation?: CreateDeviceDto;

  @IsObject()
  @IsOptional()
  rawPayload?: any; // Temporary survey notes, no longer tied to a form schema

  @IsArray()
  @IsOptional()
  attachments?: any[];

  @IsDate()
  @Type(() => Date)
  submittedAt: Date;
}

export class SyncRequestDto {
  @IsUUID()
  @IsNotEmpty()
  clientId: string; // device/client UUID

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SyncRecordDto)
  records: SyncRecordDto[];
}

class RejectedRecord {
  clientRecordId: string;
  reason: string;
}

export class SyncResponseDto {
  accepted: string[];
  rejected: RejectedRecord[];
}