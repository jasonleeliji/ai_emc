import { IsNotEmpty, MinLength } from 'class-validator';

export class LoginRequestDto {
  @IsNotEmpty()
  identifier: string;

  @IsNotEmpty()
  @MinLength(8)
  password: string;
}