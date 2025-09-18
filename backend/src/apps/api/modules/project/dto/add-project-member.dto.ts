// ai_emc/backend/src/modules/project/dto/add-project-member.dto.ts

import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class AddProjectMemberDto {
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  projectRole: string; // Should be validated against an enum or list later
}