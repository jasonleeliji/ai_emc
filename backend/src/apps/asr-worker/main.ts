import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { AsrWorkerModule } from './asr-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(AsrWorkerModule);
  const configService = app.get(ConfigService);
  
  // Configure RabbitMQ microservice
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL') || 'amqp://localhost:5672';
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [rabbitmqUrl],
      queue: 'voice_queue',
      queueOptions: {
        durable: true
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3004); // HTTP server for health checks if needed
  console.log('ASR Worker is running');
}
bootstrap();