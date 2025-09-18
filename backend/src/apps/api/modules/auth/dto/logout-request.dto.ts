import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class LogoutRequestDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional() // As per doc: "optional if using cookie/session"
  refreshToken?: string;
}