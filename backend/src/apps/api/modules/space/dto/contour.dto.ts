// ai_emc/backend/src/apps/api/modules/space/dto/contour.dto.ts
import { Geometry } from 'geojson';

export class ContourDto {
  id: string;
  drawingId: string;
  geom: Geometry; // GeoJSON format
  suggestedLabel?: string;
  confidenceScore: number;
  verified: boolean;
  roomCode?: string;
  roomName?: string;
}