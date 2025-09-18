import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiTask } from '../api/modules/ai/entities/ai-task.entity';
import { ConfigService } from '@nestjs/config';

@Controller()
export class LlmWorkerController {
  private readonly logger = new Logger(LlmWorkerController.name);

  constructor(
    @InjectRepository(AiTask)
    private readonly aiTaskRepo: Repository<AiTask>,
    private readonly configService: ConfigService,
  ) {}

  @EventPattern('llm_queue')
  async handleLlmTask(@Payload() data: { aiTaskId: string; aggregatedText: string; context: { existingDeviceId?: string } }, @Ctx() context: RmqContext) {
    const { aiTaskId, aggregatedText, context: taskContext } = data;
    this.logger.log(`Received LLM task: ${aiTaskId}`);
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      await this.aiTaskRepo.update(aiTaskId, { status: 'processing_llm', error: undefined });
    } catch (dbError) {
      channel.nack(originalMsg, false, false);
      return;
    }
    
    try {
      // Build prompt for LLM
      const prompt = this.buildPromptForDashScope(aggregatedText);
      this.logger.log(`Generated Prompt for task ${aiTaskId}`);

      // Call DashScope API
      const response = await this.callDashScopeAPI(prompt);
      
      // Check response status and content
      if (!response || !response.output?.choices?.[0]?.message?.content) {
        throw new Error(`DashScope API call failed or returned empty content. Response: ${JSON.stringify(response)}`);
      }

      const responseText = response.output.choices[0].message.content;

      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (!jsonMatch || !jsonMatch[1]) {
        throw new Error('LLM did not return a valid JSON object in markdown format.');
      }

      const structuredResult = JSON.parse(jsonMatch[1]);
      this.logger.log(`Received and parsed structured result for task ${aiTaskId}`);

      // Update status to 'done' and save structured result
      await this.aiTaskRepo.update(aiTaskId, {
        status: 'done',
        structuredResult: structuredResult,
      });

    } catch (error) {
      // On failure, update status to 'failed'
      this.logger.error(`LLM Task ${aiTaskId} failed`, error);
      await this.aiTaskRepo.update(aiTaskId, { status: 'failed', error: error.message });
    } finally {
      // Always ACK
      channel.ack(originalMsg);
    }
  }

  // Call DashScope API
  private async callDashScopeAPI(prompt: string) {
    const apiKey = this.configService.get('DASHSCOPE_API_KEY');
    if (!apiKey) {
      throw new Error('DASHSCOPE_API_KEY is not configured');
    }

    const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-DashScope-SSE': 'disable'
      },
      body: JSON.stringify({
        model: 'qwen-turbo',
        input: {
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        },
        parameters: {
          result_format: 'message'
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DashScope API request failed with status ${response.status}: ${errorText}`);
    }

    return await response.json();
  }

  // Build prompt for DashScope
  private buildPromptForDashScope(aggregatedText: string): string {
    return `
**任务**: 你是一个专业的设备资产管理助手。你的目标是从OCR和ASR识别出的文本中，提取关键信息并将其结构化为JSON对象。

**背景信息**:
1. **待处理文本**: 这是从图片和语音中识别出的原始文本，可能包含错误和无关信息。
\`\`\`text
${aggregatedText}
\`\`\`

**指令**:
1. 请仔细阅读"待处理文本"。
2. 提取设备信息，包括但不限于型号、序列号、电压、功率等。
3. 如果在文本中发现了其他可能有用的信息，请将它们收集到一个名为"additionalData"的数组中，数组的每个元素都是一个包含"key"和"value"的对象。
4. 如果某个字段在文本中找不到对应的值，请在最终的JSON中将该字段的值设为null。
5. **你的最终输出必须且只能是一个Markdown格式的JSON代码块。**

**输出格式示例**:
\`\`\`json
{
  "model": "FX-2000",
  "serialNo": "SN-987654",
  "voltage": "380V",
  "additionalData": [
    { "key": "制冷剂", "value": "R134a" }
  ]
}
\`\`\`
`;
  }
}