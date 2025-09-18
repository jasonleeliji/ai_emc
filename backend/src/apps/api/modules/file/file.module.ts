import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileController } from './file.controller';
import { FileService } from './file.service';
import { File } from './entities/file.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import OSS from 'ali-oss';

@Module({
  imports: [
    TypeOrmModule.forFeature([File]),
    ConfigModule, // Needed to access .env variables
  ],
  controllers: [FileController],
  providers: [
    FileService,
    {
      provide: 'OSS_CLIENT',
      useFactory: (cs: ConfigService) => {
        return new OSS({
          region: cs.get('OSS_REGION')!,
          accessKeyId: cs.get('OSS_ACCESS_KEY_ID')!,
          accessKeySecret: cs.get('OSS_ACCESS_KEY_SECRET')!,
          bucket: cs.get('OSS_BUCKET')!,
        });
      },
      inject: [ConfigService],
    },
  ],
})
export class FileModule {}