import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { LlmWorkerModule } from './llm-worker.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    LlmWorkerModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
        queue: 'llm_queue',
        queueOptions: {
          durable: true,
        },
      },
    },
  );

  const configService = app.get(ConfigService);
  const port = configService.get('LLM_WORKER_PORT', 3003);

  await app.listen();
  console.log(`LLM Worker is running on port ${port}`);
}
bootstrap();