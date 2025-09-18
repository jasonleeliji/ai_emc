// ai_emc/backend/src/apps/api/modules/survey/dto/survey-task.dto.ts
export class SurveyTaskDto {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  scope?: any;
  status: string;
  createdBy: string;
  assignedTo?: string[];
  createdAt: Date;
  updatedAt: Date;
}