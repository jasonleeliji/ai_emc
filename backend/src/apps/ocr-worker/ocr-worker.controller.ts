import { Controller, Inject, Logger } from '@nestjs/common';
import { ClientProxy, Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { AiRawResult } from '../api/modules/ai/entities/ai-raw-result.entity';
import * as OSS from 'ali-oss';
import OcrApi, * as $OcrApi from '@alicloud/ocr-api20210707';
import * as $OpenApi from '@alicloud/openapi-client';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Controller()
export class OcrWorkerController {
  private readonly logger = new Logger(OcrWorkerController.name);
  private ocrClient: OcrApi;

  constructor(
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
    @InjectRepository(AiRawResult)
    private readonly aiRawResultRepo: Repository<AiRawResult>,
    @Inject('OSS_CLIENT')
    private readonly ossClient: OSS,
    private readonly configService: ConfigService,
  ) {
    const config = new $OpenApi.Config({
      accessKeyId: this.configService.get('ALIYUN_AI_ACCESS_KEY_ID'),
      accessKeySecret: this.configService.get('ALIYUN_AI_ACCESS_KEY_SECRET'),
      endpoint: this.configService.get('ALIYUN_AI_ENDPOINT'),
    });
    this.ocrClient = new OcrApi(config);
  }

  @EventPattern('ocr_queue')
  async handleOcrTask(@Payload() data: any, @Ctx() context: RmqContext) {
    const { aiTaskId, fileKey } = data;
    this.logger.log(`Received OCR task for aiTaskId: ${aiTaskId}, fileKey: ${fileKey}`);
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    
    const tempDir = path.join(os.tmpdir(), uuidv4());
    try {
      fs.mkdirSync(tempDir, { recursive: true });

      await this.ossClient.get(fileKey, path.join(tempDir, path.basename(fileKey)));

      // 使用recognizeAllText方法进行通用文字识别
      const request = new $OcrApi.RecognizeAllTextRequest({
        body: fs.readFileSync(path.join(tempDir, path.basename(fileKey)))
      });
      const response = await this.ocrClient.recognizeAllText(request);

      // 提取识别结果
      if (!response.body || !response.body.data) {
        throw new Error('OCR API response is invalid');
      }
      const rawText = response.body.data.content;
      
      // Save result to ai_raw_results table
      const rawResult = this.aiRawResultRepo.create({
        aiTaskId,
        sourceType: 'ocr',
        fileKey,
        rawText,
      });
      await this.aiRawResultRepo.save(rawResult);
      
      this.logger.log(`OCR result saved to database for aiTaskId: ${aiTaskId}`);
      
    } catch (error) {
      this.logger.error(`OCR Task for aiTaskId: ${aiTaskId} failed`, error);
    } finally {
      if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
      // Always ACK
      channel.ack(originalMsg);
    }
  }
}