// ai_emc/backend/src/modules/auth/auth.controller.ts

import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginRequestDto } from './dto/login-request.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { RefreshRequestDto } from './dto/refresh-request.dto';
import { LogoutRequestDto } from './dto/logout-request.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ConflictException } from '@nestjs/common'; // Example of specific error handling
import { CreateUserDto } from './dto/create-user.dto';
import { UserSummaryDto } from './dto/user-summary.dto';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ status: 200, description: 'Login successful', type: LoginResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async login(@Body() dto: LoginRequestDto): Promise<LoginResponseDto> {
    return await this.authService.login(dto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully', type: LoginResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async refresh(@Body() dto: RefreshRequestDto): Promise<LoginResponseDto> {
    return await this.authService.refreshToken(dto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async logout(@Body() dto: LogoutRequestDto): Promise<{ message: string }> {
    // In a real implementation, we might get the token from the header or a cookie.
    // For now, we rely on the body as per the DTO.
    return await this.authService.logout(dto.refreshToken || '');
  }

  @Post('users')
  @Roles('admin') // Only users with the 'admin' role can access this
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiOperation({ summary: 'Create a new user (Admin only)' })
  @ApiResponse({ status: 201, description: 'User created successfully', type: UserSummaryDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden Resource' })
  @ApiResponse({ status: 409, description: 'Conflict (email/phone exists)' })
  public async createUser(@Body() dto: CreateUserDto): Promise<UserSummaryDto> {
    return await this.authService.createUser(dto);
  }
}