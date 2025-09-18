import { NestFactory } from '@nestjs/core';
import { PostProcessingWorkerModule } from './post-processing-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(PostProcessingWorkerModule);
  await app.listen(3005); // HTTP server for health checks if needed
  console.log('Post-processing Worker is running');
}
bootstrap();