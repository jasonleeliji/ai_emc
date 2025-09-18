// ai_emc/backend/src/modules/auth/dto/login-response.dto.ts

class UserLoginInfo {
  id: string;
  displayName: string;
  phone?: string;
  email?: string;
  roles: string[];
}

export class LoginResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserLoginInfo;
}