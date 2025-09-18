import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { LlmDispatchWorkerModule } from './llm-dispatch-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(LlmDispatchWorkerModule);
  const configService = app.get(ConfigService);
  
  // Configure RabbitMQ microservice
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL') || 'amqp://localhost:5672';
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [rabbitmqUrl],
      queue: 'ai_dispatch_queue',
      queueOptions: {
        durable: true
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3003); // HTTP server for health checks if needed
  console.log('LLM Dispatch Worker is running');
}
bootstrap();