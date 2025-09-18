// ai_emc/backend/src/apps/parser-worker/parser-worker.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmConfigService } from '../api/config/typeorm.config.service';
import { Drawing } from '../api/modules/space/entities/drawing.entity';
import { Contour } from '../api/modules/space/entities/contour.entity';
import { ParserWorkerController } from './parser-worker.controller';
import * as OSS from 'ali-oss';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useClass: TypeOrmConfigService }),
    TypeOrmModule.forFeature([Drawing, Contour]),
  ],
  controllers: [ParserWorkerController],
  providers: [
    {
      provide: 'OSS_CLIENT',
      useFactory: (configService: ConfigService) => {
        return new OSS({
          region: configService.get('OSS_REGION'),
          accessKeyId: configService.get('OSS_ACCESS_KEY_ID'),
          accessKeySecret: configService.get('OSS_ACCESS_KEY_SECRET'),
          bucket: configService.get('OSS_BUCKET'),
        });
      },
      inject: [ConfigService],
    },
  ],
})
export class ParserWorkerModule {}