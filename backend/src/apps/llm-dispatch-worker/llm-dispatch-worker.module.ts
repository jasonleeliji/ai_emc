import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { TypeOrmConfigService } from '../api/config/typeorm.config.service';
import { LlmDispatchWorkerController } from './llm-dispatch-worker.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useClass: TypeOrmConfigService }),
    TypeOrmModule.forFeature([AiTask]),
    ClientsModule.registerAsync([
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
              queueOptions: { durable: true },
            },
          };
        },
        inject: [ConfigService],
      },
      {
        name: 'ASR_SERVICE',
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
              queue: 'voice_queue',
              queueOptions: { durable: true },
            },
          };
        },
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [LlmDispatchWorkerController],
})
export class LlmDispatchWorkerModule {}