// ai_emc/backend/src/modules/project/project.controller.ts

import { Controller, Post, Body, UseGuards, Req, Param, ParseUUIDPipe, HttpCode, Get, Put, Delete } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectDto } from './dto/project.dto';
import { ProjectService } from './project.service';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectDetailDto } from './dto/project-detail.dto';
import { ProjectPermissionGuard } from './guards/project-permission.guard';
import { ProjectMember } from './decorators/project-member.decorator';
import { ProjectRole } from './project-roles.enum';

@ApiTags('Project')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({ status: 201, description: 'Project created successfully', type: ProjectDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async createProject(
    @Body() dto: CreateProjectDto,
    @Req() req,
  ): Promise<ProjectDto> {
    const creatorId = req.user.id;
    return await this.projectService.createProject(dto, creatorId);
  }

  @Post(':id/members')
  @HttpCode(204)
  @ApiOperation({ summary: 'Add a member to a project (Manager only)' })
  @UseGuards(ProjectPermissionGuard)
  @ProjectMember(ProjectRole.Manager)
  @ApiResponse({ status: 204, description: 'Member added successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project or User not found' })
  @ApiResponse({ status: 409, description: 'User is already a member' })
  public async addProjectMember(
    @Param('id', ParseUUIDPipe) projectId: string,
    @Body() dto: AddProjectMemberDto,
    @Req() req,
  ): Promise<void> {
    const adderId = req.user.id;
    return await this.projectService.addProjectMember(projectId, dto, adderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project details by ID (Any member)' })
  @UseGuards(ProjectPermissionGuard)
  @ProjectMember()
  @ApiResponse({ status: 200, description: 'Project details', type: ProjectDetailDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  public async getProjectById(
    @Param('id', ParseUUIDPipe) projectId: string,
  ): Promise<ProjectDetailDto> {
    return await this.projectService.getProjectById(projectId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a project (Manager only)' })
  @UseGuards(ProjectPermissionGuard)
  @ProjectMember(ProjectRole.Manager)
  @ApiResponse({ status: 200, description: 'Project updated successfully', type: ProjectDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  public async updateProject(
    @Param('id', ParseUUIDPipe) projectId: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    return await this.projectService.updateProject(projectId, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Soft delete a project (Manager only)' })
  @UseGuards(ProjectPermissionGuard)
  @ProjectMember(ProjectRole.Manager)
  @ApiResponse({ status: 204, description: 'Project deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  public async softDeleteProject(
    @Param('id', ParseUUIDPipe) projectId: string,
  ): Promise<void> {
    return await this.projectService.softDeleteProject(projectId);
  }
}