// ai_emc/backend/src/apps/api/modules/space/dto/verify-contour.dto.ts
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyContourDto {
  @IsString()
  @IsNotEmpty()
  roomCode: string;

  @IsString()
  @IsNotEmpty()
  roomName: string;
}