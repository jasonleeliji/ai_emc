import { Controller, Logger } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiRawResult } from '../api/modules/ai/entities/ai-raw-result.entity';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { promises as fs } from 'fs';
import { tmpdir } from 'os';

@Controller()
export class AsrWorkerController {
  private readonly logger = new Logger(AsrWorkerController.name);

  constructor(
    @InjectRepository(AiRawResult)
    private readonly aiRawResultRepo: Repository<AiRawResult>,
    private readonly configService: ConfigService,
  ) {}

  @EventPattern('voice_queue')
  async handleAsrTask(data: any) {
    const { aiTaskId, fileKey } = data;
    let tempDir: string | null = null;
    
    try {
      this.logger.log(`Processing ASR task for aiTaskId: ${aiTaskId}, fileKey: ${fileKey}`);

      // 1. Create temporary directory
      tempDir = join(tmpdir(), `asr_task_${Date.now()}_${Math.random().toString(36).substring(7)}`);
      await fs.mkdir(tempDir, { recursive: true });
      this.logger.log(`Created temporary directory: ${tempDir}`);

      // 2. Download voice file from OSS
      // Note: In a real implementation, you would use the OSS client to download the file
      // For now, we'll simulate the ASR process
      const localFilePath = join(tempDir, 'voice_file.wav');
      // Simulate file download
      await fs.writeFile(localFilePath, 'simulated voice data');
      
      // 3. Call ASR service
      // Note: In a real implementation, you would call the Alibaba Cloud ASR service
      // For now, we'll simulate the result
      const rawText = 'This is simulated ASR result from voice memo';
      this.logger.log(`ASR processing completed for file: ${fileKey}`);

      // 4. Save result to ai_raw_results table
      const rawResult = this.aiRawResultRepo.create({
        aiTaskId,
        sourceType: 'asr',
        fileKey,
        rawText,
      });
      await this.aiRawResultRepo.save(rawResult);
      this.logger.log(`Saved ASR result to database for aiTaskId: ${aiTaskId}`);

    } catch (error) {
      this.logger.error(`Error processing ASR task: ${error.message}`, error.stack);
    } finally {
      // 5. Clean up temporary files
      if (tempDir) {
        try {
          await fs.rm(tempDir, { recursive: true, force: true });
          this.logger.log(`Cleaned up temporary directory: ${tempDir}`);
        } catch (cleanupError) {
          this.logger.error(`Error cleaning up temporary directory: ${cleanupError.message}`);
        }
      }
    }
  }
}