// ai_emc/backend/src/modules/auth/auth.service.ts

import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { LoginRequestDto } from './dto/login-request.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UserSummaryDto } from './dto/user-summary.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async login(dto: LoginRequestDto): Promise<LoginResponseDto> {
    // 1. 查找用户（手机号或邮箱）
    const user = await this.usersRepository.findOne({
      where: [{ email: dto.identifier }, { phone: dto.identifier }],
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 2. 验证密码
    const match = await bcrypt.compare(dto.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3. 生成 tokens
    const payload = { userId: user.id, roles: user.roles };
    const accessTokenTtl = this.configService.get<number>('JWT_ACCESS_TOKEN_TTL') || 900;

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: `${accessTokenTtl}s`,
    });

    // 7 days for refresh token
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(refreshTokenExpires.getDate() + 7);

    const refreshToken = crypto.randomBytes(40).toString('hex');
    await this.refreshTokenRepository.save({
      token: refreshToken,
      userId: user.id,
      expiresAt: refreshTokenExpires,
    });

    // 4. 返回
    return {
      accessToken,
      refreshToken,
      expiresIn: accessTokenTtl,
      user: {
        id: user.id,
        displayName: user.displayName,
        phone: user.phone,
        email: user.email,
        roles: user.roles,
      },
    };
  }

  public async refreshToken(token: string): Promise<LoginResponseDto> {
    const refreshTokenRecord = await this.refreshTokenRepository.findOne({
      where: { token },
      relations: ['user'],
    });

    if (
      !refreshTokenRecord ||
      refreshTokenRecord.revoked ||
      refreshTokenRecord.expiresAt < new Date()
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const { user } = refreshTokenRecord;
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User is inactive');
    }

    // Generate new access token
    const payload = { userId: user.id, roles: user.roles };
    const accessTokenTtl = this.configService.get<number>('JWT_ACCESS_TOKEN_TTL') || 900;
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: `${accessTokenTtl}s`,
    });

    return {
      accessToken,
      refreshToken: token, // As per doc, we are not rotating the refresh token for now
      expiresIn: accessTokenTtl,
      user: {
        id: user.id,
        displayName: user.displayName,
        phone: user.phone,
        email: user.email,
        roles: user.roles,
      },
    };
  }

  public async logout(token: string): Promise<{ message: string }> {
    const refreshTokenRecord = await this.refreshTokenRepository.findOneBy({ token });
    if (refreshTokenRecord) {
      refreshTokenRecord.revoked = true;
      await this.refreshTokenRepository.save(refreshTokenRecord);
    }
    return { message: 'Logged out successfully' };
  }

  public async createUser(dto: CreateUserDto): Promise<UserSummaryDto> {
    // 1. 检查唯一性
    if (dto.email) {
      const existingByEmail = await this.usersRepository.findOneBy({ email: dto.email });
      if (existingByEmail) {
        throw new ConflictException('Email already exists');
      }
    }
    if (dto.phone) {
      const existingByPhone = await this.usersRepository.findOneBy({ phone: dto.phone });
      if (existingByPhone) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // 2. 哈希密码
    let passwordHash: string;
    if (dto.password) {
      const salt = await bcrypt.genSalt();
      passwordHash = await bcrypt.hash(dto.password, salt);
    } else {
      // Handle passwordless creation if needed, e.g., generate a random one and send reset flow.
      // For now, we'll require a password if no reset flow is implemented.
      throw new Error('Password is required for user creation in this version.');
    }

    // 3. 创建并保存用户
    const newUser = this.usersRepository.create({
      displayName: dto.displayName,
      email: dto.email,
      phone: dto.phone,
      passwordHash,
      roles: dto.roles || [],
    });

    const savedUser = await this.usersRepository.save(newUser);

    // 4. 返回 DTO
    return {
      id: savedUser.id,
      displayName: savedUser.displayName,
      phone: savedUser.phone,
      email: savedUser.email,
      roles: savedUser.roles,
      isActive: savedUser.isActive,
      createdAt: savedUser.createdAt,
    };
  }
}