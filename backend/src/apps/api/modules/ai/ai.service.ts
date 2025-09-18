import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiTask } from './entities/ai-task.entity';

@Injectable()
export class AiService {
  constructor(
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
  ) {}

  async getTaskResult(taskId: string): Promise<AiTask> {
    const task = await this.aiTaskRepo.findOneBy({ id: taskId });
    if (!task) {
      throw new NotFoundException(`AI task with ID ${taskId} not found`);
    }
    return task;
  }
}