import { Controller, Logger, Inject } from '@nestjs/common';
import { EventPattern, ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';

@Controller()
export class LlmDispatchWorkerController {
  private readonly logger = new Logger(LlmDispatchWorkerController.name);

  constructor(
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
    @Inject('OCR_SERVICE') private readonly ocrClient: ClientProxy,
    @Inject('ASR_SERVICE') private readonly asrClient: ClientProxy,
  ) {}

  @EventPattern('ai_dispatch_queue')
  async handleAiDispatch(data: any) {
    try {
      this.logger.log(`Received AI dispatch request for surveyRecordId: ${data.surveyRecordId}`);

      // 1. Create AiTask record with status 'processing'
      const task = this.aiTaskRepo.create({
        taskType: 'survey_analysis',
        status: 'processing',
        payload: data,
      });
      const savedTask = await this.aiTaskRepo.save(task);
      this.logger.log(`Created AI task ${savedTask.id} for surveyRecordId: ${data.surveyRecordId}`);

      // 2. Dispatch sub-tasks to appropriate queues
      for (const attachment of data.attachmentsToProcess) {
        if (attachment.tag === 'nameplate_photo') {
          // Send to OCR queue
          this.ocrClient.emit('ocr_queue', {
            aiTaskId: savedTask.id,
            fileKey: attachment.fileKey,
            ...data.context
          });
          this.logger.log(`Sent OCR task for file ${attachment.fileKey} to ocr_queue`);
        } else if (attachment.tag === 'surveyor_voice_memo') {
          // Send to ASR queue
          this.asrClient.emit('voice_queue', {
            aiTaskId: savedTask.id,
            fileKey: attachment.fileKey,
            ...data.context
          });
          this.logger.log(`Sent ASR task for file ${attachment.fileKey} to voice_queue`);
        }
      }
    } catch (error) {
      this.logger.error(`Error handling AI dispatch: ${error.message}`, error.stack);
    }
  }
}