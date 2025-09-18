// ai_emc/backend/src/modules/project/project.service.ts

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectDto } from './dto/project.dto';
import { Project } from './entities/project.entity';
import { ProjectMember } from './entities/project-member.entity';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectDetailDto } from './dto/project-detail.dto';
import { ProjectMemberDto } from './dto/project-member.dto';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(ProjectMember)
    private readonly projectMemberRepository: Repository<ProjectMember>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  public async createProject(
    dto: CreateProjectDto,
    creatorId: string,
  ): Promise<ProjectDto> {
    // Step 1: Create the project entity
    const project = this.projectRepository.create({
      ...dto,
      createdBy: creatorId,
    });
    const savedProject = await this.projectRepository.save(project);

    // Step 2: Add the creator as the 'project_manager'
    const initialMember = this.projectMemberRepository.create({
      projectId: savedProject.id,
      userId: creatorId,
      projectRole: 'project_manager',
      addedBy: creatorId,
    });
    await this.projectMemberRepository.save(initialMember);

    // Step 3: Return the response DTO
    return {
      id: savedProject.id,
      name: savedProject.name,
      clientName: savedProject.clientName,
      address: savedProject.address,
      createdAt: savedProject.createdAt,
    };
  }

  public async addProjectMember(
    projectId: string,
    dto: AddProjectMemberDto,
    adderId: string,
  ): Promise<void> {
    // Validate user and project exist
    const userExists = await this.userRepository.findOneBy({ id: dto.userId });
    if (!userExists) {
      throw new NotFoundException(`User with ID ${dto.userId} not found`);
    }

    const projectExists = await this.projectRepository.findOneBy({ id: projectId });
    if (!projectExists) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if member already exists
    const memberExists = await this.projectMemberRepository.findOneBy({
      projectId: projectId,
      userId: dto.userId,
    });
    if (memberExists) {
      throw new ConflictException('User is already a member of this project');
    }

    // Create and save the new member
    const newMember = this.projectMemberRepository.create({
      projectId: projectId,
      userId: dto.userId,
      projectRole: dto.projectRole,
      addedBy: adderId,
    });
    await this.projectMemberRepository.save(newMember);
  }

  public async getProjectById(projectId: string): Promise<ProjectDetailDto> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: ['members', 'members.user'], // Eagerly load members and their user details
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Map entities to DTOs
    const memberDtos = project.members.map((member) => ({
      id: member.id,
      userId: member.userId,
      displayName: member.user.displayName, // Assumes user relation is loaded
      projectRole: member.projectRole,
    }));

    return {
      id: project.id,
      name: project.name,
      clientName: project.clientName,
      address: project.address,
      metadata: project.metadata,
      isActive: project.isActive,
      createdAt: project.createdAt,
      members: memberDtos,
    };
  }

  public async updateProject(
    projectId: string,
    dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    const project = await this.projectRepository.findOneBy({ id: projectId });
    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Update properties
    Object.assign(project, dto);
    const updatedProject = await this.projectRepository.save(project);

    return {
      id: updatedProject.id,
      name: updatedProject.name,
      clientName: updatedProject.clientName,
      address: updatedProject.address,
      createdAt: updatedProject.createdAt,
    };
  }

  public async softDeleteProject(projectId: string): Promise<void> {
    const project = await this.projectRepository.findOneBy({ id: projectId });
    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    project.isActive = false;
    await this.projectRepository.save(project);
  }
}