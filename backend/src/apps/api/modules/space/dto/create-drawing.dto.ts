// ai_emc/backend/src/modules/space/dto/create-drawing.dto.ts
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateDrawingDto {
  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @IsString()
  @IsNotEmpty()
  fileName: string;

  @IsString()
  @IsNotEmpty()
  buildingName: string;

  @IsString()
  @IsNotEmpty()
  floorName: string;

  @IsString()
  @Matches(/\b(dwg|dxf)\b/, { message: 'fileType must be either dwg or dxf' })
  fileType: 'dwg' | 'dxf';
}