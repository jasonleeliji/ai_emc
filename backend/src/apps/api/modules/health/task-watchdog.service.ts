// ai_emc/backend/src/apps/api/modules/health/task-watchdog.service.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Drawing } from '../space/entities/drawing.entity';
import { AiTask } from '../ai/entities/ai-task.entity';
import { ClientProxy } from '@nestjs/microservices';

const MAX_PARSE_ATTEMPTS = 3;
const TASK_TIMEOUT_MINUTES = 30;

@Injectable()
export class TaskWatchdogService {
  private readonly logger = new Logger(TaskWatchdogService.name);

  constructor(
    @InjectRepository(Drawing)
    private readonly drawingRepo: Repository<Drawing>,
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
    @Inject('PARSE_SERVICE') private readonly parseClient: ClientProxy,
    @Inject('OCR_SERVICE') private readonly ocrClient: ClientProxy,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleStuckTasks() {
    this.logger.log('Watchdog running: Checking for stuck tasks...');
    const threshold = new Date(Date.now() - TASK_TIMEOUT_MINUTES * 60 * 1000);

    await this.handleStuckDrawingTasks(threshold);
    await this.handleStuckAiTasks(threshold);
  }

  private async handleStuckDrawingTasks(threshold: Date) {
    const stuckDrawings = await this.drawingRepo.find({
      where: {
        status: 'processing',
        updatedAt: LessThan(threshold),
      },
    });

    if (stuckDrawings.length === 0) return;
    this.logger.warn(`Found ${stuckDrawings.length} stuck drawing tasks.`);

    for (const drawing of stuckDrawings) {
      if (drawing.parseAttempts >= MAX_PARSE_ATTEMPTS) {
        // Mark as failed permanently
        await this.drawingRepo.update(drawing.id, {
          status: 'failed',
          errorMessage: 'Task timed out and reached max retry attempts.',
        });
        this.logger.error(`Drawing task ${drawing.id} failed due to timeout.`);
      } else {
        // Re-queue for another attempt
        const message = {
          drawingId: drawing.id,
          fileKey: drawing.fileKey,
          projectId: drawing.projectId,
          floorId: drawing.floorId,
        };
        this.parseClient.emit('parse_drawing_queue', message);
        // We set it back to 'queued' so the watchdog doesn't pick it up again immediately
        await this.drawingRepo.update(drawing.id, { status: 'queued' });
        this.logger.log(`Drawing task ${drawing.id} re-queued for another attempt.`);
      }
    }
  }

  private async handleStuckAiTasks(threshold: Date) {
    const stuckAiTasks = await this.aiTaskRepo.find({
      where: [
        { status: 'processing_ocr', updatedAt: LessThan(threshold) },
        { status: 'processing_llm', updatedAt: LessThan(threshold) },
      ],
    });

    if (stuckAiTasks.length === 0) return;
    this.logger.warn(`Found ${stuckAiTasks.length} stuck AI tasks.`);

    for (const task of stuckAiTasks) {
      // AI tasks are generally not retried automatically in this design
      await this.aiTaskRepo.update(task.id, {
        status: 'failed',
        error: 'Task timed out.',
      });
      this.logger.error(`AI task ${task.id} failed due to timeout.`);
    }
  }
}