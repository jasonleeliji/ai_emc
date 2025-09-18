// ai_emc/backend/src/modules/auth/dto/user-summary.dto.ts

export class UserSummaryDto {
  id: string;
  displayName: string;
  phone?: string;
  email?: string;
  roles: string[];
  isActive: boolean;
  createdAt: Date;
}