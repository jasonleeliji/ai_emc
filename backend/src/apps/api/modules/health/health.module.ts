// ai_emc/backend/src/apps/api/modules/health/health.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Drawing } from '../space/entities/drawing.entity';
import { AiTask } from '../ai/entities/ai-task.entity';
import { TaskWatchdogService } from './task-watchdog.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Drawing, AiTask]),
    // We need the client proxies to re-queue tasks
    ClientsModule.registerAsync([
      {
        name: 'PARSE_SERVICE',
        imports: [ConfigModule],
        useFactory: (config: ConfigService) => {
          const rabbitmqUrl = config.get<string>('RABBITMQ_URL');
          if (!rabbitmqUrl) {
            throw new Error('RABBITMQ_URL is not defined in environment variables');
          }
          
          return {
            transport: Transport.RMQ,
            options: {
              urls: [rabbitmqUrl],
              queue: 'parse_drawing_queue',
            },
          };
        },
        inject: [ConfigService],
      },
      {
        name: 'OCR_SERVICE',
        imports: [ConfigModule],
        useFactory: (config: ConfigService) => {
          const rabbitmqUrl = config.get<string>('RABBITMQ_URL');
          if (!rabbitmqUrl) {
            throw new Error('RABBITMQ_URL is not defined in environment variables');
          }
          
          return {
            transport: Transport.RMQ,
            options: {
              urls: [rabbitmqUrl],
              queue: 'ocr_queue',
            },
          };
        },
        inject: [ConfigService],
      },
    ]),
  ],
  providers: [TaskWatchdogService],
})
export class HealthModule {}