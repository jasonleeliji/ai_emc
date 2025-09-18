import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { TypeOrmConfigService } from '../api/config/typeorm.config.service';
import { LlmWorkerController } from './llm-worker.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useClass: TypeOrmConfigService }),
    TypeOrmModule.forFeature([AiTask]),
  ],
  controllers: [LlmWorkerController],
})
export class LlmWorkerModule {}