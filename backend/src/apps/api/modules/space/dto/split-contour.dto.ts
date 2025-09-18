// ai_emc/backend/src/apps/api/modules/space/dto/split-contour.dto.ts
import { IsNotEmpty, IsObject } from 'class-validator';
import type { Geometry } from 'geojson';

export class SplitContourDto {
  @IsObject()
  @IsNotEmpty()
  splitGeometry: Geometry; // GeoJSON LineString or MultiLineString
}