// ai_emc/backend/src/apps/api/modules/device/dto/device.dto.ts
import { Point } from 'geojson';

export class DeviceDto {
  id: string;
  projectId: string;
  deviceTypeId: string;
  roomId?: string;
  position?: Point;
  serialNo?: string;
  model?: string;
  vendor?: string;
  params?: any;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}