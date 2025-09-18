import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeviceModule } from '../device/device.module'; // <-- IMPORT
import { SurveyRecord } from './entities/survey-record.entity'; // <-- IMPORT
import { SurveyTask } from './entities/survey-task.entity';
import { SurveyRecordController } from './survey-record.controller'; // <-- IMPORT
import { SurveyController } from './survey.controller';
import { SurveyService } from './survey.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Device } from '../device/entities/device.entity'; // <-- ADD Device import

@Module({
  imports: [
    TypeOrmModule.forFeature([SurveyTask, SurveyRecord, Device]), // <-- ADD Device
    DeviceModule, // <-- ADD DeviceModule to use DeviceService
    ClientsModule.registerAsync([{
      name: 'AI_DISPATCH_SERVICE',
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
            queue: 'ai_dispatch_queue',
            queueOptions: { durable: true },
          },
        };
      },
      inject: [ConfigService],
    }]),
  ],
  controllers: [SurveyController, SurveyRecordController], // <-- ADD SurveyRecordController
  providers: [SurveyService],
})
export class SurveyModule {}