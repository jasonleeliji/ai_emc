import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DataSource } from 'typeorm'; // <-- IMPORT

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // --- ADD THIS BLOCK to run migrations on startup ---
  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  console.log('Database migrations ran successfully.');
  // ---------------------------------------------------

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true }
  }));
  app.useGlobalFilters(new AllExceptionsFilter());

  // --- START: Add this block for Swagger ---
  const config = new DocumentBuilder()
    .setTitle('EMC System API')
    .setDescription('The API documentation for the EMC Equipment Ledger and Survey System')
    .setVersion('1.0')
    .addBearerAuth() // This adds the authorization input to Swagger UI
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document); // The UI will be available at /api/docs
  // --- END: Add this block for Swagger ---

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();