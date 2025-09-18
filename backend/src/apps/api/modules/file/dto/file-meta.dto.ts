// ai_emc/backend/src/apps/api/modules/file/dto/file-meta.dto.ts
export class FileMetaDto {
  id: string;
  fileKey: string;
  projectId?: string;
  referenceType?: string;
  referenceId?: string;
  createdAt: Date;
}