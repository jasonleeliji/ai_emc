// ai_emc/backend/src/apps/api/modules/survey/survey.controller.ts
import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSurveyTaskDto } from './dto/create-survey-task.dto';
import { SurveyTaskDto } from './dto/survey-task.dto';
import { SurveyService } from './survey.service';

@ApiTags('Survey / Task')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/survey-tasks')
export class SurveyController {
  constructor(private readonly surveyService: SurveyService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new survey task for a project' })
  async createTask(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateSurveyTaskDto,
    @Req() req,
  ): Promise<SurveyTaskDto> {
    return this.surveyService.createTask(projectId, req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all survey tasks for a project' })
  async listTasks(
      @Param('projectId', ParseUUIDPipe) projectId: string,
  ): Promise<SurveyTaskDto[]> {
      return this.surveyService.findTasksByProject(projectId);
  }

  @Get(':taskId')
  @ApiOperation({ summary: 'Get details of a specific survey task' })
  async getTask(
    @Param('taskId', ParseUUIDPipe) taskId: string,
  ): Promise<SurveyTaskDto> {
    // Note: In a real app, we should also validate that taskId belongs to projectId
    return this.surveyService.findTaskById(taskId);
  }
}