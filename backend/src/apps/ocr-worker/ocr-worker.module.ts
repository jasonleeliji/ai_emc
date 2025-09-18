import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { AiRawResult } from '../api/modules/ai/entities/ai-raw-result.entity';
import { TypeOrmConfigService } from '../api/config/typeorm.config.service';
import { OcrWorkerController } from './ocr-worker.controller';
import * as OSS from 'ali-oss';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useClass: TypeOrmConfigService }),
    TypeOrmModule.forFeature([AiTask, AiRawResult]),
  ],
  controllers: [OcrWorkerController],
  providers: [
    { // Provide OSS Client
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
export class OcrWorkerModule {}