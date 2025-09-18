// ai_emc/backend/src/apps/api/modules/project/guards/project-permission.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectMember } from '../entities/project-member.entity';
import { PROJECT_ROLES_KEY } from '../decorators/project-member.decorator';
import { ProjectRole } from '../project-roles.enum';

@Injectable()
export class ProjectPermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(ProjectMember)
    private readonly projectMemberRepo: Repository<ProjectMember>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<ProjectRole[]>(PROJECT_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new InternalServerErrorException('User not found on request. Ensure JwtAuthGuard is used first.');
    }

    // System admins have universal access
    if (user.roles?.includes('admin')) {
      return true;
    }

    // Extract projectId from either `id` or `projectId` route param
    const projectId = request.params.id || request.params.projectId;
    if (!projectId) {
      throw new InternalServerErrorException('No projectId found in request params.');
    }

    const member = await this.projectMemberRepo.findOneBy({
      projectId: projectId,
      userId: user.id,
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this project.');
    }

    // If the decorator is used but no roles are specified, just being a member is enough
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Check if the user's role is one of the required roles
    const hasPermission = requiredRoles.some((role) => member.projectRole === role);
    if (!hasPermission) {
      throw new ForbiddenException('You do not have the required role for this action.');
    }

    return true;
  }
}