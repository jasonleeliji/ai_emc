// ai_emc/backend/src/modules/project/dto/project.dto.ts

export class ProjectDto {
  id: string;
  name: string;
  clientName?: string;
  address?: string;
  createdAt: Date;
}