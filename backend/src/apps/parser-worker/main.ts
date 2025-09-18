// ai_emc/backend/src/apps/parser-worker/main.ts
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { ParserWorkerModule } from './parser-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(ParserWorkerModule);
  const configService = app.get(ConfigService);
  
  const microservice = app.connectMicroservice({
    transport: Transport.RMQ,
    options: {
      urls: [configService.get<string>('RABBITMQ_URL')],
      queue: 'parse_drawing_queue',
      noAck: false, // We will manually acknowledge messages
      queueOptions: {
        durable: true,
      },
    },
  });

  await microservice.listen();
  console.log('Parser worker microservice is listening for messages...');
}
bootstrap();