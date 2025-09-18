import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { AiRawResult } from '../api/modules/ai/entities/ai-raw-result.entity';
import { TypeOrmConfigService } from '../api/config/typeorm.config.service';
import { PostProcessingWorkerService } from './post-processing-worker.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useClass: TypeOrmConfigService }),
    TypeOrmModule.forFeature([AiTask, AiRawResult]),
    ClientsModule.registerAsync([{
      name: 'LLM_SERVICE',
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
            queue: 'llm_queue',
            queueOptions: { durable: true },
          },
        };
      },
      inject: [ConfigService],
    }]),
  ],
  providers: [PostProcessingWorkerService],
})
export class PostProcessingWorkerModule {}