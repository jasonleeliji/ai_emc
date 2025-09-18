// ai_emc/backend/src/apps/api/modules/space/dto/parse-result.dto.ts
import { ContourDto } from './contour.dto';

export class ParseResultDto {
  status: 'uploaded' | 'parsing' | 'done' | 'failed';
  results: ContourDto[];
}