// ai_emc/backend/src/modules/project/project.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { User } from '../auth/entities/user.entity';
import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project-member.entity';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { ProjectPermissionGuard } from './guards/project-permission.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, ProjectMember, User]),
    AuthModule, // Import AuthModule to use its providers, like User entity
  ],
  controllers: [ProjectController],
  providers: [ProjectService, ProjectPermissionGuard],
})
export class ProjectModule {}