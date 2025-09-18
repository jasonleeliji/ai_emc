// ai_emc/backend/src/modules/project/dto/project-detail.dto.ts

import { ProjectMemberDto } from './project-member.dto';

export class ProjectDetailDto {
  id: string;
  name: string;
  clientName?: string;
  address?: string;
  metadata?: any;
  isActive: boolean;
  createdAt: Date;
  members: ProjectMemberDto[];
}