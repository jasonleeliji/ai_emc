import { Injectable, InternalServerErrorException, Inject, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as OSS from 'ali-oss';
import { v4 as uuidv4 } from 'uuid';
import { CreateUploadCredentialsDto } from './dto/create-upload-credentials.dto';
import { UploadCredentialsDto } from './dto/upload-credentials.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { File } from './entities/file.entity';
import { ConfirmUploadDto } from './dto/confirm-upload.dto';
import { FileMetaDto } from './dto/file-meta.dto';

@Injectable()
export class FileService {
  private readonly sts: OSS.STS;
  private readonly region: string;
  private readonly bucket: string;
  private readonly roleArn: string;
  private readonly logger = new Logger(FileService.name);

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(File)
    private readonly fileRepo: Repository<File>,
    @Inject('OSS_CLIENT')
    private readonly ossClient: OSS,
  ) {
    // Get configuration values with default fallbacks to avoid undefined
    const accessKeyId = this.configService.get<string>('OSS_ACCESS_KEY_ID', '');
    const accessKeySecret = this.configService.get<string>('OSS_ACCESS_KEY_SECRET', '');
    
    this.sts = new OSS.STS({
      accessKeyId: accessKeyId,
      accessKeySecret: accessKeySecret,
    });
    
    this.region = this.configService.get<string>('OSS_REGION', 'oss-cn-hangzhou');
    this.bucket = this.configService.get<string>('OSS_BUCKET', 'your-emc-system-bucket-name');
    this.roleArn = this.configService.get<string>('OSS_STS_ROLE_ARN', 'acs:ram::YOUR_ACCOUNT_ID:role/YOUR_STS_ROLE_NAME');
  }

  public async createUploadCredentials(
    dto: CreateUploadCredentialsDto,
  ): Promise<UploadCredentialsDto> {
    const fileKey = `${dto.projectId}/${uuidv4()}-${dto.fileName}`;

    // IMPORTANT: This policy ensures the temporary token can ONLY upload this specific file.
    const policy = {
      Statement: [
        {
          Action: ['oss:PutObject'],
          Effect: 'Allow',
          Resource: [`acs:oss:*:*:${this.bucket}/${fileKey}`],
        },
      ],
      Version: '1',
    };

    try {
      const result = await this.sts.assumeRole(
        this.roleArn,
        policy,
        3600, // Expiration time in seconds (1 hour)
        'emc-upload-session', // Optional session name
      );

      return {
        accessKeyId: result.credentials.AccessKeyId,
        accessKeySecret: result.credentials.AccessKeySecret,
        stsToken: result.credentials.SecurityToken,
        region: this.region,
        bucket: this.bucket,
        fileKey: fileKey,
      };
    } catch (err) {
      console.error('Error assuming STS role:', err);
      throw new InternalServerErrorException('Failed to generate upload credentials.');
    }
  }

  public async confirmUpload(
    dto: ConfirmUploadDto,
    userId: string,
  ): Promise<FileMetaDto> {
    let head;
    try {
      // 1. [V2.1 Reliability Enhancement] Server-side validation
      this.logger.log(`Performing headObject check for fileKey: ${dto.fileKey}`);
      head = await this.ossClient.head(dto.fileKey);
    } catch (error) {
      if (error.name === 'NoSuchKeyError') {
        throw new NotFoundException(`File not found in OSS with key: ${dto.fileKey}`);
      }
      this.logger.error('Error during OSS headObject call', error);
      throw error; // Re-throw other errors
    }

    if (!head || head.res.size === 0) {
      throw new BadRequestException('File is empty or invalid and cannot be confirmed.');
    }
    this.logger.log(`File check successful. Size: ${head.res.size} bytes.`);

    // 2. Create and save file metadata with 'confirmed' status
    const newFile = this.fileRepo.create({
      ...dto,
      ownerId: userId,
      size: head.res.size,
      status: 'confirmed', // <-- Set status to 'confirmed'
    });

    const savedFile = await this.fileRepo.save(newFile);

    // 3. Return the response DTO
    return {
      id: savedFile.id,
      fileKey: savedFile.fileKey,
      projectId: savedFile.projectId,
      referenceType: savedFile.referenceType,
      referenceId: savedFile.referenceId,
      createdAt: savedFile.createdAt,
    };
  }
}