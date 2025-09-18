import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { AiRawResult } from '../api/modules/ai/entities/ai-raw-result.entity';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class PostProcessingWorkerService {
  private readonly logger = new Logger(PostProcessingWorkerService.name);

  constructor(
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
    @InjectRepository(AiRawResult)
    private readonly aiRawResultRepo: Repository<AiRawResult>,
    @Inject('LLM_SERVICE') private readonly llmClient: ClientProxy,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handlePostProcessing() {
    this.logger.log('Post-processing worker running: Checking for completed AI tasks...');

    try {
      // Find all AiTasks with status 'processing'
      const processingTasks = await this.aiTaskRepo.findBy({ status: 'processing' });
      
      for (const task of processingTasks) {
        await this.processTask(task);
      }
    } catch (error) {
      this.logger.error(`Error in post-processing: ${error.message}`, error.stack);
    }
  }

  private async processTask(task: AiTask) {
    try {
      // Count expected attachments
      const expectedAttachments = task.payload.attachmentsToProcess?.length || 0;
      
      if (expectedAttachments === 0) {
        // No attachments to process, skip
        return;
      }
      
      // Count actual results in ai_raw_results
      const actualResults = await this.aiRawResultRepo.countBy({ aiTaskId: task.id });
      
      this.logger.log(`Task ${task.id}: expected ${expectedAttachments}, got ${actualResults} results`);
      
      // If all results are ready
      if (actualResults >= expectedAttachments) {
        // Aggregate all rawText
        const results = await this.aiRawResultRepo.findBy({ aiTaskId: task.id });
        const aggregatedText = results.map(r => r.rawText).join('\n\n');
        
        // Send to LLM queue
        this.llmClient.emit('llm_queue', {
          aiTaskId: task.id,
          aggregatedText,
          context: task.payload.context,
        });
        
        // Update task status to 'ready_for_llm'
        await this.aiTaskRepo.update(task.id, { status: 'ready_for_llm' });
        
        this.logger.log(`Task ${task.id} sent to LLM queue with aggregated text`);
      }
    } catch (error) {
      this.logger.error(`Error processing task ${task.id}: ${error.message}`, error.stack);
    }
  }
}