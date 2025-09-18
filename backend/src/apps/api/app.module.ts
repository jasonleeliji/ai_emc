import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectModule } from './modules/project/project.module';
import { SpaceModule } from './modules/space/space.module';
import { DeviceModule } from './modules/device/device.module';
import { SurveyModule } from './modules/survey/survey.module';
import { FileModule } from './modules/file/file.module';
import { AuditModule } from './modules/audit/audit.module';
import { TypeOrmConfigService } from './config/typeorm.config.service';
import { DictionaryModule } from './modules/dictionary/dictionary.module';
import { AiModule } from './modules/ai/ai.module';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
    }),
    AuthModule,
    ProjectModule,
    SpaceModule,
    DeviceModule,
    SurveyModule,
    FileModule,
    AuditModule,
    DictionaryModule,
    AiModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}