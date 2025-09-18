import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiTask } from './entities/ai-task.entity';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AiTask]),
  ],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}