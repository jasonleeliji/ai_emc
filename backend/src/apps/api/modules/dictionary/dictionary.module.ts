import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { DeviceType } from '../device/entities/device-type.entity';
import { DictionaryController } from './dictionary.controller';
import { DictionaryService } from './dictionary.service';

@Module({
  imports: [TypeOrmModule.forFeature([DeviceType]), AuthModule],
  controllers: [DictionaryController],
  providers: [DictionaryService],
})
export class DictionaryModule {}