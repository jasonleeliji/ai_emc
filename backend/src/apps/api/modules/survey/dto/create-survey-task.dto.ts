// ai_emc/backend/src/apps/api/modules/survey/dto/create-survey-task.dto.ts
import { IsArray, IsDate, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSurveyTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  scope?: any;

  @IsArray()
  @IsUUID('all', { each: true })
  @IsOptional()
  assignedTo?: string[];

  @IsDate()
  @IsOptional()
  dueAt?: Date;
}