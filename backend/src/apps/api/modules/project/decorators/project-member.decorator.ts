// ai_emc/backend/src/apps/api/modules/project/decorators/project-member.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { ProjectRole } from '../project-roles.enum';

export const PROJECT_ROLES_KEY = 'project_roles';
export const ProjectMember = (...roles: ProjectRole[]) => SetMetadata(PROJECT_ROLES_KEY, roles);