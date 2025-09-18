// ai_emc/backend/src/apps/api/modules/space/dto/merge-contours.dto.ts
import { IsArray, IsUUID } from 'class-validator';

export class MergeContoursDto {
  @IsArray()
  @IsUUID('all', { each: true })
  contourIds: string[];
}