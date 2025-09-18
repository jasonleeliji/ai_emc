// ai_emc/backend/src/modules/file/file.controller.ts

import { Body, Controller, Post, UseGuards, HttpCode, HttpStatus, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateUploadCredentialsDto } from './dto/create-upload-credentials.dto';
import { UploadCredentialsDto } from './dto/upload-credentials.dto';
import { FileService } from './file.service';
import { ConfirmUploadDto } from './dto/confirm-upload.dto';
import { FileMetaDto } from './dto/file-meta.dto';

@ApiTags('File')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('credentials')
  @HttpCode(HttpStatus.OK) // Using OK for this, as we are not creating a resource on the server itself
  @ApiOperation({ summary: 'Get temporary credentials for file upload to OSS' })
  @ApiResponse({
    status: 200,
    description: 'STS credentials created successfully',
    type: UploadCredentialsDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async getUploadCredentials(
    @Body() dto: CreateUploadCredentialsDto,
  ): Promise<UploadCredentialsDto> {
    return await this.fileService.createUploadCredentials(dto);
  }

  @Post('confirm')
  @ApiOperation({ summary: 'Confirm a file upload and save its metadata' })
  @ApiResponse({
    status: 201,
    description: 'File metadata saved successfully',
    type: FileMetaDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  public async confirmUpload(
    @Body() dto: ConfirmUploadDto,
    @Req() req,
  ): Promise<FileMetaDto> {
    return this.fileService.confirmUpload(dto, req.user.id);
  }
}